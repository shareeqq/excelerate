#!/usr/bin/env python3
"""Build SRS_Excelerate_v2.1.docx from the SRS template and Markdown.

Keeps the template cover, history, distribution, sign-off and TOC field.
Appends the v2.1 body, converting headings, paragraphs, lists, tables and
figures. All figures are placed portrait at text width.

Run:  python docs/fyp/build-srs-docx.py
"""
import re
import struct
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

HERE = Path(__file__).resolve().parent
TEMPLATE = HERE / 'SRS_Template.docx'
MD = HERE / 'SRS_Excelerate_v2.1.md'
OUT = HERE / 'SRS_Excelerate_v2.1.docx'

INK = RGBColor(0x19, 0x19, 0x18)
MUTED = RGBColor(0x75, 0x75, 0x6F)
HEADER_FILL = 'E8EEF7'
BORDER = 'B9B6A9'

TITLE = 'Excelerate: A Subject-Centric CAIE Examination Preparation Platform'
TEAM = ['Shareeq Rashid (23K-3044)', 'Arham Alvi (23K-2012)', 'Shahzad Hussain (23P-3068)']
HISTORY = [
    ('2.1', 'Shareeq Rashid', '01/12/26', 'Removed content-approval dependencies, renumbered business rules, corrected the teacher problem and objective, and added LangChain to the SRS.'),
    ('2.0', 'Shareeq Rashid', '30/11/26', 'Rewritten to specify the real product; earlier draft content removed.'),
]


def set_cell_bg(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)


def set_cell_text(cell, text, bold=False, size=9.0, color=INK, align=None):
    cell.text = ''
    p = cell.paragraphs[0]
    if align is not None:
        p.alignment = align
    p.paragraph_format.space_after = Pt(1)
    p.paragraph_format.space_before = Pt(1)
    r = p.add_run(text)
    r.bold = bold
    r.font.size = Pt(size)
    r.font.name = 'Arial'
    r.font.color.rgb = color


def set_table_borders(table):
    tbl = table._tbl
    tblPr = tbl.tblPr
    borders = OxmlElement('w:tblBorders')
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        el = OxmlElement(f'w:{edge}')
        el.set(qn('w:val'), 'single')
        el.set(qn('w:sz'), '4')
        el.set(qn('w:space'), '0')
        el.set(qn('w:color'), BORDER)
        borders.append(el)
    tblPr.append(borders)
    layout = OxmlElement('w:tblLayout')
    layout.set(qn('w:type'), 'autofit')
    tblPr.append(layout)


def repeat_header(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement('w:tblHeader')
    el.set(qn('w:val'), 'true')
    trPr.append(el)


def add_inline(p, text, size=10.5, bold=False, italic=False, color=INK):
    """Add runs for **bold**, *italic*, `code` and [text](url)."""
    text = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', lambda m: f'{m.group(1)} ({m.group(2)})', text)
    pattern = re.compile(r'(\*\*.+?\*\*|(?<!\*)\*(?!\*).+?(?<!\*)\*(?!\*)|`[^`]+`)')
    pos = 0
    for m in pattern.finditer(text):
        if m.start() > pos:
            r = p.add_run(text[pos:m.start()])
            r.bold = bold or None
            r.italic = italic or None
            r.font.size = Pt(size)
            r.font.name = 'Arial'
            r.font.color.rgb = color
        token = m.group(0)
        if token.startswith('**'):
            r = p.add_run(token[2:-2])
            r.bold = True
        elif token.startswith('`'):
            r = p.add_run(token[1:-1])
            r.font.name = 'Consolas'
            r.font.size = Pt(size - 1)
            r.font.color.rgb = color
        else:
            r = p.add_run(token[1:-1])
            r.italic = True
            r.bold = bold or None
            r.font.size = Pt(size)
            r.font.name = 'Arial'
            r.font.color.rgb = color
        pos = m.end()
    if pos < len(text):
        r = p.add_run(text[pos:])
        r.bold = bold or None
        r.italic = italic or None
        r.font.size = Pt(size)
        r.font.name = 'Arial'
        r.font.color.rgb = color


def png_size(path):
    with open(path, 'rb') as f:
        head = f.read(24)
    if head[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return struct.unpack('>II', head[16:24])


def fit_image(path, max_w_cm=16.0, max_h_cm=22.0):
    size = png_size(path)
    if not size:
        return {'width': Cm(max_w_cm)}
    w, h = size
    width_cm = max_w_cm
    height_cm = width_cm * h / w
    if height_cm > max_h_cm:
        height_cm = max_h_cm
        width_cm = height_cm * w / h
    return {'width': Cm(width_cm)}


def remove_block(doc, element):
    parent = element.getparent()
    if parent is not None:
        parent.remove(element)


def fill_front_matter(doc):
    # Cover title and version keep their run formatting where possible.
    for p in doc.paragraphs[:10]:
        if p.text.strip() == '[Project Title]':
            p.runs[0].text = TITLE
            for r in p.runs[1:]:
                r.text = ''
        elif p.text.strip() == 'Version: [1.0]':
            p.runs[0].text = 'Version: 2.1'
            for r in p.runs[1:]:
                r.text = ''

    cover = doc.tables[0]
    values = [
        ('[Project code]', 'To be confirmed'),
        ('[Name]', 'Sobia Iftikhar'),
        ('[Name or "N/A"]', 'N/A'),
        ('[DD Month YYYY]', 'To be confirmed'),
    ]
    for row in cover.rows:
        label = row.cells[0].text.strip()
        cell = row.cells[1]
        if label == 'Project Code':
            set_cell_text(cell, 'To be confirmed', size=10)
        elif label == 'Supervisor':
            set_cell_text(cell, 'Sobia Iftikhar', size=10)
        elif label == 'Co-Supervisor':
            set_cell_text(cell, 'N/A', size=10)
        elif label == 'Project Team':
            cell.text = ''
            for i, name in enumerate(TEAM):
                p = cell.paragraphs[0] if i == 0 else cell.add_paragraph()
                r = p.add_run(name)
                r.font.size = Pt(10)
                r.font.name = 'Arial'
                r.font.color.rgb = INK
        elif label == 'Submission Date':
            set_cell_text(cell, 'To be confirmed', size=10)

    # Remove the instruction box.
    for table in list(doc.tables):
        if '[Instructions]' in table.cell(0, 0).text:
            remove_block(doc, table._tbl)

    # Document history (the instruction table has been removed).
    hist = doc.tables[1]
    for ri, rowdata in enumerate(HISTORY, start=1):
        for ci, value in enumerate(rowdata):
            set_cell_text(hist.rows[ri].cells[ci], value, size=9)
    for row in hist.rows[1 + len(HISTORY):]:
        for cell in row.cells:
            set_cell_text(cell, '', size=9)

    # Distribution list.
    dist = doc.tables[2]
    set_cell_text(dist.rows[1].cells[0], 'Sobia Iftikhar', size=9)
    set_cell_text(dist.rows[1].cells[1], 'Supervisor', size=9)
    set_cell_text(dist.rows[1].cells[2], '01/12/2026', size=9)
    for cell in dist.rows[2].cells:
        set_cell_text(cell, '', size=9)
    for cell in dist.rows[3].cells:
        set_cell_text(cell, '', size=9)

    # Sign-off.
    sign = doc.tables[3]
    set_cell_text(sign.rows[1].cells[0], '2.1', size=9)
    set_cell_text(sign.rows[1].cells[1], 'Supervisor', size=9)
    for cell in sign.rows[1].cells[2:]:
        set_cell_text(cell, '', size=9)
    for row in sign.rows[2:]:
        for cell in row.cells:
            set_cell_text(cell, '', size=9)


def clean_front_matter(doc):
    # Remove bracketed template guidance paragraphs, keeping the cover values.
    for p in list(doc.paragraphs[:24]):
        t = p.text.strip()
        if t.startswith('[') and t.endswith(']'):
            remove_block(doc, p._p)


def trim_template(doc):
    body = doc.element.body
    children = list(body.iterchildren())
    toc_index = None
    for i, el in enumerate(children):
        if el.tag == qn('w:sdt'):
            toc_index = i
            break
    if toc_index is None:
        raise RuntimeError('TOC field block not found in the template')
    for el in children[toc_index + 1:-1]:
        body.remove(el)


def style_document(doc):
    normal = doc.styles['Normal']
    normal.font.name = 'Arial'
    normal.font.size = Pt(10.5)
    normal.paragraph_format.space_after = Pt(4)
    normal.paragraph_format.line_spacing = 1.15
    for name in ('Heading1', 'Heading2', 'Heading3', 'Heading4'):
        st = doc.styles[name]
        st.paragraph_format.keep_with_next = True
    for name in ('Heading2', 'Heading3', 'Heading4'):
        st = doc.styles[name]
        st.paragraph_format.space_before = Pt(10)
        st.paragraph_format.space_after = Pt(4)


def set_update_fields(doc):
    settings = doc.settings.element
    for el in settings.findall(qn('w:updateFields')):
        settings.remove(el)
    uf = OxmlElement('w:updateFields')
    uf.set(qn('w:val'), 'true')
    settings.append(uf)


def parse_table(lines):
    rows = []
    for line in lines:
        if not line.strip().startswith('|'):
            continue
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if all(re.fullmatch(r':?-{3,}:?', c) for c in cells):
            continue
        rows.append(cells)
    return rows


def add_table(doc, rows):
    if not rows:
        return
    cols = max(len(r) for r in rows)
    table = doc.add_table(rows=len(rows), cols=cols)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    set_table_borders(table)
    header = rows[0]
    for ri, row in enumerate(rows):
        for ci in range(cols):
            text = row[ci] if ci < len(row) else ''
            cell = table.cell(ri, ci)
            cell.text = ''
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(1)
            p.paragraph_format.space_before = Pt(1)
            if ri == 0:
                set_cell_bg(cell, HEADER_FILL)
                add_inline(p, text, size=8.6, bold=True)
            else:
                add_inline(p, text, size=8.4)
    repeat_header(table.rows[0])
    # spacing after the table
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)


def add_list_item(doc, text, level, ordered, marker=''):
    p = doc.add_paragraph(style='List Paragraph')
    p.paragraph_format.left_indent = Cm(0.6 + level * 0.55)
    p.paragraph_format.first_line_indent = Cm(-0.45)
    p.paragraph_format.space_after = Pt(2)
    prefix = f'{marker} ' if ordered else '• '
    add_inline(p, prefix, size=10.5, color=MUTED)
    add_inline(p, text, size=10.5)


def build():
    doc = Document(str(TEMPLATE))
    fill_front_matter(doc)
    clean_front_matter(doc)
    trim_template(doc)
    style_document(doc)
    set_update_fields(doc)
    # Keep the TOC to two levels: sections and their immediate subsections.
    for el in doc.element.iter(qn('w:instrText')):
        if el.text and 'TOC' in el.text:
            el.text = el.text.replace('"1-3"', '"1-2"')
    doc.core_properties.title = TITLE
    doc.core_properties.version = '2.1'
    doc.core_properties.author = 'Shareeq Rashid'
    doc.core_properties.subject = 'Software Requirements Specification'

    md = MD.read_text(encoding='utf-8').splitlines()
    start = next(i for i, l in enumerate(md) if l.startswith('# 1. Introduction'))
    md = md[start:]

    i = 0
    para = []
    pending_caption = False
    first_heading = True

    def flush_para():
        nonlocal para
        if para:
            p = doc.add_paragraph()
            add_inline(p, ' '.join(para).strip())
            para = []

    while i < len(md):
        raw = md[i]
        line = raw.rstrip()
        stripped = line.strip()

        if not stripped:
            flush_para()
            i += 1
            continue

        # fenced code (not used in the SRS, kept for safety)
        if stripped.startswith('```'):
            flush_para()
            i += 1
            code = []
            while i < len(md) and not md[i].strip().startswith('```'):
                code.append(md[i])
                i += 1
            i += 1
            p = doc.add_paragraph()
            r = p.add_run('\n'.join(code))
            r.font.name = 'Consolas'
            r.font.size = Pt(9)
            continue

        # image
        m = re.match(r'!\[(.*?)\]\((.*?)\)', stripped)
        if m:
            flush_para()
            img = HERE / m.group(2)
            if img.exists():
                p = doc.add_paragraph()
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p.paragraph_format.space_before = Pt(6)
                p.paragraph_format.space_after = Pt(2)
                p.add_run().add_picture(str(img), **fit_image(img))
                pending_caption = True
            i += 1
            continue

        # table
        if stripped.startswith('|'):
            flush_para()
            block = []
            while i < len(md) and md[i].strip().startswith('|'):
                block.append(md[i])
                i += 1
            add_table(doc, parse_table(block))
            pending_caption = False
            continue

        # heading
        hm = re.match(r'^(#{1,5})\s+(.*)$', stripped)
        if hm:
            flush_para()
            level = len(hm.group(1))
            text = hm.group(2).strip()
            if level == 1:
                if not first_heading:
                    doc.add_page_break()
                first_heading = False
            p = doc.add_heading(level=level)
            add_inline(p, text, size={1: 14, 2: 12, 3: 11, 4: 10.5, 5: 10}[level], bold=True,
                       color=RGBColor(0x1F, 0x38, 0x64) if level <= 2 else RGBColor(0x2F, 0x54, 0x96))
            pending_caption = False
            i += 1
            continue

        # horizontal rule
        if re.fullmatch(r'-{3,}', stripped):
            flush_para()
            i += 1
            continue

        # caption immediately after an image
        if pending_caption and stripped.startswith('**Figure'):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_after = Pt(10)
            caption = stripped.replace('**', '')
            add_inline(p, caption, size=9, italic=True, color=MUTED)
            pending_caption = False
            i += 1
            continue

        # blockquote
        if stripped.startswith('>'):
            flush_para()
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.8)
            add_inline(p, stripped.lstrip('> ').strip(), size=10, italic=True, color=MUTED)
            i += 1
            continue

        # lists
        lm = re.match(r'^(\s*)([-*]|\d+(?:\.\d+)*\.)\s+(.*)$', raw)
        if lm:
            flush_para()
            indent, marker, text = lm.group(1), lm.group(2), lm.group(3)
            level = len(indent.replace('\t', '  ')) // 2
            if marker in ('-', '*'):
                add_list_item(doc, text, level, False)
            else:
                add_list_item(doc, text, level, True, marker)
            i += 1
            continue

        para.append(stripped)
        i += 1

    flush_para()
    doc.save(str(OUT))
    print(f'wrote {OUT}')


if __name__ == '__main__':
    build()
