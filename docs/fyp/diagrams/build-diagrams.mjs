#!/usr/bin/env node
/**
 * Builds every SRS and SDS figure from one description and writes:
 *   <slug>.drawio  editable draw.io source
 *   <slug>.svg     vector image
 *   <slug>.png     2x raster rendered with Chrome/Edge
 *
 * Also writes CHECKLIST.md with the status of every figure.
 * Run: node docs/fyp/diagrams/build-diagrams.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const C = {
  ink: '#191918', body: '#474744', muted: '#75756f',
  hair: '#dedcd1', hairStrong: '#b9b6a9',
  panel: '#f6f5ee', panelStrong: '#ecebe0',
  brand: '#a71d31', white: '#ffffff', tint: '#fbf3f4',
};
const FONT = 'Arial, Helvetica, sans-serif';
const LH = 1.24;
const fmt = (n) => (Math.round(n * 100) / 100).toString();
const escXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escXml(s).replace(/"/g, '&quot;');

const measure = (text, size, bold) => {
  let w = 0;
  for (const ch of text) {
    if (ch === ' ') w += 0.27;
    else if (/[A-Z0-9«»&@%]/.test(ch)) w += 0.64;
    else if (/[il.,'|:;!]/.test(ch)) w += 0.28;
    else w += 0.53;
  }
  return w * size * (bold ? 1.05 : 1);
};

function line(text, opts = {}) {
  return { text, size: 13, color: C.ink, bold: false, italic: false, ...opts };
}
function rect(id, x, y, w, h, opts = {}) {
  return { kind: 'rect', id, x, y, w, h, r: opts.r ?? 0, fill: opts.fill ?? C.white,
    stroke: opts.stroke ?? C.ink, sw: opts.sw ?? 1.2, dash: opts.dash ?? false,
    label: opts.label ?? null, z: opts.z ?? 10 };
}
function ellipse(id, cx, cy, rx, ry, opts = {}) {
  return { kind: 'ellipse', id, cx, cy, rx, ry, fill: opts.fill ?? C.white,
    stroke: opts.stroke ?? C.ink, sw: opts.sw ?? 1.2, label: opts.label ?? null, z: opts.z ?? 10 };
}
function diamond(id, cx, cy, w, h, opts = {}) {
  return { kind: 'diamond', id, cx, cy, w, h, fill: opts.fill ?? C.white,
    stroke: opts.stroke ?? C.ink, sw: opts.sw ?? 1.2, label: opts.label ?? null, z: opts.z ?? 10 };
}
function actor(id, cx, cy, label, opts = {}) {
  return { kind: 'actor', id, cx, cy, stroke: opts.stroke ?? C.ink,
    label: [line(label, { size: 13, bold: true })], z: opts.z ?? 10 };
}
function text(id, cx, cy, w, h, lines, opts = {}) {
  return { kind: 'text', id, cx, cy, w, h, align: opts.align ?? 'center',
    bg: opts.bg ?? false, lines, z: opts.z ?? 20 };
}
function edge(id, from, to, opts = {}) {
  return { kind: 'edge', id, from, to, points: opts.points ?? [],
    stroke: opts.stroke ?? C.ink, width: opts.width ?? 1.2,
    dash: opts.dash ?? false, startArrow: opts.startArrow ?? null,
    endArrow: opts.endArrow ?? 'block', opacity: opts.opacity ?? 1, z: opts.z ?? 2 };
}
const nid = (id, fx = 0.5, fy = 0.5) => ({ id, fx, fy });
const pt = (x, y) => ({ x, y });
const actorBox = (n) => ({ x: n.cx - 22, y: n.cy - 26, w: 44, h: 64 });

function anchorOf(ref, byId) {
  if (ref.x !== undefined) return { x: ref.x, y: ref.y };
  const n = byId.get(ref.id);
  const fx = ref.fx ?? 0.5, fy = ref.fy ?? 0.5;
  if (n.kind === 'ellipse') {
    const dx = fx * 2 - 1, dy = fy * 2 - 1;
    if (!dx && !dy) return { x: n.cx, y: n.cy };
    const t = 1 / Math.hypot(dx / n.rx, dy / n.ry);
    return { x: n.cx + dx * t, y: n.cy + dy * t };
  }
  if (n.kind === 'diamond') {
    const cx = n.cx, cy = n.cy;
    if (fx === 1) return { x: cx + n.w / 2, y: cy };
    if (fx === 0) return { x: cx - n.w / 2, y: cy };
    if (fy === 0) return { x: cx, y: cy - n.h / 2 };
    if (fy === 1) return { x: cx, y: cy + n.h / 2 };
    return { x: cx + (fx - 0.5) * n.w, y: cy + (fy - 0.5) * n.h };
  }
  if (n.kind === 'actor') {
    const b = actorBox(n);
    return { x: b.x + fx * b.w, y: b.y + fy * b.h };
  }
  if (n.kind === 'text') return { x: n.cx + (fx - 0.5) * n.w, y: n.cy + (fy - 0.5) * n.h };
  return { x: n.x + fx * n.w, y: n.y + fy * n.h };
}
const endpointRef = (ref) => (ref.id !== undefined
  ? { id: ref.id, fx: ref.fx, fy: ref.fy }
  : { x: ref.x, y: ref.y });

/* Entity helper: header + fields + divider. Returns several nodes. */
function entity(id, x, y, w, h, name, fields, opts = {}) {
  const z = opts.z ?? 10;
  const out = [
    rect(id, x, y, w, h, { fill: opts.fill ?? C.white, stroke: opts.stroke ?? C.ink, sw: 1.2, z }),
    text(`${id}-name`, x + w / 2, y + 16, w - 10, 20,
      [line(name, { size: 12.5, bold: true })], { z: z + 1 }),
    edge(`${id}-div`, pt(x, y + 30), pt(x + w, y + 30),
      { width: 0.9, stroke: C.hairStrong, endArrow: null, z: z + 1 }),
  ];
  fields.forEach((f, i) => {
    out.push(text(`${id}-f${i}`, x + 9, y + 44 + i * 15, w - 18, 14,
      [line(f, { size: 10.5, color: C.body })], { align: 'left', z: z + 1 }));
  });
  return out;
}

/* ---------- SVG ---------- */
function renderSvg(fig) {
  const byId = new Map(fig.nodes.map((n) => [n.id, n]));
  const items = [
    ...fig.nodes.map((n, i) => ({ item: n, z: n.z ?? 10, i })),
    ...fig.edges.map((e, i) => ({ item: e, z: e.z ?? 2, i: fig.nodes.length + i })),
  ].sort((a, b) => a.z - b.z || a.i - b.i);

  const keys = new Set();
  for (const { item } of items) {
    if (item.kind !== 'edge') continue;
    if (item.endArrow) keys.add(`${item.stroke}|${item.endArrow}`);
    if (item.startArrow) keys.add(`${item.stroke}|${item.startArrow}`);
  }
  const mid = (c, k) => `m-${c.replace('#', '')}-${k}`;
  const defs = [...keys].map((key) => {
    const [color, kind] = key.split('|');
    const id = mid(color, kind);
    if (kind === 'open') {
      return `<marker id="${id}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="10" markerHeight="10" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M2,1 L11,6 L2,11" fill="none" stroke="${color}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></marker>`;
    }
    if (kind === 'crowMany') {
      return `<marker id="${id}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="11" markerHeight="11" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M10,6 L1,1 M10,6 L1,6 M10,6 L1,11" fill="none" stroke="${color}" stroke-width="1.2" stroke-linecap="round"/></marker>`;
    }
    if (kind === 'crowOne') {
      return `<marker id="${id}" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="11" markerHeight="11" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M9,1 L9,11" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round"/></marker>`;
    }
    if (kind === 'diamond') {
      return `<marker id="${id}" viewBox="0 0 12 12" refX="6" refY="6" markerWidth="12" markerHeight="12" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M1,6 L6,2 L11,6 L6,10 Z" fill="${C.ink}" stroke="${color}" stroke-width="0.8"/></marker>`;
    }
    return `<marker id="${id}" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M1,1 L11,6 L1,11 Z" fill="${color}"/></marker>`;
  }).join('\n');

  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${fig.width}" height="${fig.height}" viewBox="0 0 ${fig.width} ${fig.height}" role="img" aria-label="${escAttr(fig.title)}">`);
  out.push(`<title>${escXml(fig.title)}</title>`);
  out.push(`<defs>\n${defs}\n</defs>`);
  out.push(`<rect width="${fig.width}" height="${fig.height}" fill="${C.white}"/>`);
  for (const { item } of items) {
    if (item.kind === 'edge') out.push(renderSvgEdge(item, byId, mid));
    else out.push(renderSvgNode(item));
  }
  out.push('</svg>');
  return out.join('\n');
}

function renderSvgEdge(e, byId, mid) {
  const a = anchorOf(e.from, byId);
  const b = anchorOf(e.to, byId);
  const pts = [a, ...e.points.map((p) => ({ x: p.x, y: p.y })), b];
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${fmt(p.x)},${fmt(p.y)}`).join(' ');
  const attrs = [
    `d="${d}"`, 'fill="none"', `stroke="${e.stroke}"`, `stroke-width="${e.width}"`,
    `stroke-opacity="${e.opacity}"`, e.dash ? 'stroke-dasharray="6 4"' : '',
    e.startArrow ? `marker-start="url(#${mid(e.stroke, e.startArrow)})"` : '',
    e.endArrow ? `marker-end="url(#${mid(e.stroke, e.endArrow)})"` : '',
    'stroke-linecap="round"', 'stroke-linejoin="round"',
  ].filter(Boolean).join(' ');
  return `<path ${attrs}/>`;
}

function renderSvgNode(n) {
  if (n.kind === 'rect') {
    const dash = n.dash ? ' stroke-dasharray="6 4"' : '';
    return [
      `<rect x="${fmt(n.x)}" y="${fmt(n.y)}" width="${fmt(n.w)}" height="${fmt(n.h)}" rx="${fmt(n.r)}" fill="${n.fill}" stroke="${n.stroke}" stroke-width="${n.sw}"${dash}/>`,
      n.label ? svgLines(n.label, n.x + n.w / 2, n.y + n.h / 2, 'middle') : '',
    ].filter(Boolean).join('\n');
  }
  if (n.kind === 'ellipse') {
    return [
      `<ellipse cx="${fmt(n.cx)}" cy="${fmt(n.cy)}" rx="${fmt(n.rx)}" ry="${fmt(n.ry)}" fill="${n.fill}" stroke="${n.stroke}" stroke-width="${n.sw}"/>`,
      n.label ? svgLines(n.label, n.cx, n.cy, 'middle') : '',
    ].filter(Boolean).join('\n');
  }
  if (n.kind === 'diamond') {
    const pts = `${fmt(n.cx)},${fmt(n.cy - n.h / 2)} ${fmt(n.cx + n.w / 2)},${fmt(n.cy)} ${fmt(n.cx)},${fmt(n.cy + n.h / 2)} ${fmt(n.cx - n.w / 2)},${fmt(n.cy)}`;
    return [
      `<polygon points="${pts}" fill="${n.fill}" stroke="${n.stroke}" stroke-width="${n.sw}"/>`,
      n.label ? svgLines(n.label, n.cx, n.cy, 'middle') : '',
    ].filter(Boolean).join('\n');
  }
  if (n.kind === 'actor') {
    const { cx, cy, stroke } = n;
    return [
      `<circle cx="${fmt(cx)}" cy="${fmt(cy - 18)}" r="8" fill="none" stroke="${stroke}" stroke-width="1.4"/>`,
      `<path d="M${fmt(cx)},${fmt(cy - 10)} L${fmt(cx)},${fmt(cy + 10)} M${fmt(cx - 15)},${fmt(cy - 2)} L${fmt(cx + 15)},${fmt(cy - 2)} M${fmt(cx)},${fmt(cy + 10)} L${fmt(cx - 11)},${fmt(cy + 30)} M${fmt(cx)},${fmt(cy + 10)} L${fmt(cx + 11)},${fmt(cy + 30)}" fill="none" stroke="${stroke}" stroke-width="1.4" stroke-linecap="round"/>`,
      svgLines(n.label, cx, cy + 44, 'middle'),
    ].join('\n');
  }
  if (n.kind === 'text') {
    const anchor = n.align === 'left' ? 'start' : n.align === 'right' ? 'end' : 'middle';
    let bg = '';
    if (n.bg) {
      const w = Math.max(...n.lines.map((l) => measure(l.text, l.size, l.bold))) + 8;
      const h = n.lines.reduce((s, l) => s + l.size * LH, 0) + 2;
      const x = n.align === 'left' ? n.cx - 4 : n.align === 'right' ? n.cx - w + 4 : n.cx - w / 2;
      bg = `<rect x="${fmt(x)}" y="${fmt(n.cy - h / 2)}" width="${fmt(w)}" height="${fmt(h)}" fill="${C.white}"/>`;
    }
    return [bg, svgLines(n.lines, n.cx, n.cy, anchor)].join('\n');
  }
  return '';
}

function svgLines(lines, cx, cy, anchor) {
  const total = lines.reduce((s, l) => s + l.size * LH, 0);
  let y = cy - total / 2;
  return lines.map((l) => {
    const h = l.size * LH;
    const yy = y + h / 2;
    y += h;
    const attrs = [
      `x="${fmt(cx)}"`, `y="${fmt(yy)}"`, `font-family="${FONT}"`, `font-size="${l.size}"`,
      `fill="${l.color}"`, l.bold ? 'font-weight="700"' : '', l.italic ? 'font-style="italic"' : '',
      `text-anchor="${anchor}"`, 'dominant-baseline="central"',
    ].filter(Boolean).join(' ');
    return `<text ${attrs}>${escXml(l.text)}</text>`;
  }).join('\n');
}

/* ---------- draw.io ---------- */
function renderDrawio(fig) {
  const byId = new Map(fig.nodes.map((n) => [n.id, n]));
  const items = [
    ...fig.nodes.map((n, i) => ({ item: n, z: n.z ?? 10, i })),
    ...fig.edges.map((e, i) => ({ item: e, z: e.z ?? 2, i: fig.nodes.length + i })),
  ].sort((a, b) => a.z - b.z || a.i - b.i);
  const cells = items.map(({ item }) => renderDrawioCell(item, byId)).filter(Boolean);
  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="draw.io" type="device">
  <diagram id="${escAttr(fig.slug)}" name="${escAttr(fig.title)}">
    <mxGraphModel dx="${fig.width}" dy="${fig.height}" grid="0" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${fig.width}" pageHeight="${fig.height}" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
${cells.map((c) => '        ' + c).join('\n')}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
`;
}

function htmlValue(lines) {
  return lines.map((l) => {
    const style = [`font-size:${l.size}px`, `color:${l.color}`, `line-height:${LH}`,
      l.bold ? 'font-weight:700' : '', l.italic ? 'font-style:italic' : ''].filter(Boolean).join(';');
    return `<div style="${style}">${escXml(l.text)}</div>`;
  }).join('');
}
function baseFont(lines) {
  const l = lines[0];
  return `fontFamily=Arial;fontSize=${l.size};fontColor=${l.color};${l.bold ? 'fontStyle=1;' : ''}${l.italic ? 'fontStyle=2;' : ''}`;
}
function renderDrawioCell(n, byId) {
  if (n.kind === 'edge') {
    const arrowMap = { block: 'block', open: 'open', crowMany: 'ERmany', crowOne: 'ERone', diamond: 'diamond', none: 'none' };
    const end = arrowMap[n.endArrow] || 'none';
    const start = arrowMap[n.startArrow] || 'none';
    const style = ['edgeStyle=none', 'rounded=0', 'html=1', `endArrow=${end}`,
      `endFill=${end === 'block' ? 1 : 0}`, 'endSize=7', `startArrow=${start}`,
      `startFill=${start === 'block' || start === 'diamond' ? 1 : 0}`, `strokeColor=${n.stroke}`, `strokeWidth=${n.width}`,
      n.dash ? 'dashed=1;dashPattern=6 4' : 'dashed=0',
      n.opacity !== 1 ? `opacity=${Math.round(n.opacity * 100)}` : ''].filter(Boolean).join(';') + ';';
    const a = endpointRef(n.from), b = endpointRef(n.to);
    const geo = [];
    if (a.id) geo.push(`source="${escAttr(a.id)}"`, `exitX="${a.fx ?? 0.5}"`, `exitY="${a.fy ?? 0.5}"`);
    if (b.id) geo.push(`target="${escAttr(b.id)}"`, `entryX="${b.fx ?? 0.5}"`, `entryY="${b.fy ?? 0.5}"`);
    const attrs = [`id="${escAttr(n.id)}"`, 'value=""', `style="${escAttr(style)}"`, 'edge="1"', 'parent="1"', ...geo].join(' ');
    const points = n.points.length
      ? `\n          <Array as="points">${n.points.map((p) => `<mxPoint x="${fmt(p.x)}" y="${fmt(p.y)}"/>`).join('')}</Array>`
      : '';
    const src = a.id ? '' : `<mxPoint x="${fmt(a.x)}" y="${fmt(a.y)}" as="sourcePoint"/>`;
    const tgt = b.id ? '' : `<mxPoint x="${fmt(b.x)}" y="${fmt(b.y)}" as="targetPoint"/>`;
    return `<mxCell ${attrs}>
          <mxGeometry relative="1" as="geometry">${src}${tgt}${points}</mxGeometry>
        </mxCell>`;
  }
  let x = 0, y = 0, w = 0, h = 0, style = '', value = '';
  if (n.kind === 'rect') {
    x = n.x; y = n.y; w = n.w; h = n.h;
    const arc = n.r ? Math.max(0.15, (n.r / Math.min(n.w, n.h)) * 100) : 0;
    style = [`rounded=${n.r ? 1 : 0}`, `arcSize=${arc.toFixed(2)}`, 'whiteSpace=wrap', 'html=1',
      `fillColor=${n.fill}`, `strokeColor=${n.stroke}`, `strokeWidth=${n.sw}`,
      n.dash ? 'dashed=1;dashPattern=6 4' : '', 'align=center', 'verticalAlign=middle'].filter(Boolean).join(';') + ';';
    if (n.label) { value = htmlValue(n.label); style += baseFont(n.label) + ';'; }
  } else if (n.kind === 'ellipse') {
    x = n.cx - n.rx; y = n.cy - n.ry; w = n.rx * 2; h = n.ry * 2;
    style = 'ellipse;whiteSpace=wrap;html=1;' + `fillColor=${n.fill};strokeColor=${n.stroke};strokeWidth=${n.sw};align=center;verticalAlign=middle;`;
    if (n.label) { value = htmlValue(n.label); style += baseFont(n.label) + ';'; }
  } else if (n.kind === 'diamond') {
    x = n.cx - n.w / 2; y = n.cy - n.h / 2; w = n.w; h = n.h;
    style = 'rhombus;whiteSpace=wrap;html=1;' + `fillColor=${n.fill};strokeColor=${n.stroke};strokeWidth=${n.sw};align=center;verticalAlign=middle;`;
    if (n.label) { value = htmlValue(n.label); style += baseFont(n.label) + ';'; }
  } else if (n.kind === 'actor') {
    const b = actorBox(n); x = b.x; y = b.y; w = b.w; h = b.h;
    style = 'shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;' +
      `fillColor=${C.white};strokeColor=${n.stroke};strokeWidth=1.4;` + baseFont(n.label);
    value = htmlValue(n.label);
  } else if (n.kind === 'text') {
    w = n.w; h = n.h;
    x = n.align === 'left' ? n.cx : n.align === 'right' ? n.cx - n.w : n.cx - n.w / 2;
    y = n.cy - n.h / 2;
    style = `text;html=1;strokeColor=none;fillColor=none;align=${n.align};verticalAlign=middle;` +
      baseFont(n.lines) + (n.bg ? 'labelBackgroundColor=#ffffff;' : '');
    value = htmlValue(n.lines);
  }
  return `<mxCell id="${escAttr(n.id)}" value="${escAttr(value)}" style="${escAttr(style)}" vertex="1" parent="1">
          <mxGeometry x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" as="geometry"/>
        </mxCell>`;
}

/* ---------- PNG ---------- */
const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
];
const findChrome = () => CHROME.find((p) => { try { return fs.existsSync(p); } catch { return false; } });
function renderPng(svgPath, pngPath, width, height, scale = 2) {
  const chrome = findChrome();
  if (!chrome) { console.log(`  no browser — skipped ${path.basename(pngPath)}`); return false; }
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--default-background-color=FFFFFFFF', `--force-device-scale-factor=${scale}`,
    `--window-size=${width},${height}`,
    `--user-data-dir=${path.join(os.tmpdir(), 'excelerate-diagram-render')}`,
    `--screenshot=${pngPath}`, 'file:///' + svgPath.replace(/\\/g, '/')], { stdio: 'ignore' });
  return true;
}

/* Registry */
const figures = [];
function fig(def) { def.nodes = def.nodes || []; def.edges = def.edges || []; figures.push(def); return def; }

/* ===================== SRS Figure 1 — system context ===================== */
{
  const labels = [
    text('s-in-l', 334, 506, 280, 16, [line('credentials, profile edits, attempts, posts', { size: 11, color: C.body })], { align: 'left', z: 5 }),
    text('s-out-l', 334, 610, 280, 30, [line('role home, questions, results,', { size: 10.5, color: C.body }), line('progress, notes, notifications', { size: 10.5, color: C.body })], { align: 'left', z: 5 }),
    text('t-in-l', 1392, 396, 270, 16, [line('notes, verified solutions, discussion posts, reports', { size: 11, color: C.body })], { align: 'left', z: 5 }),
    text('t-out-l', 1392, 496, 270, 16, [line('notes list, verified labels, discussion updates', { size: 11, color: C.body })], { align: 'left', z: 5 }),
    text('r-in-l', 1542, 238, 250, 16, [line('approve / edit / reject, comments', { size: 11, color: C.body })], { align: 'left', z: 5 }),
    text('r-out-l', 1438, 238, 250, 16, [line('AI-checked queue, question, similar past paper', { size: 11, color: C.body })], { align: 'right', z: 5 }),
    text('a-in-l', 1000, 1040, 240, 16, [line('run requests, imports, user actions', { size: 10.5, color: C.body })], { align: 'right', z: 5 }),
    text('a-out-l', 1212, 1100, 260, 16, [line('run status, counts, audit, report queue', { size: 10.5, color: C.body })], { align: 'left', z: 5 }),
    text('svc1-l', 1557, 724, 220, 16, [line('programs and output', { size: 10.5, color: C.muted })], { align: 'left', bg: true, z: 5 }),
    text('svc2-l', 1587, 844, 230, 16, [line('prompts, passages / labelled reply', { size: 10.5, color: C.muted })], { align: 'left', bg: true, z: 5 }),
    text('svc3-l', 1607, 964, 220, 16, [line('reset and account email', { size: 10.5, color: C.muted })], { align: 'left', bg: true, z: 5 }),
  ];
  fig({
    doc: 'SRS', no: 1, section: '§2.3', slug: 'srs-fig-01-system-context',
    title: 'Figure 1 — System context (original)', current: false, note: 'Retained on request; superseded by the readable variant.', width: 2000, height: 1400,
    nodes: [
      rect('platform', 620, 320, 760, 660, { r: 4, fill: C.white, stroke: C.ink, sw: 1.8, z: 2 }),
      text('platform-title', 1000, 362, 620, 30, [line('Excelerate Platform', { size: 22, bold: true, color: C.brand })], { z: 3 }),
      text('platform-sub', 1000, 394, 660, 22, [line('mobile app · web app · API gateway · main and AI backends', { size: 11.5, color: C.muted })], { z: 3 }),
      text('platform-body', 1000, 650, 640, 44, [line('accounts · questions · marking · community', { size: 13, color: C.body }), line('progress · AI coach · administration', { size: 13, color: C.body })], { z: 3 }),
      rect('student', 100, 420, 220, 280, { fill: C.panelStrong, stroke: C.ink, sw: 1.4, label: [line('Student', { size: 15, bold: true })], z: 4 }),
      rect('teacher', 1680, 300, 220, 280, { fill: C.panelStrong, stroke: C.ink, sw: 1.4, label: [line('Teacher', { size: 15, bold: true })], z: 4 }),
      rect('reviewer', 1400, 80, 260, 90, { fill: C.panelStrong, stroke: C.ink, sw: 1.4, label: [line('Reviewer', { size: 15, bold: true })], z: 4 }),
      rect('admin', 1040, 1150, 240, 90, { fill: C.panelStrong, stroke: C.ink, sw: 1.4, label: [line('Admin', { size: 15, bold: true })], z: 4 }),
      rect('svc-judge', 1700, 760, 260, 64, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1.1, dash: true,
        label: [line('Judge0', { size: 12, bold: true, color: C.body }), line('code execution', { size: 10, color: C.muted })], z: 4 }),
      rect('svc-llm', 1700, 860, 260, 64, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1.1, dash: true,
        label: [line('Language-model service', { size: 12, bold: true, color: C.body }), line('marking, checks, coach', { size: 10, color: C.muted })], z: 4 }),
      rect('svc-mail', 1700, 960, 260, 64, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1.1, dash: true,
        label: [line('Email service', { size: 12, bold: true, color: C.body }), line('SMTP', { size: 10, color: C.muted })], z: 4 }),
      ...labels,
    ],
    edges: [
      edge('s-in', pt(322, 520), pt(616, 520), { z: 2 }),
      edge('s-out', pt(616, 620), pt(322, 620), { z: 2 }),
      edge('t-in', pt(1678, 410), pt(1384, 410), { z: 2 }),
      edge('t-out', pt(1384, 510), pt(1678, 510), { z: 2 }),
      edge('r-in', pt(1530, 172), pt(1530, 316), { z: 2 }),
      edge('r-out', pt(1450, 316), pt(1450, 172), { z: 2 }),
      edge('a-in', pt(1100, 982), pt(1100, 1146), { z: 2 }),
      edge('a-out', pt(1200, 1146), pt(1200, 982), { z: 2 }),
      edge('svc1', pt(1382, 700), pt(1698, 792), { dash: true, stroke: C.muted, width: 1.1, endArrow: 'open', z: 2, points: [pt(1550, 700), pt(1550, 792)] }),
      edge('svc2', pt(1382, 820), pt(1698, 892), { dash: true, stroke: C.muted, width: 1.1, endArrow: 'open', z: 2, points: [pt(1580, 820), pt(1580, 892)] }),
      edge('svc3', pt(1382, 940), pt(1698, 992), { dash: true, stroke: C.muted, width: 1.1, endArrow: 'open', z: 2, points: [pt(1600, 940), pt(1600, 992)] }),
    ],
  });
}

/* ===================== SRS Figure 1 (readable variant) ===================== */
{
  const nodes = [], edges = [];
  nodes.push(rect('platform', 470, 300, 580, 420, { r: 4, fill: C.white, stroke: C.ink, sw: 1.8, z: 2 }));
  nodes.push(text('p-title', 760, 345, 520, 40, [line('Excelerate Platform', { size: 36, bold: true, color: C.brand })], { z: 3 }));
  nodes.push(text('p-sub', 760, 390, 520, 28, [line('mobile app · web app · API gateway', { size: 22, color: C.muted })], { z: 3 }));
  nodes.push(text('p-body', 760, 570, 500, 110, [
    line('accounts · questions · marking', { size: 26, color: C.body }),
    line('community · progress · AI coach', { size: 26, color: C.body }),
    line('administration', { size: 26, color: C.body }),
  ], { z: 3 }));

  nodes.push(rect('student', 30, 420, 200, 280, { fill: C.panelStrong, stroke: C.ink, sw: 1.4, label: [line('Student', { size: 28, bold: true })], z: 4 }));
  nodes.push(rect('teacher', 1280, 380, 200, 280, { fill: C.panelStrong, stroke: C.ink, sw: 1.4, label: [line('Teacher', { size: 28, bold: true })], z: 4 }));
  nodes.push(rect('reviewer', 1050, 60, 300, 100, { fill: C.panelStrong, stroke: C.ink, sw: 1.4, label: [line('Reviewer', { size: 28, bold: true })], z: 4 }));
  nodes.push(rect('admin', 580, 1000, 280, 100, { fill: C.panelStrong, stroke: C.ink, sw: 1.4, label: [line('Admin', { size: 28, bold: true })], z: 4 }));

  nodes.push(rect('svc-judge', 1150, 760, 240, 60, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1.1, dash: true,
    label: [line('Judge0', { size: 22, bold: true, color: C.body }), line('code execution', { size: 16, color: C.muted })], z: 4 }));
  nodes.push(rect('svc-llm', 1150, 850, 240, 64, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1.1, dash: true,
    label: [line('Language model', { size: 22, bold: true, color: C.body }), line('marking, checks, coach', { size: 16, color: C.muted })], z: 4 }));
  nodes.push(rect('svc-mail', 1150, 944, 240, 60, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1.1, dash: true,
    label: [line('Email service', { size: 22, bold: true, color: C.body }), line('SMTP', { size: 16, color: C.muted })], z: 4 }));

  edges.push(edge('s-in', pt(232, 500), pt(466, 500), { width: 1.3, z: 2 }));
  edges.push(edge('s-out', pt(466, 620), pt(232, 620), { width: 1.3, z: 2 }));
  edges.push(edge('t-in', pt(1278, 460), pt(1054, 460), { width: 1.3, z: 2 }));
  edges.push(edge('t-out', pt(1054, 580), pt(1278, 580), { width: 1.3, z: 2 }));
  edges.push(edge('r-in', pt(1110, 162), pt(1110, 296), { width: 1.3, z: 2 }));
  edges.push(edge('r-out', pt(1210, 296), pt(1210, 162), { width: 1.3, z: 2 }));
  edges.push(edge('a-in', pt(680, 998), pt(680, 824), { width: 1.3, z: 2 }));
  edges.push(edge('a-out', pt(790, 824), pt(790, 998), { width: 1.3, z: 2 }));
  edges.push(edge('sv1', pt(1052, 640), pt(1148, 790), { dash: true, stroke: C.muted, width: 1.1, endArrow: 'open', z: 2, points: [pt(1100, 700), pt(1100, 790)] }));
  edges.push(edge('sv2', pt(1052, 660), pt(1148, 882), { dash: true, stroke: C.muted, width: 1.1, endArrow: 'open', z: 2, points: [pt(1120, 720), pt(1120, 882)] }));
  edges.push(edge('sv3', pt(1052, 680), pt(1148, 974), { dash: true, stroke: C.muted, width: 1.1, endArrow: 'open', z: 2, points: [pt(1140, 740), pt(1140, 974)] }));

  const lab = (id, cx, cy, lines, align = 'left') => nodes.push(text(id, cx, cy, 230, lines.length * 30,
    lines.map((t) => line(t, { size: 24, color: C.ink })), { align, bg: true, z: 6 }));
  lab('s-in-l', 242, 465, ['sign-in, profile,', 'answers, posts']);
  lab('s-out-l', 242, 585, ['questions, results,', 'progress, notes']);
  lab('t-in-l', 1058, 425, ['notes, verified', 'solutions, posts']);
  lab('t-out-l', 1058, 545, ['notes, labels,', 'discussion updates']);
  lab('r-in-l', 1098, 220, ['decisions,', 'comments'], 'right');
  lab('r-out-l', 1222, 220, ['queue, question,', 'similar paper']);
  lab('a-in-l', 592, 860, ['runs, imports,', 'user actions']);
  lab('a-out-l', 802, 860, ['run status,', 'audit, reports']);
  nodes.push(text('sv1-l', 1110, 742, 200, 20, [line('programs / output', { size: 18, color: C.muted })], { align: 'left', bg: true, z: 6 }));
  nodes.push(text('sv2-l', 1130, 832, 210, 20, [line('prompts / reply', { size: 18, color: C.muted })], { align: 'left', bg: true, z: 6 }));
  nodes.push(text('sv3-l', 1150, 926, 210, 20, [line('reset email', { size: 18, color: C.muted })], { align: 'left', bg: true, z: 6 }));

  fig({ doc: 'SRS', no: 1, section: '§2.3', slug: 'srs-fig-01-system-context-readable', scale: 3,
    title: 'Figure 1 — System context (readable variant)', current: true,
    note: 'Used in SRS §2.3.',
    width: 1520, height: 1160, nodes, edges });
}

/* ===================== SRS Figure 2 — use case overview ===================== */
{
  const nodes = [], edges = [];
  nodes.push(rect('boundary', 300, 120, 1040, 1380, { r: 3, fill: C.white, stroke: C.ink, sw: 1.6, z: 1 }));
  nodes.push(text('b-title', 820, 160, 520, 34, [line('Excelerate', { size: 34, bold: true, color: C.brand })], { z: 6 }));

  const studentCases = [
    ['01', ['Register account']], ['02', ['Log in and out']], ['03', ['Reset password']],
    ['04', ['Browse past paper', 'questions']], ['05', ['Browse practice', 'questions']],
    ['06', ['Solve and submit', 'a question']], ['07', ['View result', 'and feedback']],
    ['08', ['Run pseudocode']], ['09', ['Share a solution']],
    ['10', ['Like and comment']], ['11', ['Take part in', 'discussion']],
    ['12', ['View progress', 'and weak topics']], ['13', ['Ask the study coach']],
    ['14', ['Manage profile']], ['15', ['View teacher notes']],
    ['ALL-01', ['View notifications']], ['ALL-02', ['Report content']],
  ];
  const rx = 160, ry = 61, leftX = 480, rightX = 820;
  studentCases.forEach(([no, names], i) => {
    const left = i < 9;
    const row = left ? i : i - 9;
    nodes.push(ellipse(`uc-${no}`, left ? leftX : rightX, 240 + row * 148, rx, ry, {
      label: [line(`UC-STU-${no}`.replace('UC-STU-ALL', 'UC-ALL'), { size: 16, color: C.muted }),
        ...names.map((n) => line(n, { size: 28 }))], z: 5,
    }));
  });

  const staff = [
    ['TEA-01', ['Publish a', 'teacher note'], 250], ['TEA-02', ['Verify a solution'], 395],
    ['REV-01', ['Review a practice', 'question'], 540],
    ['ADM-01', ['Import and tag', 'content'], 685], ['ADM-02', ['Run the question', 'pipeline'], 830],
    ['ADM-03', ['Manage users'], 975], ['ADM-04', ['Moderate reported', 'content'], 1120],
    ['ADM-05', ['Maintain topics', 'and questions'], 1265],
  ];
  staff.forEach(([id, names, cy]) => {
    nodes.push(ellipse(id, 1150, cy, 160, 58, {
      fill: id.startsWith('ADM') ? C.panel : C.white,
      stroke: id.startsWith('ADM') ? C.hairStrong : C.ink,
      label: [line(`UC-${id}`, { size: 16, color: C.muted }), ...names.map((n) => line(n, { size: 26 }))], z: 5,
    }));
  });

  nodes.push(actor('student', 130, 820, 'Student', { z: 5 }));
  nodes.push(actor('teacher', 1510, 340, 'Teacher', { z: 5 }));
  nodes.push(actor('reviewer', 1510, 620, 'Reviewer', { z: 5 }));
  nodes.push(actor('admin', 1510, 1050, 'Admin', { z: 5 }));

  studentCases.forEach(([no]) => {
    const i = studentCases.findIndex((x) => x[0] === no);
    const cx = i < 9 ? leftX : rightX;
    const cy = 240 + (i < 9 ? i : i - 9) * 148;
    edges.push(edge(`a-${no}`, pt(160, 820), pt(cx - rx, cy), { width: 1.1, opacity: 0.5, endArrow: null, z: 2 }));
  });
  edges.push(edge('a-tea1', pt(1485, 346), nid('TEA-01', 1, 0.5), { width: 1.1, endArrow: null, z: 2 }));
  edges.push(edge('a-tea2', pt(1485, 352), nid('TEA-02', 1, 0.5), { width: 1.1, endArrow: null, z: 2 }));
  edges.push(edge('a-rev', pt(1485, 626), nid('REV-01', 1, 0.5), { width: 1.1, endArrow: null, z: 2 }));
  staff.filter(([id]) => id.startsWith('ADM')).forEach(([id]) => {
    edges.push(edge(`a-${id}`, pt(1485, 1056), nid(id, 1, 0.5), { width: 1.1, endArrow: null, z: 2 }));
  });

  edges.push(edge('inc-06-07', nid('uc-06', 0.5, 1), nid('uc-07', 0.5, 0), {
    dash: true, endArrow: 'open', stroke: C.muted, width: 1.1, z: 3,
  }));
  nodes.push(text('inc-l', 500, 1054, 100, 16, [line('«include»', { size: 16, italic: true, color: C.muted })], { align: 'left', bg: true, z: 6 }));
  edges.push(edge('ext-03-02', nid('uc-03', 0.5, 0), nid('uc-02', 0.5, 1), {
    dash: true, endArrow: 'open', stroke: C.muted, width: 1.1, z: 3,
  }));
  nodes.push(text('ext-l', 500, 455, 120, 18, [line('«extend»', { size: 18, italic: true, color: C.muted })], { align: 'left', bg: true, z: 6 }));

  nodes.push(text('all-note', 660, 1532, 700, 16, [line('UC-ALL-01 and UC-ALL-02 are available to all signed-in roles.', { size: 14, italic: true, color: C.muted })], { bg: true, z: 6 }));

  const services = [
    ['svc-judge', 360, 'Judge0', 'runs programs (UC-STU-08)'],
    ['svc-llm', 690, 'Language-model service', 'marking and coach'],
    ['svc-mail', 1020, 'Email service', 'reset links (UC-STU-03)'],
  ];
  services.forEach(([id, x, name, sub]) => {
    nodes.push(rect(id, x, 1560, 260, 70, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1, dash: true,
      label: [line(name, { size: 20, bold: true, color: C.body }), line(sub, { size: 16, color: C.muted })], z: 5 }));
    edges.push(edge(`${id}-link`, pt(x + 130, 1558), pt(x + 130, 1502), { dash: true, endArrow: 'none', stroke: C.muted, width: 1, z: 2 }));
  });
  nodes.push(text('svc-note', 360, 1668, 1000, 18, [line('Secondary services (dashed): Judge0, language-model service, email service.', { size: 16, italic: true, color: C.muted })], { align: 'left', z: 6 }));

  fig({ doc: 'SRS', no: 2, section: '§4.2', slug: 'srs-fig-02-use-case-overview', scale: 3,
    title: 'Figure 2 — Use case overview', width: 1620, height: 1740, nodes, edges });
}

/* ===================== SDS Figure 1 — component architecture ===================== */
{
  const nodes = [], edges = [];
  const pkg = (id, x, y, w, h, name) => {
    nodes.push(rect(id, x, y, w, h, { r: 3, fill: 'none', stroke: C.hairStrong, sw: 1.2, z: 1 }));
    nodes.push(text(`${id}-t`, x + 14, y + 18, w - 28, 18, [line(name, { size: 11, bold: true, color: C.muted })], { align: 'left', z: 2 }));
  };
  const mini = (id, x, y, w, h, name) => nodes.push(rect(id, x, y, w, h, {
    r: 2, fill: C.white, stroke: C.ink, sw: 1, label: [line(name, { size: 10.5, color: C.body })], z: 4,
  }));
  pkg('pk-client', 60, 100, 360, 340, 'Client');
  mini('webapp', 90, 160, 140, 58, 'WebApp');
  mini('mobileapp', 250, 160, 140, 58, 'MobileApp');
  mini('editor', 90, 240, 140, 58, 'EditorPanel');
  mini('solve', 250, 240, 140, 58, 'SolvePanel');
  mini('result', 90, 320, 140, 58, 'ResultPanel');
  mini('feed', 250, 320, 140, 58, 'CommunityFeed');
  pkg('pk-edge', 480, 100, 380, 180, 'Edge');
  mini('gateway', 510, 150, 150, 60, 'APIGateway');
  mini('jwt', 690, 150, 140, 60, 'JWTGuard');
  pkg('pk-main', 480, 360, 780, 640, 'Main backend (Node.js)');
  const main = ['AuthService', 'ProfileService', 'UserAdminService', 'CatalogueService', 'QuestionService', 'SearchService',
    'AttemptService', 'MarkingClient', 'CompilerService', 'Judge0Client', 'SolutionService', 'CommentService',
    'DiscussionService', 'ProgressService', 'CoachClient', 'NotificationService', 'TeacherNoteService', 'FileService',
    'ReportService', 'ModerationService', 'ContentAdminService', 'PipelineService', 'ReviewerService', 'AuditService', 'EmailService'];
  main.forEach((name, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    mini(`m-${i}`, 500 + col * 186, 400 + row * 74, 170, 60, name);
  });
  pkg('pk-ai', 1320, 360, 600, 640, 'AI backend (FastAPI)');
  const ai = ['MarkingEngine', 'NumericChecker', 'PipelineWorker', 'AIQuestionChecker', 'EmbeddingService', 'CoachEngine', 'RetrievalService'];
  ai.forEach((name, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    mini(`ai-${i}`, 1350 + col * 280, 410 + row * 90, 260, 68, name);
  });
  pkg('pk-data', 480, 1080, 900, 210, 'Data stores');
  ['PostgreSQL', 'RedisQueue', 'QdrantIndex', 'MinIOStore'].forEach((name, i) => mini(`d-${i}`, 500 + i * 216, 1130, 196, 66, name));
  pkg('pk-ext', 1480, 1080, 760, 210, 'External services');
  ['Judge0', 'Language-model service', 'SMTP server'].forEach((name, i) => mini(`x-${i}`, 1502 + i * 244, 1130, 226, 66, name));
  edges.push(edge('c-edge', pt(422, 260), pt(478, 220), { stroke: C.muted, endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('e-main', pt(670, 282), pt(670, 358), { endArrow: 'open', width: 1.2, z: 2 }));
  edges.push(edge('e-ai', pt(860, 190), pt(1320, 300), { endArrow: 'open', width: 1.2, z: 2, points: [pt(1200, 190), pt(1200, 300), pt(1318, 300)] }));
  edges.push(edge('main-ai', pt(1262, 660), pt(1318, 660), { endArrow: 'open', width: 1.2, z: 2 }));
  edges.push(edge('main-data', pt(900, 1002), pt(900, 1078), { endArrow: 'open', width: 1.2, z: 2 }));
  edges.push(edge('ai-data', pt(1500, 1002), pt(1300, 1078), { endArrow: 'open', width: 1.1, z: 2, points: [pt(1400, 1002), pt(1400, 1078), pt(1300, 1078)] }));
  edges.push(edge('main-ext', pt(1262, 900), pt(1540, 1078), { endArrow: 'open', width: 1.1, z: 2, points: [pt(1320, 900), pt(1320, 1060), pt(1540, 1060), pt(1540, 1078)] }));
  edges.push(edge('ai-ext', pt(1620, 1002), pt(1760, 1078), { endArrow: 'open', width: 1.1, z: 2, points: [pt(1760, 1002), pt(1760, 1078)] }));
  nodes.push(text('l-https', 452, 240, 90, 14, [line('HTTPS', { size: 9.5, color: C.muted })], { bg: true, z: 6 }));
  nodes.push(text('l-route', 682, 320, 90, 14, [line('routed', { size: 9.5, color: C.muted })], { align: 'left', bg: true, z: 6 }));
  nodes.push(text('l-model', 1140, 172, 140, 14, [line('model requests', { size: 9.5, color: C.muted })], { align: 'left', bg: true, z: 6 }));
  nodes.push(text('l-mark', 1268, 644, 130, 14, [line('marking, pipeline', { size: 9.5, color: C.muted })], { align: 'right', bg: true, z: 6 }));
  nodes.push(text('l-data', 912, 1034, 220, 14, [line('SQL · queue · vectors · objects', { size: 9.5, color: C.muted })], { align: 'left', bg: true, z: 6 }));
  nodes.push(text('l-ext', 1332, 892, 190, 14, [line('execution, email', { size: 9.5, color: C.muted })], { align: 'left', bg: true, z: 6 }));
  fig({ doc: 'SDS', no: 1, section: '§3.1', slug: 'sds-fig-01-component-architecture',
    title: 'Figure 1 — Component architecture (original)', current: false, note: 'Retained on request; superseded by the readable version.', width: 2300, height: 1340, nodes, edges });
}

/* ===================== SDS Figure 2 — layered architecture ===================== */
fig({
  doc: 'SDS', no: 2, section: '§3.2', slug: 'sds-fig-02-layered-architecture',
  title: 'Figure 2 — Layered architecture (original)', current: false, note: 'Retained on request; superseded by the readable version.', width: 1800, height: 940,
  nodes: [
    rect('band-c', 150, 90, 1300, 130, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1, z: 1 }),
    text('band-c-t', 170, 112, 200, 18, [line('Client layer', { size: 12, bold: true, color: C.body })], { align: 'left', z: 3 }),
    rect('band-e', 150, 250, 1300, 130, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1, z: 1 }),
    text('band-e-t', 170, 272, 200, 18, [line('Edge layer', { size: 12, bold: true, color: C.body })], { align: 'left', z: 3 }),
    rect('band-s', 150, 410, 1300, 210, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1, z: 1 }),
    text('band-s-t', 170, 432, 240, 18, [line('Service layer', { size: 12, bold: true, color: C.body })], { align: 'left', z: 3 }),
    rect('band-d', 150, 650, 1300, 130, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1, z: 1 }),
    text('band-d-t', 170, 672, 200, 18, [line('Data layer', { size: 12, bold: true, color: C.body })], { align: 'left', z: 3 }),
    rect('web', 300, 140, 180, 56, { r: 2, fill: C.white, label: [line('WebApp', { size: 11 })], z: 4 }),
    rect('mobile', 500, 140, 180, 56, { r: 2, fill: C.white, label: [line('MobileApp', { size: 11 })], z: 4 }),
    rect('drafts', 700, 140, 220, 56, { r: 2, fill: C.white, label: [line('Local unsent answers', { size: 11 })], z: 4 }),
    rect('gwy', 300, 300, 180, 56, { r: 2, fill: C.white, label: [line('APIGateway', { size: 11 })], z: 4 }),
    rect('jwt', 500, 300, 180, 56, { r: 2, fill: C.white, label: [line('JWTGuard', { size: 11 })], z: 4 }),
    rect('limit', 700, 300, 180, 56, { r: 2, fill: C.white, label: [line('Rate limiter', { size: 11 })], z: 4 }),
    rect('main', 200, 470, 520, 120, { r: 2, fill: C.white, label: [line('Main backend (Node.js)', { size: 11.5, bold: true }), line('accounts · questions · attempts · community · progress · notes · admin', { size: 9.5, color: C.muted })], z: 4 }),
    rect('aib', 760, 470, 420, 120, { r: 2, fill: C.white, label: [line('AI backend (FastAPI)', { size: 11.5, bold: true }), line('LangChain RAG over an open-source model', { size: 9.5, color: C.muted })], z: 4 }),
    rect('redis', 1220, 470, 190, 120, { r: 2, fill: C.white, label: [line('RedisQueue', { size: 11.5, bold: true }), line('pipeline jobs', { size: 9.5, color: C.muted })], z: 4 }),
    rect('pg', 300, 700, 170, 56, { r: 2, fill: C.white, label: [line('PostgreSQL', { size: 11 })], z: 4 }),
    rect('qd', 500, 700, 170, 56, { r: 2, fill: C.white, label: [line('Qdrant', { size: 11 })], z: 4 }),
    rect('minio', 700, 700, 170, 56, { r: 2, fill: C.white, label: [line('MinIO', { size: 11 })], z: 4 }),
    rect('rd', 900, 700, 170, 56, { r: 2, fill: C.white, label: [line('Redis cache', { size: 11 })], z: 4 }),
    rect('ext', 1490, 450, 270, 160, { r: 2, fill: C.white, stroke: C.hairStrong, dash: true,
      label: [line('External services', { size: 11, bold: true }), line('Judge0 · language model · SMTP', { size: 9.5, color: C.muted })], z: 4 }),
    text('rule', 150, 880, 900, 18, [line('Rule: a layer calls only the layer below it.', { size: 10.5, italic: true, color: C.muted })], { align: 'left', z: 5 }),
  ],
  edges: [
    edge('d1', pt(390, 198), pt(390, 298), { endArrow: 'open', width: 1.2, z: 2 }),
    edge('d2', pt(390, 358), pt(390, 468), { endArrow: 'open', width: 1.2, z: 2 }),
    edge('d3', pt(390, 592), pt(390, 698), { endArrow: 'open', width: 1.2, z: 2 }),
    edge('up', pt(1080, 698), pt(1080, 592), { dash: true, endArrow: 'open', width: 1, stroke: C.muted, z: 2 }),
    edge('async', pt(1180, 530), pt(1218, 530), { dash: true, endArrow: 'open', width: 1, stroke: C.muted, z: 2 }),
    edge('ext1', pt(1180, 470), pt(1488, 540), { dash: true, endArrow: 'open', width: 1, stroke: C.muted, z: 2, points: [pt(1440, 470), pt(1440, 540)] }),
  ].concat([
    text('d1-l', 402, 246, 120, 14, [line('HTTPS calls', { size: 9.5, color: C.muted })], { align: 'left', bg: true, z: 5 }),
    text('d2-l', 402, 412, 120, 14, [line('service calls', { size: 9.5, color: C.muted })], { align: 'left', bg: true, z: 5 }),
    text('d3-l', 402, 642, 140, 14, [line('reads and writes', { size: 9.5, color: C.muted })], { align: 'left', bg: true, z: 5 }),
    text('up-l', 1092, 642, 160, 14, [line('returned domain objects', { size: 9.5, color: C.muted })], { align: 'left', bg: true, z: 5 }),
    text('async-l', 1125, 508, 100, 14, [line('jobs', { size: 9.5, color: C.muted })], { align: 'right', bg: true, z: 5 }),
    text('ext-l', 1447, 450, 160, 14, [line('model, sandbox, email', { size: 9.5, color: C.muted })], { align: 'left', bg: true, z: 5 }),
  ]),
});

/* ===================== SDS Figure 1 (readable variant) ===================== */
{
  const nodes = [], edges = [];
  const pkg = (id, x, y, w, h, name) => {
    nodes.push(rect(id, x, y, w, h, { r: 3, fill: 'none', stroke: C.hairStrong, sw: 1.2, z: 1 }));
    nodes.push(text(`${id}-t`, x + 14, y + 20, w - 28, 22, [line(name, { size: 22, bold: true, color: C.muted })], { align: 'left', z: 2 }));
  };
  const group = (id, x, y, w, h, title, sub) => nodes.push(rect(id, x, y, w, h, {
    r: 2, fill: C.white, stroke: C.ink, sw: 1.1, z: 4,
    label: [line(title, { size: 22, bold: true, color: C.ink }), line(sub, { size: 17, color: C.muted })],
  }));

  pkg('pk-client', 40, 60, 260, 280, 'Client');
  group('webapp', 70, 130, 200, 74, 'WebApp', 'React + TypeScript');
  group('mobileapp', 70, 222, 200, 74, 'MobileApp', 'React Native');

  pkg('pk-edge', 340, 60, 270, 180, 'Edge');
  group('gateway', 370, 128, 210, 74, 'API gateway', 'Hono · JWT · roles');

  pkg('pk-main', 340, 270, 820, 600, 'Main backend (Node.js)');
  const main = [
    ['Accounts & Profiles', 'register · login · profile'],
    ['Catalogue & Questions', 'subjects · topics · questions'],
    ['Attempts & Progress', 'answers · marking · history'],
    ['Community & Discussion', 'solutions · likes · comments'],
    ['Notes & Notifications', 'teacher notes · alerts'],
    ['Reviews & Moderation', 'queue · decisions · reports'],
    ['Content & Pipeline', 'import · questions · topics · runs'],
    ['Coach & RAG client', 'chat · retrieval requests'],
    ['Email', 'reset and account mail'],
  ];
  main.forEach(([title, sub], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    group(`m-${i}`, 370 + col * 400, 310 + row * 112, i === 8 ? 780 : 380, 92, title, sub);
  });

  pkg('pk-ai', 1220, 270, 540, 600, 'AI backend (FastAPI)');
  group('ai-mark', 1250, 330, 480, 130, 'Marking & AI Check', 'rules · numeric · LLM judgment');
  group('ai-pipe', 1250, 480, 480, 130, 'Pipeline Worker', 'produce · validate · embed');
  group('ai-coach', 1250, 630, 480, 130, 'Coach & Retrieval', 'LangChain RAG · guardrails');

  pkg('pk-data', 340, 900, 820, 110, 'Data');
  ['PostgreSQL', 'Redis', 'Qdrant', 'MinIO'].forEach((name, i) => group(`d-${i}`, 360 + i * 200, 935, 180, 58, name, ''));
  pkg('pk-ext', 1220, 900, 540, 110, 'External services');
  ['Judge0', 'LLM service', 'SMTP'].forEach((name, i) => nodes.push(rect(`x-${i}`, 1230 + i * 175, 935, 165, 58, { r: 2, fill: C.white, stroke: C.ink, sw: 1.1, z: 4, label: [line(name, { size: 20, bold: true })] })));

  const A = (id, a, b, opts = {}) => edges.push(edge(id, a, b, { endArrow: 'open', width: 1.4, z: 2, ...opts }));
  A('c-g', pt(302, 235), pt(368, 165));
  A('g-m', pt(475, 204), pt(475, 268));
  A('g-a', pt(582, 165), pt(1220, 320), { points: [pt(900, 165), pt(900, 320)] });
  A('m-a', pt(1162, 600), pt(1218, 600));
  A('m-d', pt(750, 872), pt(750, 933));
  A('a-d', pt(1400, 872), pt(1100, 933), { points: [pt(1400, 890), pt(1100, 890)] });
  A('a-x', pt(1490, 762), pt(1490, 933));
  A('m-x', pt(1162, 820), pt(1300, 933), { points: [pt(1190, 820), pt(1190, 890), pt(1300, 890)] });
  const L = (id, x, y, t, align = 'left') => nodes.push(text(id, x, y, 230, 22, [line(t, { size: 18, color: C.ink })], { align, bg: true, z: 6 }));
  L('l-http', 300, 210, 'HTTPS');
  L('l-route', 488, 232, 'routed');
  L('l-model', 905, 150, 'model requests');
  L('l-mark', 1170, 578, 'marking, pipeline, coach');
  L('l-data', 762, 888, 'SQL · vectors · files');
  L('l-ext', 1500, 790, 'prompts');
  L('l-exec', 1195, 870, 'execution, mail');

  fig({ doc: 'SDS', no: 1, section: '§3.1', slug: 'sds-fig-01-component-architecture-readable', scale: 3,
    title: 'Figure 1 — Component architecture (readable variant)', current: true, note: 'Used in SDS §3.1.',
    width: 1800, height: 1050, nodes, edges });
}

/* ===================== SDS Figure 2 (readable variant) ===================== */
{
  const nodes = [], edges = [];
  const band = (id, y, h, name) => {
    nodes.push(rect(id, 100, y, 1300, h, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1, z: 1 }));
    nodes.push(text(`${id}-t`, 122, y + 24, 300, 24, [line(name, { size: 26, bold: true, color: C.body })], { align: 'left', z: 3 }));
  };
  const box = (id, x, y, w, h, title, sub = '') => nodes.push(rect(id, x, y, w, h, {
    r: 2, fill: C.white, stroke: C.ink, sw: 1.1, z: 4,
    label: sub ? [line(title, { size: 24, bold: true }), line(sub, { size: 18, color: C.muted })] : [line(title, { size: 24 })],
  }));

  band('b-client', 80, 130, 'Client layer');
  box('web', 150, 140, 220, 64, 'WebApp');
  box('mobile', 400, 140, 220, 64, 'MobileApp');
  box('drafts', 650, 140, 280, 64, 'Local unsent answers');
  band('b-edge', 250, 130, 'Edge layer');
  box('gateway', 150, 310, 220, 64, 'API gateway');
  box('jwt', 400, 310, 220, 64, 'JWT + roles');
  box('limit', 650, 310, 220, 64, 'Rate limits');
  band('b-service', 420, 230, 'Service layer');
  box('main', 150, 470, 570, 130, 'Main backend (Node.js)', 'accounts · questions · attempts · community · admin');
  box('ai', 760, 470, 370, 130, 'AI backend (FastAPI)', 'LangChain RAG over an open-source model');
  nodes.push(rect('ext', 1160, 470, 220, 130, { r: 2, fill: C.white, stroke: C.hairStrong, dash: true, sw: 1, z: 4,
    label: [line('External services', { size: 20, bold: true }), line('Judge0 · LLM · SMTP', { size: 16, color: C.muted })] }));
  band('b-data', 690, 130, 'Data layer');
  ['PostgreSQL', 'Qdrant', 'MinIO', 'Redis'].forEach((name, i) => box(`d-${i}`, 150 + i * 240, 730, 210, 60, name));

  const A = (id, a, b, label, lx, ly, opts = {}) => {
    edges.push(edge(id, a, b, { endArrow: 'open', width: 1.4, z: 2, ...opts }));
    nodes.push(text(`${id}-l`, lx, ly, 190, 20, [line(label, { size: 18, color: C.body })], { align: 'left', bg: true, z: 6 }));
  };
  A('c-e', pt(300, 210), pt(300, 308), 'HTTPS', 312, 258);
  A('e-s', pt(300, 376), pt(300, 468), 'service calls', 312, 424);
  A('s-d', pt(300, 602), pt(300, 728), 'reads and writes', 312, 660);
  A('d-s', pt(945, 728), pt(945, 602), 'domain objects', 860, 660, { dash: true, stroke: C.muted, endArrow: 'open' });
  A('s-ext', pt(1132, 535), pt(1158, 535), '', 0, 0);

  nodes.push(text('rule', 100, 870, 1000, 22, [line('Rule: a layer calls only the layer below it.', { size: 18, italic: true, color: C.muted })], { align: 'left', z: 5 }));
  fig({ doc: 'SDS', no: 2, section: '§3.2', slug: 'sds-fig-02-layered-architecture-readable', scale: 3,
    title: 'Figure 2 — Layered architecture (readable variant)', current: true, note: 'Used in SDS §3.2.',
    width: 1600, height: 950, nodes, edges });
}

/* ===================== SDS Figure 3 — deployment topology ===================== */
{
  const nodes = [], edges = [];
  nodes.push(rect('host', 120, 260, 1500, 760, { r: 4, fill: 'none', stroke: C.ink, sw: 1.4, dash: false, z: 1 }));
  nodes.push(text('host-t', 140, 282, 400, 20, [line('Linux host — Docker Compose', { size: 12, bold: true })], { align: 'left', z: 3 }));
  const dev = [['android', 150, 'Android app'], ['ios', 450, 'iOS app'], ['browser', 750, 'Web browser']];
  dev.forEach(([id, x, name]) => nodes.push(rect(id, x, 60, 260, 80, { r: 3, fill: C.panelStrong, stroke: C.ink, sw: 1.3, label: [line(name, { size: 12, bold: true })], z: 4 })));
  const svc = [['proxy', 200, 340, 'Nginx proxy + gateway'], ['api', 520, 340, 'api (Node.js)'], ['ai', 840, 340, 'ai (FastAPI)'], ['worker', 1160, 340, 'worker (pipeline)']];
  svc.forEach(([id, x, y, name]) => nodes.push(rect(id, x, y, 250, 76, { r: 2, fill: C.white, stroke: C.ink, sw: 1.1, label: [line(name, { size: 11 })], z: 4 })));
  const data = [['pg', 200, 540, 'PostgreSQL'], ['redis', 460, 540, 'Redis'], ['qdrant', 720, 540, 'Qdrant'], ['minio', 980, 540, 'MinIO'], ['judge', 1240, 540, 'Judge0']];
  data.forEach(([id, x, y, name]) => nodes.push(rect(id, x, y, 210, 70, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1, label: [line(name, { size: 11 })], z: 4 })));
  nodes.push(rect('smtp', 1240, 700, 210, 70, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1, label: [line('SMTP', { size: 11 })], z: 4 }));
  nodes.push(rect('llm', 1660, 340, 200, 90, { r: 3, fill: C.panelStrong, stroke: C.ink, sw: 1.3,
    label: [line('Language-model', { size: 11.5, bold: true }), line('service', { size: 11 })], z: 4 }));
  nodes.push(text('vol', 200, 980, 700, 18, [line('Named volumes: PostgreSQL data · MinIO objects · Redis and Qdrant storage', { size: 10, color: C.muted })], { align: 'left', z: 5 }));
  edges.push(edge('d1', pt(280, 142), pt(320, 338), { endArrow: 'open', width: 1.2, z: 2, points: [pt(280, 240), pt(320, 240)] }));
  edges.push(edge('d2', pt(580, 142), pt(640, 338), { endArrow: 'open', width: 1.2, z: 2, points: [pt(580, 240), pt(640, 240)] }));
  edges.push(edge('d3', pt(880, 142), pt(960, 338), { endArrow: 'open', width: 1.2, z: 2, points: [pt(880, 240), pt(960, 240)] }));
  edges.push(edge('p-api', pt(450, 378), pt(518, 378), { endArrow: 'open', width: 1.2, z: 2 }));
  edges.push(edge('p-ai', pt(325, 418), pt(965, 340), { endArrow: 'open', width: 1.1, z: 2, points: [pt(325, 300), pt(965, 300)] }));
  edges.push(edge('a-d', pt(640, 418), pt(640, 538), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('ai-d', pt(960, 418), pt(820, 538), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('w-j', pt(1290, 418), pt(1340, 538), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('ai-l', pt(1092, 378), pt(1658, 390), { endArrow: 'open', width: 1.1, z: 2 }));
  nodes.push(text('tls', 340, 224, 260, 14, [line('TLS 1.2+ on every external link', { size: 9.5, italic: true, color: C.muted })], { z: 5 }));
  fig({ doc: 'SDS', no: 3, section: '§3.3', slug: 'sds-fig-03-deployment-topology',
    title: 'Figure 3 — Deployment topology (original)', current: false, note: 'Retained on request; superseded by the readable version.', width: 1900, height: 1060, nodes, edges });
}

/* ===================== SDS Figure 3 (readable variant) ===================== */
{
  const nodes = [], edges = [];
  const box = (id, x, y, w, h, title, sub = '') => nodes.push(rect(id, x, y, w, h, {
    r: 2, fill: sub ? C.panel : C.white, stroke: C.ink, sw: 1.2, z: 4,
    label: sub ? [line(title, { size: 24, bold: true }), line(sub, { size: 16, color: C.muted })] : [line(title, { size: 24 })],
  }));
  nodes.push(rect('host', 80, 220, 1240, 600, { r: 4, fill: 'none', stroke: C.ink, sw: 1.6, z: 1 }));
  nodes.push(text('host-t', 880, 240, 420, 24, [line('Linux host — Docker Compose', { size: 22, bold: true })], { align: 'left', z: 3 }));
  box('android', 120, 60, 220, 80, 'Android app');
  box('browser', 420, 60, 220, 80, 'Web browser');
  box('proxy', 120, 280, 220, 70, 'Reverse proxy', 'TLS · gateway');
  box('api', 380, 280, 220, 70, 'api', 'Node.js');
  box('ai', 640, 280, 220, 70, 'ai', 'FastAPI');
  box('worker', 900, 280, 220, 70, 'worker', 'pipeline');
  nodes.push(rect('llm', 1380, 280, 180, 90, { r: 2, fill: C.panel, stroke: C.ink, sw: 1.2,
    label: [line('LLM service', { size: 22, bold: true }), line('external', { size: 16, color: C.muted })], z: 4 }));
  box('postgres', 380, 540, 170, 70, 'PostgreSQL');
  box('minio', 620, 540, 170, 70, 'MinIO');
  box('smtp', 860, 540, 170, 70, 'SMTP');
  box('redis', 1100, 540, 170, 70, 'Redis');
  box('judge0', 620, 680, 170, 70, 'Judge0');
  box('qdrant', 860, 680, 170, 70, 'Qdrant');
  nodes.push(text('vol', 120, 790, 1000, 22, [line('Named volumes: PostgreSQL data · MinIO objects · Redis and Qdrant storage', { size: 18, color: C.muted })], { align: 'left', z: 5 }));

  const A = (id, a, b, label, lx, ly, opts = {}) => {
    edges.push(edge(id, a, b, { endArrow: 'open', width: 1.4, z: 2, ...opts }));
    if (label) nodes.push(text(`${id}-l`, lx, ly, 220, 20, [line(label, { size: 18, color: C.ink })], { align: 'left', bg: true, z: 6 }));
  };
  A('d1', pt(230, 142), pt(230, 278), 'TLS', 240, 200);
  A('d2', pt(530, 142), pt(530, 230), '', 0, 0, { points: [pt(530, 210), pt(330, 210), pt(330, 278)] });
  A('p-api', pt(340, 315), pt(378, 315));
  A('p-ai', pt(230, 280), pt(750, 278), '', 0, 0, { points: [pt(230, 250), pt(750, 250)] });
  A('api-pg', pt(465, 350), pt(465, 538), 'SQL', 475, 440);
  A('api-redis', pt(520, 350), pt(1185, 538), 'cache / queue', 900, 480, { points: [pt(520, 490), pt(1185, 490)] });
  A('api-minio', pt(560, 350), pt(705, 538), 'files', 610, 500);
  A('api-smtp', pt(600, 360), pt(945, 538), 'email', 780, 470);
  A('api-judge', pt(600, 370), pt(618, 715), 'runs', 560, 690, { points: [pt(590, 470), pt(590, 715)] });
  A('ai-qdrant', pt(750, 350), pt(945, 678), 'vectors', 900, 650, { points: [pt(780, 650), pt(945, 650)] });
  A('ai-llm', pt(750, 280), pt(1470, 278), 'prompts', 1000, 198, { points: [pt(750, 210), pt(1470, 210)] });
  A('worker-redis', pt(1090, 350), pt(1185, 538), 'queue', 1120, 450);

  fig({ doc: 'SDS', no: 3, section: '§3.3', slug: 'sds-fig-03-deployment-topology-readable', scale: 3,
    title: 'Figure 3 — Deployment topology (readable variant)', current: true, note: 'Used in SDS §3.3.',
    width: 1600, height: 900, nodes, edges });
}

/* ===================== SDS Figure 4 — ER model ===================== */
{
  const nodes = [], edges = [];
  const E = (id, x, y, name, fields) => nodes.push(...entity(id, x, y, 220, 92, name, fields));
  E('app_user', 80, 80, 'app_user', ['user_id PK', 'email, password_hash', 'display_name, role, status']);
  E('subject', 400, 80, 'subject', ['subject_id PK', 'code, name', 'active']);
  E('topic', 720, 80, 'topic', ['topic_id PK', 'subject_id FK', 'name, order_index']);
  E('source_document', 1040, 80, 'source_document', ['source_id PK', 'subject_id, topic_id FK', 'year, paper, object_key']);
  E('pipeline_run', 1360, 80, 'pipeline_run', ['run_id PK', 'admin_id FK', 'status, counts']);
  E('pipeline_source', 1680, 80, 'pipeline_source', ['question_id FK', 'source_question_id FK', 'similarity']);
  E('ai_check_result', 2000, 80, 'ai_check_result', ['check_id PK', 'question_id FK', 'result, reasons']);
  E('question', 400, 320, 'question', ['question_id PK', 'topic_id FK', 'kind, status, marks']);
  E('mark_scheme_point', 720, 320, 'mark_scheme_point', ['point_id PK', 'question_id FK', 'position, marks']);
  E('question_appearance', 1040, 320, 'question_appearance', ['appearance_id PK', 'question_id FK', 'year, paper, variant']);
  E('review_record', 1360, 320, 'review_record', ['record_id PK', 'question_id FK', 'actor, decision, status']);
  E('attempt', 80, 560, 'attempt', ['attempt_id PK', 'user_id, question_id FK', 'awarded, status']);
  E('attempt_point', 400, 560, 'attempt_point', ['attempt_id FK', 'point_id FK', 'awarded']);
  E('solution', 720, 560, 'solution', ['solution_id PK', 'question_id, author_id FK', 'verified_by, counts']);
  E('solution_comment', 1040, 560, 'solution_comment', ['comment_id PK', 'solution_id FK', 'parent, author']);
  E('solution_like', 1360, 560, 'solution_like', ['solution_id FK', 'user_id FK', 'created_at']);
  E('question_discussion', 1680, 560, 'question_discussion', ['post_id PK', 'question_id FK', 'author_id FK']);
  E('coach_conversation', 80, 800, 'coach_conversation', ['conversation_id PK', 'user_id FK', 'last_message_at']);
  E('coach_message', 400, 800, 'coach_message', ['message_id PK', 'conversation_id FK', 'role, body']);
  E('teacher_note', 720, 800, 'teacher_note', ['note_id PK', 'author_id, topic_id FK', 'title, attachment_id']);
  E('attachment', 1040, 800, 'attachment', ['attachment_id PK', 'owner_id FK', 'target_type, object_key']);
  E('report', 1360, 800, 'report', ['report_id PK', 'reporter_id FK', 'target, reason, status']);
  E('notification', 1680, 800, 'notification', ['notification_id PK', 'user_id FK', 'type, read_at']);

  const rel = (id, from, to, opts = {}) => edges.push(edge(id, nid(from, opts.fx ?? 0.5, opts.fy ?? 0.5), nid(to, opts.tx ?? 0.5, opts.ty ?? 0.5), {
    startArrow: opts.one === false ? null : 'crowOne', endArrow: 'crowMany', width: 1, stroke: C.muted, z: 2, points: opts.points || [],
  }));
  rel('r-sub-topic', 'subject', 'topic', { fx: 1, tx: 0 });
  rel('r-topic-source', 'topic', 'source_document', { fx: 1, tx: 0 });
  rel('r-sub-question', 'subject', 'question', { fx: 0.7, fy: 1, tx: 0.3, ty: 0 });
  rel('r-topic-question', 'topic', 'question', { fx: 0.3, fy: 1, tx: 0.7, ty: 0 });
  rel('r-q-points', 'question', 'mark_scheme_point', { fx: 1, tx: 0 });
  rel('r-q-appear', 'question', 'question_appearance', { fx: 0.8, fy: 0, tx: 0.2, ty: 0, points: [pt(560, 280), pt(1100, 280), pt(1100, 318)] });
  rel('r-run-question', 'pipeline_run', 'question', { fx: 0.3, fy: 1, tx: 0.85, ty: 0, points: [pt(1426, 280), pt(610, 280)] });
  rel('r-run-source', 'pipeline_run', 'pipeline_source', { fx: 1, tx: 0 });
  rel('r-source-question', 'pipeline_source', 'question', { fx: 0.5, fy: 1, tx: 1, ty: 0.5, points: [pt(1790, 280), pt(760, 280), pt(760, 360)] });
  rel('r-q-check', 'question', 'ai_check_result', { fx: 0.6, fy: 0, tx: 0.2, ty: 0, points: [pt(520, 300), pt(2060, 300), pt(2060, 318)] });
  rel('r-q-review', 'question', 'review_record', { fx: 0.9, fy: 0, tx: 0.1, ty: 0, points: [pt(620, 290), pt(1410, 290), pt(1410, 318)] });
  rel('r-user-attempt', 'app_user', 'attempt', { fx: 0.35, fy: 1, tx: 0.3, ty: 0, one: true });
  rel('r-attempt-points', 'attempt', 'attempt_point', { fx: 1, tx: 0 });
  rel('r-q-attempt', 'question', 'attempt', { fx: 0.15, fy: 1, tx: 0.8, ty: 0 });
  rel('r-q-solution', 'question', 'solution', { fx: 0.5, fy: 1, tx: 0.25, ty: 0 });
  rel('r-solution-comment', 'solution', 'solution_comment', { fx: 1, tx: 0 });
  rel('r-solution-like', 'solution', 'solution_like', { fx: 0.6, fy: 1, tx: 0.3, ty: 0, points: [pt(852, 700), pt(1426, 700)] });
  rel('r-q-discussion', 'question', 'question_discussion', { fx: 0.8, fy: 0, tx: 0.5, ty: 0, points: [pt(576, 270), pt(1790, 270), pt(1790, 558)] });
  rel('r-user-conv', 'app_user', 'coach_conversation', { fx: 0.2, fy: 1, tx: 0.3, ty: 0, one: true, points: [pt(124, 280), pt(40, 280), pt(40, 846), pt(124, 846)] });
  rel('r-conv-msg', 'coach_conversation', 'coach_message', { fx: 1, tx: 0 });
  rel('r-user-note', 'app_user', 'teacher_note', { fx: 0.5, fy: 1, tx: 0.1, ty: 0, points: [pt(190, 500), pt(300, 500), pt(300, 760), pt(742, 760)] });
  rel('r-user-solution', 'app_user', 'solution', { fx: 0.65, fy: 1, tx: 0.1, ty: 0, points: [pt(223, 500), pt(700, 500), pt(700, 558)] });
  rel('r-attach-solution', 'attachment', 'solution', { fx: 0, tx: 0.9, ty: 1, startArrow: null, dash: true, points: [pt(1010, 880), pt(940, 880), pt(940, 652)] });
  rel('r-attach-note', 'attachment', 'teacher_note', { fx: 0.2, fy: 0, tx: 0.8, ty: 1, startArrow: null, dash: true });
  rel('r-report-target', 'report', 'solution_comment', { fx: 0.3, fy: 0, tx: 0.8, ty: 1, startArrow: null, dash: true, points: [pt(1426, 760), pt(1210, 760), pt(1210, 652)] });
  rel('r-user-notify', 'app_user', 'notification', { fx: 0.8, fy: 1, tx: 0.8, ty: 1, one: true, points: [pt(256, 500), pt(1840, 500), pt(1840, 892)] });
  rel('r-user-review', 'app_user', 'review_record', { fx: 0.9, fy: 0, tx: 0.8, ty: 1, one: true, points: [pt(278, 60), pt(1536, 60), pt(1536, 318)] });
  rel('r-user-run', 'app_user', 'pipeline_run', { fx: 0.1, fy: 0, tx: 0.2, ty: 0, one: true, points: [pt(102, 50), pt(1404, 50), pt(1404, 78)] });
  nodes.push(text('er-key', 80, 960, 1200, 18, [line('Crow’s foot: one — many. Dashed lines mark polymorphic links. PostgreSQL is the source of truth; Qdrant stores question embeddings.', { size: 10, italic: true, color: C.muted })], { align: 'left', z: 6 }));
  fig({ doc: 'SDS', no: 4, section: '§5.1.1', slug: 'sds-fig-04-entity-relationship-model',
    title: 'Figure 4 — Entity–relationship model (original)', current: false, note: 'Retained on request; superseded by the readable version.', width: 2600, height: 1010, nodes, edges });
}

/* ===================== SDS Figure 4 (readable variant) ===================== */
{
  const nodes = [], edges = [];
  const W = 220, H = 100;
  const E = (id, x, y, name, fields) => {
    nodes.push(rect(id, x, y, W, H, { fill: C.white, stroke: C.ink, sw: 1.2, z: 10 }));
    nodes.push(text(`${id}-n`, x + W / 2, y + 18, W - 12, 22, [line(name, { size: 19, bold: true })], { z: 11 }));
    edges.push(edge(`${id}-d`, pt(x, y + 32), pt(x + W, y + 32), { width: 0.9, stroke: C.hairStrong, endArrow: null, z: 11 }));
    fields.forEach((f, i) => nodes.push(text(`${id}-f${i}`, x + 8, y + 48 + i * 16, W - 16, 16,
      [line(f, { size: 16, color: C.body })], { align: 'left', z: 11 })));
  };
  const rel = (id, a, b, points = [], dash = false) => edges.push(edge(id, a, b, {
    startArrow: 'crowOne', endArrow: 'crowMany', width: 1.1, stroke: C.muted, z: 2, points, dash,
  }));

  nodes.push(text('panel-a', 40, 60, 700, 26, [line('Content, pipeline and review', { size: 24, bold: true, color: C.body })], { align: 'left', z: 5 }));
  nodes.push(text('panel-b', 840, 60, 660, 26, [line('People, attempts, community and notes', { size: 24, bold: true, color: C.body })], { align: 'left', z: 5 }));
  edges.push(edge('divider', pt(780, 40), pt(780, 860), { stroke: C.hair, width: 1, endArrow: null, z: 1 }));

  E('subject', 40, 120, 'subject', ['subject_id PK', 'code, name', 'active']);
  E('topic', 40, 240, 'topic', ['topic_id PK', 'subject_id FK', 'name, order_index']);
  E('source_document', 40, 360, 'source_document', ['source_id PK', 'subject_id, topic_id FK', 'year, paper, object_key']);
  E('pipeline_run', 280, 120, 'pipeline_run', ['run_id PK', 'admin_id FK', 'status, counts']);
  E('question', 280, 240, 'question', ['question_id PK', 'topic_id FK', 'kind, status, marks']);
  E('pipeline_source', 280, 480, 'pipeline_source', ['question_id FK', 'source_question_id FK', 'similarity']);
  E('mark_scheme_point', 520, 120, 'mark_scheme_point', ['point_id PK', 'question_id FK', 'position, marks']);
  E('question_appearance', 520, 240, 'question_appearance', ['appearance_id PK', 'question_id FK', 'year, paper, variant']);
  E('ai_check_result', 520, 360, 'ai_check_result', ['check_id PK', 'question_id FK', 'result, reasons']);
  E('review_record', 520, 480, 'review_record', ['record_id PK', 'question_id FK', 'actor_id, decision']);

  rel('a-sub-topic', pt(150, 220), pt(150, 240));
  rel('a-topic-source', pt(150, 340), pt(150, 360));
  rel('a-topic-question', pt(260, 290), pt(280, 290));
  rel('a-sub-question', pt(260, 170), pt(280, 290), [pt(270, 170), pt(270, 290)]);
  rel('a-run-question', pt(390, 220), pt(390, 240));
  rel('a-question-source', pt(390, 340), pt(390, 480));
  rel('a-question-msp', pt(500, 290), pt(520, 170), [pt(510, 290), pt(510, 170)]);
  rel('a-question-app', pt(500, 290), pt(520, 290));
  rel('a-question-ai', pt(500, 310), pt(520, 410), [pt(510, 310), pt(510, 410)]);
  rel('a-question-review', pt(500, 325), pt(520, 530), [pt(515, 325), pt(515, 530)]);

  E('app_user', 800, 120, 'app_user', ['user_id PK', 'email, password_hash', 'display_name, role']);
  E('attempt', 800, 300, 'attempt', ['attempt_id PK', 'user_id, question_id FK', 'awarded, status']);
  E('attempt_point', 800, 440, 'attempt_point', ['attempt_id FK', 'point_id FK', 'awarded']);
  E('coach_conversation', 800, 580, 'coach_conversation', ['conversation_id PK', 'user_id FK', 'last_message_at']);
  E('coach_message', 800, 720, 'coach_message', ['message_id PK', 'conversation_id FK', 'role, body']);
  E('question_ref', 1040, 300, 'question (panel A)', ['question_id PK', 'topic_id FK', 'kind, status, marks']);
  E('notification', 1040, 440, 'notification', ['notification_id PK', 'user_id FK', 'type, read_at']);
  E('report', 1040, 580, 'report', ['report_id PK', 'reporter_id FK', 'target_type, status']);
  E('attachment', 1040, 720, 'attachment', ['attachment_id PK', 'owner_id FK', 'target_type, object_key']);
  E('solution', 1280, 120, 'solution', ['solution_id PK', 'question_id FK', 'author_id FK']);
  E('solution_comment', 1280, 260, 'solution_comment', ['comment_id PK', 'solution_id FK', 'author_id FK']);
  E('solution_like', 1280, 400, 'solution_like', ['solution_id FK', 'user_id FK', 'created_at']);
  E('question_discussion', 1280, 540, 'question_discussion', ['post_id PK', 'question_id FK', 'author_id FK']);
  E('teacher_note', 1280, 680, 'teacher_note', ['note_id PK', 'author_id, topic_id FK', 'title, attachment_id']);

  rel('b-user-attempt', pt(910, 220), pt(910, 300));
  rel('b-attempt-point', pt(910, 400), pt(910, 440));
  rel('b-user-coach', pt(800, 170), pt(798, 630), [pt(790, 170), pt(790, 630)]);
  rel('b-coach-msg', pt(910, 680), pt(910, 720));
  rel('b-q-attempt', pt(1040, 350), pt(1020, 350));
  rel('b-q-solution', pt(1150, 300), pt(1278, 170));
  rel('b-q-discussion', pt(1150, 400), pt(1278, 590));
  rel('b-sol-comment', pt(1390, 220), pt(1390, 260));
  rel('b-sol-like', pt(1500, 170), pt(1500, 450), [pt(1510, 170), pt(1510, 450)]);
  rel('b-attach-note', pt(1260, 770), pt(1278, 730), [], true);

  fig({ doc: 'SDS', no: 4, section: '§5.1.1', slug: 'sds-fig-04-entity-relationship-model-readable', scale: 3,
    title: 'Figure 4 — Entity–relationship model (readable variant)', current: true, note: 'Used in SDS §5.1.1.',
    width: 1520, height: 880, nodes, edges });
}

/* ===================== SDS Figure 5 — component dependencies ===================== */
{
  const nodes = [], edges = [];
  const pkg = (id, x, y, w, h, name) => {
    nodes.push(rect(id, x, y, w, h, { r: 3, fill: 'none', stroke: C.hairStrong, sw: 1.2, z: 1 }));
    nodes.push(text(`${id}-t`, x + 12, y + 20, w - 24, 22, [line(name, { size: 21, bold: true, color: C.muted })], { align: 'left', z: 2 }));
  };
  const group = (id, x, y, w, h, title, rows) => {
    nodes.push(rect(id, x, y, w, h, { r: 2, fill: C.white, stroke: C.ink, sw: 1.1, z: 4 }));
    nodes.push(text(`${id}-t`, x + 12, y + 18, w - 24, 20, [line(title, { size: 18, bold: true })], { align: 'left', z: 5 }));
    rows.forEach((r, i) => nodes.push(text(`${id}-r${i}`, x + 12, y + 42 + i * 20, w - 24, 18,
      [line(r, { size: 16, color: C.body })], { align: 'left', z: 5 })));
  };
  pkg('client', 40, 80, 320, 170, 'Client');
  ['WebApp · MobileApp', 'RegisterForm · SolvePanel', 'ResultPanel · EditorPanel', 'CommunityFeed'].forEach((t, i) =>
    nodes.push(text(`cl-${i}`, 56, 122 + i * 24, 290, 20, [line(t, { size: 17, color: C.body })], { align: 'left', z: 5 })));
  pkg('edge', 40, 270, 320, 110, 'Edge');
  nodes.push(text('ed-0', 56, 316, 290, 20, [line('APIGateway · JWTGuard', { size: 17, color: C.body })], { align: 'left', z: 5 }));

  pkg('main', 400, 80, 740, 760, 'Main backend');
  group('g-accounts', 430, 140, 330, 160, 'Accounts & content',
    ['AuthService · ProfileService', 'UserAdminService', 'CatalogueService · QuestionService', 'SearchService']);
  group('g-learning', 790, 140, 320, 160, 'Learning',
    ['AttemptService · MarkingClient', 'CompilerService · Judge0Client', 'ProgressService']);
  group('g-community', 430, 330, 330, 150, 'Community',
    ['SolutionService · CommentService', 'DiscussionService · ReportService', 'ModerationService']);
  group('g-teacher', 790, 330, 320, 120, 'Teacher & notes',
    ['TeacherNoteService · FileService', 'NotificationService']);
  group('g-admin', 430, 510, 330, 170, 'Admin & review',
    ['ContentAdminService · PipelineService', 'ReviewerService · AuditService', 'EmailService']);
  group('g-coach', 790, 490, 320, 80, 'Coach client', ['CoachClient']);
  nodes.push(text('comp-note', 430, 720, 700, 40,
    [line('Compositions: AttemptService owns MarkingClient; PipelineService owns RedisQueue;', { size: 15, color: C.muted }),
     line('ReviewerService owns AuditService; CoachEngine owns RetrievalService.', { size: 15, color: C.muted })], { align: 'left', z: 5 }));

  pkg('ai', 1180, 80, 380, 520, 'AI backend');
  ['MarkingEngine', 'NumericChecker', 'PipelineWorker', 'AIQuestionChecker', 'EmbeddingService', 'CoachEngine', 'RetrievalService'].forEach((t, i) =>
    nodes.push(text(`ai-${i}`, 1198, 126 + i * 42, 340, 22, [line(t, { size: 18, color: C.body })], { align: 'left', z: 5 })));

  pkg('data', 400, 880, 740, 90, 'Data');
  nodes.push(text('data-l', 418, 930, 700, 22, [line('PostgreSQL · RedisQueue · QdrantIndex · MinIOStore', { size: 19 })], { align: 'left', z: 5 }));
  pkg('ext', 1180, 880, 380, 90, 'External services');
  nodes.push(text('ext-l', 1198, 930, 340, 22, [line('Judge0 · LLM service · SMTP', { size: 19 })], { align: 'left', z: 5 }));

  const A = (id, a, b, label, lx, ly, pts = [], dash = false) => {
    edges.push(edge(id, a, b, { endArrow: 'open', width: 1.3, z: 2, points: pts, dash, stroke: dash ? C.muted : C.ink }));
    if (label) nodes.push(text(`${id}-l`, lx, ly, 220, 20, [line(label, { size: 16, color: C.ink })], { align: 'left', bg: true, z: 6 }));
  };
  A('c-m', pt(362, 160), pt(398, 160), 'HTTPS', 365, 136);
  A('e-m', pt(362, 320), pt(398, 320), 'JWT, roles', 365, 296);
  A('m-a', pt(1142, 300), pt(1178, 300), 'marking, pipeline, coach', 980, 276);
  A('m-d', pt(770, 842), pt(770, 878), 'SQL, objects', 782, 858);
  A('a-d', pt(1370, 602), pt(1000, 878), 'vectors, history', 1000, 700, [pt(1370, 700), pt(1000, 700)]);
  A('a-x', pt(1560, 500), pt(1540, 878), 'prompts', 1490, 720, [pt(1560, 720), pt(1540, 720)]);
  A('m-x', pt(1142, 600), pt(1450, 878), 'execution, mail', 1160, 600, [pt(1160, 600), pt(1160, 720), pt(1450, 720)]);

  fig({ doc: 'SDS', no: 5, section: '§5.2', slug: 'sds-fig-05-component-dependencies', scale: 3,
    title: 'Figure 5 — Component dependencies', width: 1600, height: 1000, nodes, edges });
}

/* ===================== SDS Figure 6 — DFD context ===================== */
{
  const nodes = [], edges = [];
  nodes.push(ellipse('p0', 750, 500, 240, 120, {
    fill: C.white, stroke: C.ink, sw: 1.8,
    label: [line('0', { size: 22, bold: true }), line('Excelerate', { size: 26, bold: true })], z: 5,
  }));
  const actorBox = (id, x, y, w, h, name) => nodes.push(rect(id, x, y, w, h, {
    fill: C.panelStrong, stroke: C.ink, sw: 1.3, label: [line(name, { size: 22, bold: true })], z: 4,
  }));
  actorBox('student', 60, 430, 200, 100, 'Student');
  actorBox('reviewer', 590, 60, 260, 90, 'Reviewer');
  actorBox('teacher', 1240, 380, 200, 140, 'Teacher');
  actorBox('admin', 1180, 790, 220, 100, 'Admin');
  const svc = (id, x, w, name) => nodes.push(rect(id, x, 830, w, 64, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 1.1, dash: true,
    label: [line(name, { size: 20, bold: true, color: C.body })], z: 4 }));
  svc('judge', 500, 200, 'Judge0'); svc('llm', 740, 260, 'Language-model service'); svc('mail', 1040, 200, 'Email service');

  const A = (id, a, b, label, lx, ly, pts = [], dash = false, align = 'left') => {
    edges.push(edge(id, a, b, { endArrow: 'block', width: 1.3, z: 2, points: pts, dash, stroke: dash ? C.muted : C.ink }));
    if (label) nodes.push(text(`${id}-l`, lx, ly, 240, 20, [line(label, { size: 18, color: C.ink })], { align, bg: true, z: 6 }));
  };
  A('s-in', pt(262, 470), pt(508, 470), 'credentials, answer, posts', 270, 446);
  A('s-out', pt(508, 550), pt(262, 550), 'questions, results, progress', 270, 566);
  A('r-in', pt(660, 152), pt(660, 378), 'decisions, comments', 648, 260, [], false, 'right');
  A('r-out', pt(800, 378), pt(800, 152), 'queue, question detail', 812, 260);
  A('t-in', pt(1238, 430), pt(992, 430), 'notes, verified solutions', 1000, 406);
  A('t-out', pt(992, 540), pt(1238, 540), 'notes, labels', 1000, 556);
  A('a-in', pt(1230, 788), pt(920, 622), 'runs, imports, user actions', 950, 716, [pt(1230, 700), pt(920, 700)]);
  A('a-out', pt(860, 622), pt(1280, 788), 'run status, audit, reports', 880, 646, [pt(860, 660), pt(1280, 660), pt(1280, 788)]);
  A('j', pt(600, 828), pt(650, 622), 'program / output', 606, 760, [], true);
  A('l', pt(870, 828), pt(780, 622), 'prompt / reply', 880, 760, [], true);
  A('m', pt(1140, 828), pt(920, 622), 'reset email', 1060, 802, [], true);
  fig({ doc: 'SDS', no: 6, section: '§5.3.1', slug: 'sds-fig-06-dfd-context', scale: 3,
    title: 'Figure 6 — DFD level 0 (context)', width: 1500, height: 950, nodes, edges });
}

/* ===================== SDS Figure 7 — DFD level 1 ===================== */
{
  const nodes = [], edges = [];
  const panelTitle = (id, y, t) => nodes.push(text(id, 580, y, 1080, 24, [line(t, { size: 22, bold: true, color: C.body })], { z: 5 }));
  const proc = (id, cx, cy, name) => nodes.push(ellipse(id, cx, cy, 95, 48, {
    label: [line(id.toUpperCase(), { size: 13, color: C.muted }), line(name, { size: 17 })], z: 5,
  }));
  const store = (id, cx, cy, name) => nodes.push(rect(id, cx - 85, cy, 170, 56, { fill: C.panel, stroke: C.hairStrong, sw: 1,
    label: [line(id.toUpperCase(), { size: 12, bold: true, color: C.muted }), line(name, { size: 16 })], z: 5 }));
  const actor = (id, x, y, name) => nodes.push(rect(id, x, y, 150, 50, { fill: C.panelStrong, stroke: C.ink, sw: 1.1,
    label: [line(name, { size: 17, bold: true })], z: 4 }));
  const L = (id, a, b, label, lx, ly, pts = []) => {
    edges.push(edge(id, a, b, { endArrow: 'block', width: 1.1, z: 2, points: pts }));
    nodes.push(text(`${id}-l`, lx, ly, 160, 14, [line(label, { size: 13, color: C.body })], { align: 'left', bg: true, z: 6 }));
  };

  // Panel A
  panelTitle('pa-t', 50, 'A · Accounts, catalogue, notes and administration');
  actor('pa-s', 40, 90, 'Student'); actor('pa-te', 210, 90, 'Teacher'); actor('pa-a', 380, 90, 'Admin');
  proc('p1', 130, 210, 'Accounts and access'); proc('p2', 390, 210, 'Catalogue and questions');
  proc('p6', 650, 210, 'Teacher notes'); proc('p10', 910, 210, 'Admin and moderation');
  store('d1', 130, 380, 'users'); store('d2', 390, 380, 'subjects / topics'); store('d6', 650, 380, 'notes / files'); store('d9', 910, 380, 'reports / notifications');
  L('a1', pt(115, 142), pt(125, 160), 'credentials', 120, 140);
  L('a2', pt(270, 142), pt(370, 160), 'filters', 270, 140, [pt(270, 150)]);
  L('a3', pt(330, 142), pt(630, 160), 'note', 480, 140, [pt(330, 150), pt(630, 150)]);
  L('a4', pt(440, 142), pt(880, 160), 'actions', 650, 160, [pt(440, 150), pt(880, 150)]);
  L('a5', pt(130, 260), pt(130, 378), 'read/write', 138, 310);
  L('a6', pt(390, 260), pt(390, 378), 'read', 398, 310);
  L('a7', pt(650, 260), pt(650, 378), 'publish', 658, 310);
  L('a8', pt(910, 260), pt(910, 378), 'moderate', 918, 310);

  // Panel B
  nodes.push(edge('div-b', pt(40, 470), pt(1120, 470), { stroke: C.hair, width: 1, endArrow: null, z: 1 }));
  panelTitle('pb-t', 490, 'B · Attempts, pseudocode and community');
  actor('pb-s', 40, 520, 'Student');
  proc('p3', 230, 650, 'Attempt and mark'); proc('p4', 560, 650, 'Run pseudocode'); proc('p5', 890, 650, 'Community');
  store('d4', 230, 830, 'attempts'); store('d3', 560, 830, 'questions'); store('d5', 890, 830, 'community');
  nodes.push(rect('judge', 300, 930, 150, 50, { fill: C.panel, stroke: C.hairStrong, dash: true, label: [line('Judge0', { size: 16 })], z: 4 }));
  nodes.push(rect('llm-b', 620, 930, 210, 50, { fill: C.panel, stroke: C.hairStrong, dash: true, label: [line('Language model', { size: 16 })], z: 4 }));
  L('b1', pt(170, 572), pt(215, 602), 'answer', 180, 570);
  L('b2', pt(260, 572), pt(540, 602), 'program', 350, 570, [pt(260, 586)]);
  L('b3', pt(330, 572), pt(860, 602), 'posts', 580, 570, [pt(330, 586), pt(860, 586)]);
  L('b4', pt(230, 700), pt(230, 828), 'attempt', 238, 750);
  L('b5', pt(560, 700), pt(560, 828), 'read', 568, 750);
  L('b6', pt(890, 700), pt(890, 828), 'posts', 898, 750);
  L('b7', pt(300, 700), pt(350, 928), 'run', 310, 810, [pt(300, 900), pt(350, 900)]);
  L('b8', pt(520, 700), pt(690, 928), 'prompt', 600, 800, [pt(520, 790), pt(690, 790)]);

  // Panel C
  nodes.push(edge('div-c', pt(40, 1010), pt(1120, 1010), { stroke: C.hair, width: 1, endArrow: null, z: 1 }));
  panelTitle('pc-t', 1030, 'C · Progress, pipeline and review');
  actor('pc-s', 40, 1070, 'Student'); actor('pc-a', 210, 1070, 'Admin'); actor('pc-r', 380, 1070, 'Reviewer');
  proc('p7', 230, 1200, 'Progress and coach'); proc('p8', 560, 1200, 'Content pipeline'); proc('p9', 890, 1200, 'Review questions');
  store('d4b', 230, 1380, 'attempts'); store('d8', 560, 1380, 'pipeline / reviews'); store('d10', 890, 1380, 'source documents');
  nodes.push(rect('llm-c', 650, 1480, 210, 50, { fill: C.panel, stroke: C.hairStrong, dash: true, label: [line('Language model', { size: 16 })], z: 4 }));
  L('c1', pt(150, 1122), pt(210, 1152), 'progress', 160, 1120);
  L('c2', pt(300, 1122), pt(540, 1152), 'run request', 340, 1120);
  L('c3', pt(470, 1122), pt(860, 1152), 'decision', 620, 1120, [pt(470, 1136), pt(860, 1136)]);
  L('c4', pt(230, 1248), pt(230, 1378), 'read', 238, 1290);
  L('c5', pt(560, 1248), pt(560, 1378), 'status', 568, 1290);
  L('c6', pt(890, 1248), pt(890, 1378), 'decision', 898, 1290);
  L('c7', pt(560, 1248), pt(700, 1478), 'check', 610, 1300, [pt(560, 1460), pt(700, 1460)]);

  fig({ doc: 'SDS', no: 7, section: '§5.3.1', slug: 'sds-fig-07-dfd-level-1', scale: 3,
    title: 'Figure 7 — DFD level 1', width: 1150, height: 1560, nodes, edges });
}

/* ---------- sequence helper ---------- */
function sequenceFig({ doc, no, slug, title, section, width, height, parts, messages, alts = [], notes = [], boxW = 210, partSize = 10.5, msgSize = 9.5, yTop = 90, boxH = 54, startY = 180, step = 46, altSize = 9.5, lifePad = 120, scale, current, note }) {
  const nodes = [], edges = [];
  const lifeEnd = height - lifePad;
  parts.forEach((p) => {
    nodes.push(rect(`${p.id}-box`, p.x - boxW / 2, yTop, boxW, boxH, {
      r: 2, fill: p.fill ?? C.white, stroke: C.ink, sw: 1.1,
      label: [line(p.name, { size: partSize, bold: true, color: C.body })], z: 5,
    }));
    edges.push(edge(`${p.id}-life`, pt(p.x, yTop + boxH), pt(p.x, lifeEnd), {
      dash: true, stroke: C.hairStrong, width: 0.9, endArrow: null, z: 1,
    }));
  });
  messages.forEach((m, i) => {
    const y = m.y ?? startY + i * step;
    const a = parts[m.from], b = parts[m.to];
    edges.push(edge(`msg-${i}`, pt(a.x, y), pt(b.x, y), {
      endArrow: m.dash ? 'open' : 'block', width: 1.05, z: 3,
      stroke: m.dash ? C.muted : C.ink, dash: m.dash ?? false,
    }));
    nodes.push(text(`msg-${i}-l`, (a.x + b.x) / 2, y - 10, Math.max(150, Math.abs(b.x - a.x) - 20), 14,
      [line(m.text, { size: msgSize, color: C.body })], { bg: true, z: 4 }));
  });
  alts.forEach((alt, i) => {
    nodes.push(rect(`alt-${i}`, 40, alt.y1, width - 80, alt.y2 - alt.y1, {
      r: 2, fill: 'none', stroke: C.hairStrong, sw: 1, dash: true, z: 2,
    }));
    nodes.push(text(`alt-${i}-l`, 58, alt.y1 + 14, width - 120, 14,
      [line(alt.label, { size: altSize, italic: true, color: C.muted })], { align: 'left', bg: true, z: 6 }));
  });
  notes.forEach((n, i) => nodes.push(text(`note-${i}`, n.x, n.y, n.w ?? 220, 14,
    [line(n.text, { size: 9.5, italic: true, color: C.muted })], { align: 'left', z: 6 })));
  fig({ doc, no, slug, title, section, width, height, nodes, edges, scale, current, note });
}

sequenceFig({
  doc: 'SDS', no: 8, section: '§5.3.2', slug: 'sds-fig-08-sequence-submit-and-mark',
  title: 'Figure 8 — Submit an answer and receive a mark (original)', current: false, note: 'Retained on request; superseded by the readable version.', width: 2100, height: 1120,
  parts: [
    { id: 'stu', name: 'Student', x: 125 }, { id: 'cli', name: 'WebApp / MobileApp', x: 345 },
    { id: 'gwy', name: 'APIGateway', x: 580 }, { id: 'att', name: 'AttemptService', x: 820 },
    { id: 'mcl', name: 'MarkingClient', x: 1060 }, { id: 'men', name: 'MarkingEngine', x: 1300 },
    { id: 'num', name: 'NumericChecker', x: 1520 }, { id: 'pg', name: 'PostgreSQL', x: 1730 },
    { id: 'llm', name: 'Language-model service', x: 1960, fill: C.panel },
  ],
  messages: [
    { from: 0, to: 1, text: 'submit answer' },
    { from: 1, to: 2, text: 'POST /questions/{id}/attempts' },
    { from: 2, to: 3, text: 'authorise, forward' },
    { from: 3, to: 7, text: 'create attempt (marking)' },
    { from: 3, to: 4, text: 'mark(attempt)' },
    { from: 4, to: 5, text: 'mark(question, answer)' },
    { from: 5, to: 6, text: 'check numeric mode' },
    { from: 5, to: 8, text: 'judge undecided points' },
    { from: 8, to: 5, text: 'point results', dash: true },
    { from: 5, to: 7, text: 'save points, feedback' },
    { from: 5, to: 4, text: 'awarded, feedback', dash: true },
    { from: 4, to: 2, text: 'result', dash: true },
    { from: 2, to: 1, text: '200 result', dash: true },
  ],
  alts: [{ y1: 440, y2: 650, label: 'alt: model unavailable' }],
});

sequenceFig({
  doc: 'SDS', no: 8, section: '§5.3.2', slug: 'sds-fig-08-sequence-submit-and-mark-readable', scale: 3,
  title: 'Figure 8 — Submit an answer and receive a mark (readable variant)', current: true,
  note: 'Used in SDS §5.3.2.', width: 1800, height: 820,
  boxW: 240, partSize: 20, msgSize: 18, yTop: 80, boxH: 64, startY: 180, step: 52, altSize: 15, lifePad: 50,
  parts: [
    { id: 'stu', name: 'Student', x: 120 },
    { id: 'cli', name: 'Client (web/mobile)', x: 370 },
    { id: 'gwy', name: 'API gateway', x: 620 },
    { id: 'att', name: 'AttemptService', x: 870 },
    { id: 'men', name: 'MarkingEngine', x: 1120 },
    { id: 'pg', name: 'PostgreSQL', x: 1370 },
    { id: 'llm', name: 'Language-model service', x: 1620 },
  ],
  messages: [
    { from: 0, to: 1, text: 'submit answer' },
    { from: 1, to: 2, text: 'POST /attempts' },
    { from: 2, to: 3, text: 'authorise, forward' },
    { from: 3, to: 5, text: 'create attempt' },
    { from: 3, to: 4, text: 'mark: rules + numeric' },
    { from: 4, to: 6, text: 'judge undecided points' },
    { from: 6, to: 4, text: 'point results', dash: true },
    { from: 4, to: 5, text: 'save points, feedback' },
    { from: 4, to: 3, text: 'awarded, feedback', dash: true },
    { from: 3, to: 2, text: 'result', dash: true },
    { from: 2, to: 1, text: '200 result', dash: true },
    { from: 1, to: 0, text: 'show result', dash: true },
  ],
  alts: [{ y1: 405, y2: 555, label: 'alt: model unavailable' }],
});
sequenceFig({
  doc: 'SDS', no: 9, section: '§5.3.2', slug: 'sds-fig-09-sequence-run-pseudocode',
  title: 'Figure 9 — Run pseudocode (original)', current: false, note: 'Retained on request; superseded by the readable version.', width: 1900, height: 1050,
  parts: [
    { id: 'stu', name: 'Student', x: 110 }, { id: 'ed', name: 'EditorPanel', x: 340 },
    { id: 'gwy', name: 'APIGateway', x: 570 }, { id: 'cmp', name: 'CompilerService', x: 800 },
    { id: 'peg', name: 'PEG.js grammar', x: 1030 }, { id: 'jcl', name: 'Judge0Client', x: 1260 },
    { id: 'jud', name: 'Judge0', x: 1500, fill: C.panel }, { id: 'pg', name: 'PostgreSQL', x: 1720 },
  ],
  messages: [
    { from: 0, to: 1, text: 'select Run' },
    { from: 1, to: 2, text: 'POST /compiler/run' },
    { from: 2, to: 3, text: 'authorise, forward' },
    { from: 3, to: 4, text: 'parse source' },
    { from: 4, to: 3, text: 'AST', dash: true },
    { from: 3, to: 5, text: 'execute(program, limits)' },
    { from: 5, to: 6, text: 'submit' },
    { from: 6, to: 5, text: 'status, stdout, stderr', dash: true },
    { from: 5, to: 3, text: 'normalised result', dash: true },
    { from: 3, to: 2, text: 'output or line error', dash: true },
    { from: 2, to: 1, text: 'render output', dash: true },
  ],
  alts: [{ y1: 300, y2: 400, label: 'alt: syntax error: return line and column; Judge0 is not called' },
    { y1: 560, y2: 700, label: 'alt: time, memory or output limit: stop and report the limit' }],
});

sequenceFig({
  doc: 'SDS', no: 9, section: '§5.3.2', slug: 'sds-fig-09-sequence-run-pseudocode-readable', scale: 3,
  title: 'Figure 9 — Run pseudocode (readable variant)', current: true, note: 'Used in SDS §5.3.2.',
  width: 1520, height: 720, boxW: 240, partSize: 20, msgSize: 17, yTop: 80, boxH: 64,
  startY: 170, step: 50, altSize: 14, lifePad: 40,
  parts: [
    { id: 'stu', name: 'Student', x: 120 }, { id: 'cli', name: 'Client (editor)', x: 370 },
    { id: 'gwy', name: 'API gateway', x: 620 }, { id: 'cmp', name: 'CompilerService', x: 880 },
    { id: 'peg', name: 'PEG.js grammar', x: 1130 }, { id: 'jud', name: 'Judge0', x: 1380 },
  ],
  messages: [
    { from: 0, to: 1, text: 'run' },
    { from: 1, to: 2, text: 'POST /compiler/run' },
    { from: 2, to: 3, text: 'authorise, forward' },
    { from: 3, to: 4, text: 'parse source' },
    { from: 4, to: 3, text: 'AST', dash: true },
    { from: 3, to: 5, text: 'execute' },
    { from: 5, to: 3, text: 'status, output', dash: true },
    { from: 3, to: 2, text: 'output / line error', dash: true },
    { from: 2, to: 1, text: 'render', dash: true },
  ],
  alts: [
    { y1: 275, y2: 350, label: 'alt: syntax error' },
    { y1: 445, y2: 545, label: 'alt: resource limit' },
  ],
});

sequenceFig({
  doc: 'SDS', no: 10, section: '§5.3.2', slug: 'sds-fig-10-sequence-like-and-comment',
  title: 'Figure 10 — Like and comment on a solution (original)', current: false, note: 'Retained on request; superseded by the readable version.', width: 2000, height: 1080,
  parts: [
    { id: 'stu', name: 'Student', x: 110 }, { id: 'feed', name: 'CommunityFeed', x: 340 },
    { id: 'gwy', name: 'APIGateway', x: 580 }, { id: 'sol', name: 'SolutionService', x: 820 },
    { id: 'com', name: 'CommentService', x: 1060 }, { id: 'not', name: 'NotificationService', x: 1300 },
    { id: 'pg', name: 'PostgreSQL', x: 1540 }, { id: 'llm', name: 'Solution author', x: 1780 },
  ],
  messages: [
    { from: 0, to: 1, text: 'select Like' },
    { from: 1, to: 2, text: 'POST /solutions/{id}/likes' },
    { from: 2, to: 3, text: 'toggle like' },
    { from: 3, to: 6, text: 'insert or delete like' },
    { from: 3, to: 1, text: 'new count', dash: true },
    { from: 0, to: 1, text: 'write comment' },
    { from: 1, to: 2, text: 'POST /solutions/{id}/comments' },
    { from: 2, to: 4, text: 'create comment' },
    { from: 4, to: 6, text: 'insert comment' },
    { from: 4, to: 5, text: 'notify author' },
    { from: 5, to: 7, text: 'notification', dash: true },
    { from: 4, to: 1, text: 'thread', dash: true },
  ],
  alts: [{ y1: 160, y2: 400, label: 'alt: like toggle: a second like removes the first' },
    { y1: 420, y2: 760, label: 'alt: comment or reply: parentCommentId set for a reply' }],
});

sequenceFig({
  doc: 'SDS', no: 10, section: '§5.3.2', slug: 'sds-fig-10-sequence-like-and-comment-readable', scale: 3,
  title: 'Figure 10 — Like and comment on a solution (readable variant)', current: true, note: 'Used in SDS §5.3.2.',
  width: 1520, height: 760, boxW: 240, partSize: 20, msgSize: 17, yTop: 80, boxH: 64,
  startY: 170, step: 48, altSize: 14, lifePad: 40,
  parts: [
    { id: 'stu', name: 'Student', x: 120 }, { id: 'cli', name: 'Client (feed)', x: 370 },
    { id: 'gwy', name: 'API gateway', x: 620 }, { id: 'com', name: 'CommunityService', x: 880 },
    { id: 'pg', name: 'PostgreSQL', x: 1130 }, { id: 'aut', name: 'Solution author', x: 1380 },
  ],
  messages: [
    { from: 0, to: 1, text: 'like' },
    { from: 1, to: 2, text: 'POST /likes' },
    { from: 2, to: 3, text: 'toggle like' },
    { from: 3, to: 4, text: 'insert or delete like' },
    { from: 3, to: 1, text: 'new count', dash: true },
    { from: 0, to: 1, text: 'comment' },
    { from: 1, to: 2, text: 'POST /comments' },
    { from: 2, to: 3, text: 'create comment' },
    { from: 3, to: 4, text: 'insert comment' },
    { from: 3, to: 5, text: 'notify author' },
    { from: 3, to: 1, text: 'thread', dash: true },
  ],
  alts: [
    { y1: 240, y2: 380, label: 'alt: like toggle' },
    { y1: 430, y2: 690, label: 'alt: comment or reply' },
  ],
});

sequenceFig({
  doc: 'SDS', no: 11, section: '§5.4.3', slug: 'sds-fig-11-sequence-question-pipeline',
  title: 'Figure 11 — Admin runs the question pipeline (original)', current: false, note: 'Retained on request; superseded by the readable version.', width: 2300, height: 1220,
  parts: [
    { id: 'adm', name: 'Admin', x: 130 }, { id: 'web', name: 'WebApp', x: 350 },
    { id: 'gwy', name: 'APIGateway', x: 520 }, { id: 'ps', name: 'PipelineService', x: 740 },
    { id: 'rq', name: 'RedisQueue', x: 950 }, { id: 'pw', name: 'PipelineWorker', x: 1170 },
    { id: 'emb', name: 'EmbeddingService', x: 1380 }, { id: 'qd', name: 'QdrantIndex', x: 1590 },
    { id: 'llm', name: 'Language-model service', x: 1810 }, { id: 'pg', name: 'PostgreSQL', x: 2100 },
  ],
  messages: [
    { from: 0, to: 1, text: 'start run' },
    { from: 1, to: 2, text: 'POST /admin/pipeline-runs' },
    { from: 2, to: 3, text: 'authorise, forward' },
    { from: 3, to: 9, text: 'create run (queued)' },
    { from: 3, to: 4, text: 'enqueue(runId)' },
    { from: 3, to: 1, text: '202 run', dash: true },
    { from: 4, to: 5, text: 'dequeue job', dash: true },
    { from: 5, to: 6, text: 'embed topic + difficulty' },
    { from: 5, to: 7, text: 'search similar past papers' },
    { from: 7, to: 5, text: 'sources with scores', dash: true },
    { from: 5, to: 8, text: 'produce questions + mark schemes' },
    { from: 8, to: 5, text: 'drafts', dash: true },
    { from: 5, to: 9, text: 'save drafts, auto-rejects, AI checks' },
    { from: 0, to: 1, text: 'poll run status' },
    { from: 1, to: 9, text: 'read counts', points: [] },
  ],
  alts: [{ y1: 760, y2: 980, label: 'alt: job fails: retry up to three times, then mark the run failed' }],
  notes: [{ x: 100, y: 1080, text: 'The Admin request ends at the 202; content work happens asynchronously.', w: 700 }],
});

sequenceFig({
  doc: 'SDS', no: 11, section: '§5.4.3', slug: 'sds-fig-11-sequence-question-pipeline-readable', scale: 3,
  title: 'Figure 11 — Admin runs the question pipeline (readable variant)', current: true, note: 'Used in SDS §5.4.3.',
  width: 1840, height: 820, boxW: 240, partSize: 18, msgSize: 16, yTop: 80, boxH: 60,
  startY: 160, step: 46, altSize: 13, lifePad: 40,
  parts: [
    { id: 'adm', name: 'Admin (client/gateway)', x: 110 }, { id: 'ps', name: 'PipelineService', x: 390 },
    { id: 'rq', name: 'RedisQueue', x: 660 }, { id: 'pw', name: 'PipelineWorker', x: 930 },
    { id: 'qd', name: 'Qdrant', x: 1190 }, { id: 'llm', name: 'Language model', x: 1450 },
    { id: 'pg', name: 'PostgreSQL', x: 1710 },
  ],
  messages: [
    { from: 0, to: 1, text: 'start run' },
    { from: 1, to: 6, text: 'create run (queued)' },
    { from: 1, to: 2, text: 'enqueue(runId)' },
    { from: 1, to: 0, text: '202 run', dash: true },
    { from: 2, to: 3, text: 'dequeue job', dash: true },
    { from: 3, to: 4, text: 'search similar papers' },
    { from: 4, to: 3, text: 'sources with scores', dash: true },
    { from: 3, to: 5, text: 'produce questions + marks' },
    { from: 5, to: 3, text: 'drafts', dash: true },
    { from: 3, to: 6, text: 'save drafts, rejects, AI checks' },
    { from: 0, to: 6, text: 'read run counts', dash: true },
  ],
  alts: [{ y1: 470, y2: 600, label: 'alt: job failure' }],
  notes: [{ x: 110, y: 760, text: 'The Admin request ends at the 202; content work happens asynchronously.', w: 700 }],
});

sequenceFig({
  doc: 'SDS', no: 12, section: '§5.3.2', slug: 'sds-fig-12-sequence-review-decision',
  title: 'Figure 12 — Reviewer decides on a practice question (original)', current: false, note: 'Retained on request; superseded by the readable version.', width: 1900, height: 1050,
  parts: [
    { id: 'rev', name: 'Reviewer', x: 110 }, { id: 'web', name: 'WebApp', x: 340 },
    { id: 'gwy', name: 'APIGateway', x: 570 }, { id: 'rs', name: 'ReviewerService', x: 800 },
    { id: 'qs', name: 'QuestionService', x: 1030 }, { id: 'aud', name: 'AuditService', x: 1260 },
    { id: 'pg', name: 'PostgreSQL', x: 1500 }, { id: 'stu', name: 'Student endpoints', x: 1740 },
  ],
  messages: [
    { from: 0, to: 1, text: 'open queue' },
    { from: 1, to: 2, text: 'GET /review/queue' },
    { from: 2, to: 3, text: 'authorise, forward' },
    { from: 3, to: 6, text: 'AI-checked questions' },
    { from: 3, to: 1, text: 'queue', dash: true },
    { from: 0, to: 1, text: 'choose decision' },
    { from: 1, to: 2, text: 'POST /review/{id}/decision' },
    { from: 2, to: 3, text: 'authorise, forward' },
    { from: 3, to: 4, text: 'validate marks + transition' },
    { from: 3, to: 5, text: 'audit(actor, decision, comment)' },
    { from: 4, to: 6, text: 'save status' },
    { from: 4, to: 7, text: 'publish visibility', dash: true },
    { from: 3, to: 1, text: 'updated question', dash: true },
  ],
  alts: [{ y1: 400, y2: 560, label: 'alt: mark-scheme total ≠ marks: block approval' },
    { y1: 580, y2: 700, label: 'alt: reject without a comment: block the decision' }],
});

sequenceFig({
  doc: 'SDS', no: 12, section: '§5.3.2', slug: 'sds-fig-12-sequence-review-decision-readable', scale: 3,
  title: 'Figure 12 — Reviewer decides on a practice question (readable variant)', current: true, note: 'Used in SDS §5.3.2.',
  width: 1600, height: 760, boxW: 240, partSize: 20, msgSize: 17, yTop: 80, boxH: 64,
  startY: 170, step: 48, altSize: 14, lifePad: 40,
  parts: [
    { id: 'rev', name: 'Reviewer (client)', x: 120 }, { id: 'rs', name: 'ReviewerService', x: 380 },
    { id: 'qs', name: 'QuestionService', x: 640 }, { id: 'aud', name: 'AuditService', x: 900 },
    { id: 'pg', name: 'PostgreSQL', x: 1160 }, { id: 'pub', name: 'Student endpoints', x: 1420 },
  ],
  messages: [
    { from: 0, to: 1, text: 'open queue' },
    { from: 1, to: 4, text: 'AI-checked questions' },
    { from: 1, to: 0, text: 'queue', dash: true },
    { from: 0, to: 1, text: 'decision' },
    { from: 1, to: 2, text: 'validate marks' },
    { from: 1, to: 3, text: 'audit decision' },
    { from: 2, to: 4, text: 'save status' },
    { from: 2, to: 5, text: 'publish visibility', dash: true },
    { from: 1, to: 0, text: 'updated question', dash: true },
  ],
  alts: [
    { y1: 330, y2: 430, label: 'alt: mark mismatch' },
    { y1: 450, y2: 560, label: 'alt: reject without comment' },
  ],
});

/* ===================== SDS Figure 13 — question lifecycle ===================== */
{
  const nodes = [], edges = [];
  const S = (id, x, y, name, fill) => nodes.push(rect(id, x, y, 210, 76, { r: 18, fill: fill ?? C.white, stroke: C.ink, sw: 1.2,
    label: [line(name, { size: 12, bold: true })], z: 5 }));
  S('draft', 180, 300, 'Draft'); S('ai', 540, 300, 'AI-checked'); S('pub', 940, 300, 'Published'); S('rej', 760, 100, 'Rejected', C.panel);
  edges.push(edge('e1', nid('draft', 0.5, 1), nid('ai', 0.5, 1), { endArrow: 'open', width: 1.2, z: 2, points: [pt(285, 430), pt(645, 430)] }));
  edges.push(edge('e2', nid('draft', 0.5, 0), nid('rej', 0.5, 1), { endArrow: 'open', width: 1.1, z: 2, points: [pt(285, 240), pt(865, 240), pt(865, 176)] }));
  edges.push(edge('e3', nid('ai', 0.5, 0), nid('rej', 0.2, 1), { endArrow: 'open', width: 1.1, z: 2, points: [pt(645, 240), pt(802, 240), pt(802, 176)] }));
  edges.push(edge('e4', nid('ai', 1, 0.5), nid('pub', 0, 0.5), { endArrow: 'open', width: 1.2, z: 2 }));
  edges.push(edge('e5', nid('ai', 0.5, 1), nid('rej', 0.8, 1), { endArrow: 'open', width: 1.1, z: 2, points: [pt(645, 470), pt(928, 470), pt(928, 176)] }));
  edges.push(edge('e6', nid('ai', 0.3, 0), nid('ai', 0.7, 0), { endArrow: 'open', width: 1.1, z: 2, points: [pt(603, 240), pt(687, 240)] }));
  nodes.push(text('e6-l', 645, 226, 150, 14, [line('edit', { size: 9.5, italic: true, color: C.muted })], { bg: true, z: 6 }));
  nodes.push(text('e1-l', 465, 446, 200, 14, [line('AI check on a complete draft', { size: 9.5, color: C.body })], { bg: true, z: 6 }));
  nodes.push(text('e2-l', 470, 254, 250, 14, [line('auto-reject: no mark scheme or total mismatch', { size: 9.5, color: C.body })], { bg: true, z: 6 }));
  nodes.push(text('e4-l', 845, 322, 110, 14, [line('approve', { size: 9.5, color: C.body })], { bg: true, z: 6 }));
  nodes.push(text('e5-l', 760, 486, 160, 14, [line('reject + comment', { size: 9.5, color: C.body })], { bg: true, z: 6 }));
  fig({ doc: 'SDS', no: 13, section: '§5.3.3', slug: 'sds-fig-13-question-lifecycle',
    title: 'Figure 13 — Practice question lifecycle', width: 1300, height: 560, nodes, edges });
}

/* ===================== SDS Figure 14 — attempt lifecycle ===================== */
{
  const nodes = [], edges = [];
  const S = (id, x, y, name, fill) => nodes.push(rect(id, x, y, 190, 72, { r: 18, fill: fill ?? C.white, stroke: C.ink, sw: 1.2,
    label: [line(name, { size: 12, bold: true })], z: 5 }));
  S('created', 140, 220, 'Created'); S('marking', 440, 220, 'Marking'); S('marked', 760, 220, 'Marked'); S('failed', 440, 440, 'Failed', C.panel);
  edges.push(edge('a1', nid('created', 1, 0.5), nid('marking', 0, 0.5), { endArrow: 'open', width: 1.2, z: 2 }));
  edges.push(edge('a2', nid('marking', 1, 0.5), nid('marked', 0, 0.5), { endArrow: 'open', width: 1.2, z: 2 }));
  edges.push(edge('a3', nid('marking', 0.5, 1), nid('failed', 0.5, 0), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('a4', nid('failed', 1, 0.5), nid('marking', 0.5, 1), { endArrow: 'open', width: 1.1, z: 2, points: [pt(715, 476), pt(715, 330), pt(535, 330)] }));
  edges.push(edge('a5', nid('marked', 0.5, 1), nid('created', 0.5, 1), { endArrow: 'open', width: 1.1, z: 2, points: [pt(855, 500), pt(235, 500)] }));
  nodes.push(text('a1-l', 385, 206, 120, 14, [line('submit', { size: 9.5, color: C.body })], { bg: true, z: 6 }));
  nodes.push(text('a2-l', 695, 206, 120, 14, [line('points saved', { size: 9.5, color: C.body })], { bg: true, z: 6 }));
  nodes.push(text('a3-l', 553, 366, 120, 14, [line('timeout / error', { size: 9.5, color: C.body })], { align: 'left', bg: true, z: 6 }));
  nodes.push(text('a4-l', 610, 470, 170, 14, [line('retry (same attempt)', { size: 9.5, color: C.body })], { bg: true, z: 6 }));
  nodes.push(text('a5-l', 545, 514, 190, 14, [line('Retry creates a new attempt', { size: 9.5, color: C.body })], { bg: true, z: 6 }));
  fig({ doc: 'SDS', no: 14, section: '§5.3.3', slug: 'sds-fig-14-attempt-lifecycle',
    title: 'Figure 14 — Attempt lifecycle', width: 1100, height: 620, nodes, edges });
}

/* ---------- activity helpers ---------- */
function activity({ doc, no, slug, title, section, width, height, nodes, edges }) {
  fig({ doc, no, slug, title, section, width, height, nodes, edges });
}
const actStart = (id, x, y) => ellipse(id, x, y, 16, 16, { fill: C.ink, stroke: C.ink, z: 5 });
const actEnd = (id, x, y) => [
  ellipse(`${id}-o`, x, y, 18, 18, { fill: C.white, stroke: C.ink, sw: 1.4, z: 5 }),
  ellipse(`${id}-i`, x, y, 10, 10, { fill: C.ink, stroke: C.ink, z: 6 }),
];

/* ===================== SDS Figure 15 — activity: solve ===================== */
{
  const nodes = [], edges = [];
  nodes.push(actStart('start', 600, 80));
  const A = (id, y, text) => nodes.push(rect(id, 450, y - 30, 300, 60, { r: 4, fill: C.white, stroke: C.ink, sw: 1.1,
    label: [line(text, { size: 11 })], z: 5 }));
  const D = (id, y, text) => nodes.push(diamond(id, 600, y, 200, 96, { label: [line(text, { size: 10 })], z: 5 }));
  A('a1', 180, 'Open the question hub'); A('a2', 290, 'Choose answer mode');
  A('a3', 400, 'Write answer');
  nodes.push(rect('a4', 760, 490, 280, 60, { r: 4, fill: C.white, stroke: C.ink, sw: 1.1, label: [line('Run pseudocode (optional)', { size: 11 })], z: 5 }));
  A('a5', 800, 'Submit answer'); A('a6', 910, 'Mark point by point');
  A('a7', 1020, 'Show result and feedback'); A('a8', 1260, 'Share my solution');
  D('d1', 610, 'Run code?'); D('d2', 710, 'Valid answer?'); D('d3', 1140, 'Next action?');
  nodes.push(...actEnd('end', 600, 1370));
  const V = (id, y1, y2, label, lx, ly) => { edges.push(edge(id, pt(600, y1), pt(600, y2), { endArrow: 'open', width: 1.1, z: 2 }));
    if (label) nodes.push(text(`${id}-l`, lx, ly, 60, 14, [line(label, { size: 9, color: C.muted })], { align: 'left', z: 6 })); };
  V('c1', 96, 150); V('c2', 210, 260); V('c3', 320, 370); V('c4', 430, 558);
  edges.push(edge('c5', pt(700, 610), pt(758, 520), { endArrow: 'open', width: 1.1, z: 2, points: [pt(730, 610), pt(730, 520)] }));
  nodes.push(text('c5-l', 640, 596, 40, 14, [line('yes', { size: 9, color: C.muted })], { z: 6 }));
  edges.push(edge('c6', nid('a4', 0.5, 1), nid('d2', 1, 0.5), { endArrow: 'open', width: 1.1, z: 2, points: [pt(900, 710)] }));
edges.push(edge('c6b', pt(600, 658), pt(600, 662), { endArrow: 'open', width: 1.1, z: 2 }));
  nodes.push(text('c6-l', 612, 650, 40, 14, [line('no', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  edges.push(edge('c7', nid('d2', 0.5, 1), pt(600, 770), { endArrow: 'open', width: 1.1, z: 2 }));
  nodes.push(text('c7-l', 612, 742, 40, 14, [line('yes', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  edges.push(edge('c8', nid('d2', 0, 0.5), pt(450, 420), { endArrow: 'open', width: 1.1, z: 2, points: [pt(330, 710), pt(330, 420)] }));
  nodes.push(text('c8-l', 338, 700, 40, 14, [line('no', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  V('c9', 830, 880); V('c10', 940, 990); V('c11', 1050, 1092);
  edges.push(edge('c12', nid('d3', 0, 0.5), pt(450, 440), { endArrow: 'open', width: 1.1, z: 2, points: [pt(300, 1140), pt(300, 440)] }));
  nodes.push(text('c12-l', 308, 1126, 60, 14, [line('retry', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  edges.push(edge('c13', nid('d3', 1, 0.5), pt(750, 180), { endArrow: 'open', width: 1.1, z: 2, points: [pt(870, 1140), pt(870, 180)] }));
  nodes.push(text('c13-l', 878, 1100, 60, 14, [line('next', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  V('c14', 1188, 1230); V('c15', 1290, 1352);
  nodes.push(text('c15-l', 612, 1212, 60, 14, [line('share', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  activity({ doc: 'SDS', no: 15, section: '§5.3.4', slug: 'sds-fig-15-activity-solve-question',
    title: 'Figure 15 — Activity: solve a question', width: 1200, height: 1460, nodes, edges });
}

/* ===================== SDS Figure 16 — activity: pipeline ===================== */
{
  const nodes = [], edges = [];
  nodes.push(actStart('start', 560, 70));
  const A = (id, y, text) => nodes.push(rect(id, 410, y - 28, 300, 56, { r: 4, fill: C.white, stroke: C.ink, sw: 1.1, label: [line(text, { size: 10.5 })], z: 5 }));
  const D = (id, y, text) => nodes.push(diamond(id, 560, y, 200, 90, { label: [line(text, { size: 9.5 })], z: 5 }));
  A('a1', 170, 'Admin enters subject, topic, difficulty, count');
  D('d1', 280, 'Request valid?');
  A('a2', 400, 'Create queued run'); A('a3', 510, 'Enqueue Redis job');
  A('a4', 630, 'Worker retrieves similar papers'); A('a5', 740, 'Produce practice question + marks');
  D('d2', 860, 'Complete?');
  A('a6', 1010, 'AI check: topic, difficulty, consistency, similarity');
  A('a7', 1130, 'Status AI-checked');
  A('a8', 1240, 'Queue for review');
  nodes.push(rect('rej', 780, 830, 220, 60, { r: 4, fill: C.panel, stroke: C.hairStrong, sw: 1.1,
    label: [line('Auto-reject with reason', { size: 10 })], z: 5 }));
  nodes.push(...actEnd('end', 560, 1360));
  edges.push(edge('p1', pt(560, 86), pt(560, 140), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p2', pt(560, 198), pt(560, 232), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p3', nid('d1', 0.5, 1), pt(560, 370), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p4', nid('d1', 0, 0.5), pt(330, 280), { endArrow: 'open', width: 1.1, z: 2, points: [pt(330, 280), pt(330, 170), pt(410, 170)] }));
  edges.push(edge('p5', pt(560, 428), pt(560, 480), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p6', pt(560, 538), pt(560, 600), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p7', pt(560, 658), pt(560, 710), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p8', pt(560, 768), pt(560, 812), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p9', nid('d2', 1, 0.5), pt(780, 860), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p10', nid('d2', 0.5, 1), pt(560, 980), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p11', pt(560, 1038), pt(560, 1100), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p12', pt(560, 1158), pt(560, 1210), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('p13', pt(560, 1268), pt(560, 1342), { endArrow: 'open', width: 1.1, z: 2 }));
  nodes.push(text('l1', 570, 320, 60, 14, [line('yes', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  nodes.push(text('l2', 340, 260, 60, 14, [line('no', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  nodes.push(text('l3', 570, 890, 60, 14, [line('yes', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  nodes.push(text('l4', 790, 890, 60, 14, [line('no', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  activity({ doc: 'SDS', no: 16, section: '§5.4.3', slug: 'sds-fig-16-activity-pipeline-run',
    title: 'Figure 16 — Activity: run the pipeline', width: 1200, height: 1440, nodes, edges });
}

/* ===================== SDS Figure 17 — activity: review ===================== */
{
  const nodes = [], edges = [];
  nodes.push(actStart('start', 560, 70));
  const A = (id, x, y, w, text, fill) => nodes.push(rect(id, x, y, w, 58, { r: 4, fill: fill ?? C.white, stroke: C.ink, sw: 1.1, label: [line(text, { size: 10.5 })], z: 5 }));
  A('a1', 410, 130, 300, 'Open review queue');
  A('a2', 410, 220, 300, 'Filter by subject / topic');
  A('a3', 410, 310, 300, 'Open AI-checked question');
  A('a4', 380, 400, 360, 'Compare question, marks, AI reasons, similar paper');
  nodes.push(diamond('d1', 560, 540, 210, 92, { label: [line('Decision?', { size: 9.5 })], z: 5 }));
  A('pub', 200, 660, 240, 'Publish (Published)');
  A('edit', 460, 660, 240, 'Save edits (AI-checked)');
  A('rej', 780, 660, 240, 'Record reject reason');
  A('aud', 440, 790, 240, 'Write audit record');
  nodes.push(...actEnd('end', 560, 920));
  const V = (id, y1, y2) => edges.push(edge(id, pt(560, y1), pt(560, y2), { endArrow: 'open', width: 1.1, z: 2 }));
  V('q1', 86, 128); V('q2', 188, 218); V('q3', 278, 308); V('q4', 368, 398); V('q5', 458, 494);
  edges.push(edge('q6', nid('d1', 0, 0.5), nid('pub', 0.5, 0), { endArrow: 'open', width: 1.1, z: 2, points: [pt(320, 540), pt(320, 658)] }));
  edges.push(edge('q7', nid('d1', 0.5, 1), nid('edit', 0.5, 0), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('q8', nid('d1', 1, 0.5), nid('rej', 0.5, 0), { endArrow: 'open', width: 1.1, z: 2, points: [pt(900, 540), pt(900, 658)] }));
  nodes.push(text('q6-l', 390, 590, 70, 14, [line('approve', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  nodes.push(text('q7-l', 572, 620, 50, 14, [line('edit', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  nodes.push(text('q8-l', 850, 590, 60, 14, [line('reject', { size: 9, color: C.muted })], { align: 'left', z: 6 }));
  edges.push(edge('q9', nid('pub', 0.5, 1), nid('aud', 0, 0.5), { endArrow: 'open', width: 1.1, z: 2, points: [pt(320, 790), pt(440, 790)] }));
  edges.push(edge('q10', nid('edit', 0.5, 1), nid('aud', 0.5, 0), { endArrow: 'open', width: 1.1, z: 2 }));
  edges.push(edge('q11', nid('rej', 0.5, 1), nid('aud', 1, 0.5), { endArrow: 'open', width: 1.1, z: 2, points: [pt(900, 790), pt(680, 790)] }));
  edges.push(edge('q12', nid('aud', 0.5, 1), pt(560, 902), { endArrow: 'open', width: 1.1, z: 2 }));
  nodes.push(text('q13', 60, 950, 900, 16, [line('Reject requires a comment; an edit keeps the question AI-checked for a fresh decision.', { size: 9.5, italic: true, color: C.muted })], { align: 'left', z: 6 }));
  activity({ doc: 'SDS', no: 17, section: '§5.3.4', slug: 'sds-fig-17-activity-review-question',
    title: 'Figure 17 — Activity: review a practice question', width: 1200, height: 1000, nodes, edges });
}

/* ===================== SDS Figure 18 — navigation flow ===================== */
{
  const nodes = [], edges = [];
  const lanes = [['Student', 80, 640], ['Teacher', 760, 480], ['Reviewer', 1280, 480], ['Admin', 1800, 640]];
  lanes.forEach(([name, x, w]) => {
    nodes.push(rect(`lane-${name}`, x, 60, w, 1180, { r: 3, fill: 'none', stroke: C.hairStrong, sw: 1.1, z: 1 }));
    nodes.push(text(`lane-${name}-t`, x + 16, 84, 200, 20, [line(name, { size: 12, bold: true, color: C.muted })], { align: 'left', z: 3 }));
  });
  const box = (id, x, y, label) => { nodes.push(rect(id, x, y, 180, 44, { r: 3, fill: C.white, stroke: C.ink, sw: 1, label: [line(label, { size: 10 })], z: 5 })); return { x, y, w: 180, h: 44 }; };
  const S = {};
  [['signin', 120, 140, 'Sign in'], ['home', 120, 220, 'Home'], ['topics', 120, 300, 'Topics'], ['topic', 120, 380, 'Topic'],
    ['hub', 120, 480, 'Question hub'], ['solve', 120, 580, 'Solve'], ['sol', 340, 580, 'Solutions'],
    ['disc', 120, 680, 'Discussion'], ['stats', 340, 680, 'Stats'], ['result', 340, 780, 'Result'],
    ['code', 120, 880, 'Code workspace'], ['community', 120, 980, 'Community'], ['coach', 120, 1080, 'Coach'],
    ['progress', 120, 1180, 'Progress'], ['notes', 340, 880, 'Notes'], ['notify', 340, 980, 'Notifications'], ['profile', 340, 1080, 'Profile']].forEach(([id, x, y, t]) => { S[id] = box(`s-${id}`, x, y, t); });
  const T = {};
  [['home', 800, 140, 'Home'], ['community', 800, 230, 'Community'], ['notes', 800, 320, 'My notes'], ['editor', 800, 410, 'Note editor'], ['profile', 800, 500, 'Profile']].forEach(([id, x, y, t]) => { T[id] = box(`t-${id}`, x, y, t); });
  const R = {};
  [['queue', 1320, 140, 'Queue'], ['detail', 1320, 230, 'Review detail'], ['community', 1320, 320, 'Community'], ['profile', 1320, 410, 'Profile']].forEach(([id, x, y, t]) => { R[id] = box(`r-${id}`, x, y, t); });
  const A = {};
  [['runs', 1840, 140, 'Runs'], ['run', 1840, 230, 'Run detail'], ['content', 1840, 320, 'Content'], ['question', 1840, 410, 'Question editor'],
    ['users', 1840, 500, 'Users'], ['reports', 1840, 590, 'Reports'], ['notify', 1840, 680, 'Notifications'], ['profile', 1840, 770, 'Profile']].forEach(([id, x, y, t]) => { A[id] = box(`a-${id}`, x, y, t); });
  const E = (id, x1, y1, x2, y2, opts = {}) => edges.push(edge(id, pt(x1, y1), pt(x2, y2), { endArrow: 'open', width: 0.95, z: 2, ...opts }));
  E('s1', 210, 184, 210, 220); E('s2', 210, 264, 210, 300); E('s3', 210, 344, 210, 380); E('s4', 210, 424, 210, 480);
  E('s5', 210, 524, 210, 580); E('s6', 300, 602, 340, 602); E('s7', 120, 502, 90, 502, { points: [pt(90, 502), pt(90, 702), pt(120, 702)] });
  E('s8', 230, 524, 430, 680, { points: [pt(230, 660), pt(430, 660)] });
  E('s9', 120, 510, 80, 510, { points: [pt(80, 510), pt(80, 880), pt(120, 880)] });
  E('s10', 300, 602, 340, 800, { points: [pt(320, 602), pt(320, 800)] });
  E('s11', 120, 242, 60, 242, { points: [pt(60, 242), pt(60, 980), pt(120, 1002)] });
  E('s12', 120, 250, 50, 250, { points: [pt(50, 250), pt(50, 1080), pt(120, 1102)] });
  E('s13', 120, 258, 40, 258, { points: [pt(40, 258), pt(40, 1180), pt(120, 1202)] });
  E('s14', 300, 242, 560, 242, { points: [pt(560, 242), pt(560, 980), pt(520, 1002)] });
  E('s15', 300, 250, 580, 250, { points: [pt(580, 250), pt(580, 1080), pt(520, 1102)] });
  E('s16', 430, 980, 430, 924, { dash: true, stroke: C.muted });
  E('t1', 890, 184, 890, 230); E('t2', 980, 162, 1020, 162, { points: [pt(1020, 162), pt(1020, 342), pt(980, 342)] });
  E('t3', 890, 364, 890, 410); E('t4', 980, 162, 1040, 162, { points: [pt(1040, 162), pt(1040, 522), pt(980, 522)] });
  E('r1', 1410, 184, 1410, 230); E('r2', 1500, 162, 1540, 162, { points: [pt(1540, 162), pt(1540, 342), pt(1500, 342)] });
  E('r3', 1500, 162, 1560, 162, { points: [pt(1560, 162), pt(1560, 432), pt(1500, 432)] });
  E('a1', 1930, 184, 1930, 230); E('a2', 2020, 162, 2060, 162, { points: [pt(2060, 162), pt(2060, 342), pt(2020, 342)] });
  E('a3', 1930, 364, 1930, 410); E('a4', 2020, 162, 2080, 162, { points: [pt(2080, 162), pt(2080, 522), pt(2020, 522)] });
  E('a5', 2020, 162, 2100, 162, { points: [pt(2100, 162), pt(2100, 612), pt(2020, 612)] });
  E('a6', 2020, 162, 2120, 162, { points: [pt(2120, 162), pt(2120, 702), pt(2020, 702)] });
  E('a7', 2020, 162, 2140, 162, { points: [pt(2140, 162), pt(2140, 792), pt(2020, 792)] });
  E('a8', 2020, 702, 2020, 680, { dash: true, stroke: C.muted });
  nodes.push(text('nav-note', 80, 1270, 1600, 16, [line('Dashed edges mark notification deep links. Every route is listed in SDS §5.5.1.', { size: 9.5, italic: true, color: C.muted })], { align: 'left', z: 6 }));
  fig({ doc: 'SDS', no: 18, section: '§5.5.1', slug: 'sds-fig-18-navigation-flow',
    title: 'Figure 18 — Navigation flow', width: 2480, height: 1320, nodes, edges });
}

/* ===================== SDS Figure 19 — wireframes ===================== */
{
  const nodes = [];
  const screens = [
    'Sign in', 'Home', 'Topics', 'Question hub — Solve',
    'Question hub — Solutions', 'Result', 'Code workspace', 'Progress',
    'Community', 'My notes', 'Review queue', 'Review detail',
    'Admin runs', 'Content', 'Users', 'Reports',
  ];
  screens.forEach((name, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 50 + col * 350, y = 80 + row * 540, w = 320, h = 500;
    nodes.push(text(`wf-${i}-l`, x + w / 2, y - 14, w, 16, [line(name, { size: 10.5, bold: true })], { z: 6 }));
    nodes.push(rect(`wf-${i}`, x, y, w, h, { r: 3, fill: C.white, stroke: C.ink, sw: 1.2, z: 4 }));
    nodes.push(rect(`wf-${i}-top`, x, y, w, 34, { fill: C.panelStrong, stroke: C.hairStrong, sw: 1, z: 5 }));
    nodes.push(text(`wf-${i}-brand`, x + 10, y + 17, 150, 14, [line('Excelerate', { size: 8.5, bold: true, color: C.muted })], { align: 'left', z: 6 }));
    nodes.push(text(`wf-${i}-title`, x + 16, y + 58, w - 32, 18, [line(name, { size: 11, bold: true })], { align: 'left', z: 6 }));
    nodes.push(rect(`wf-${i}-b1`, x + 16, y + 82, w - 32, 52, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 0.8, z: 5 }));
    nodes.push(rect(`wf-${i}-b2`, x + 16, y + 144, w - 32, 74, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 0.8, z: 5 }));
    nodes.push(rect(`wf-${i}-b3`, x + 16, y + 228, w - 32, 74, { r: 2, fill: C.panel, stroke: C.hairStrong, sw: 0.8, z: 5 }));
    nodes.push(rect(`wf-${i}-cta`, x + 16, y + 318, w - 32, 36, { r: 2, fill: C.tint, stroke: C.brand, sw: 1, z: 5 }));
    nodes.push(text(`wf-${i}-cta-t`, x + w / 2, y + 336, w - 40, 14, [line('Primary action', { size: 8.5, color: C.brand })], { z: 6 }));
    nodes.push(rect(`wf-${i}-tab`, x, y + h - 48, w, 48, { fill: C.panelStrong, stroke: C.hairStrong, sw: 1, z: 5 }));
    nodes.push(text(`wf-${i}-tab-t`, x + w / 2, y + h - 24, w - 20, 14, [line('Tab bar · 5 items', { size: 8.5, color: C.muted })], { z: 6 }));
  });
  nodes.push(text('wf-note', 50, 2240, 1300, 18, [line('Low-fidelity wireframes: 360 dp mobile frame; the desktop layout adds a side rail and keeps the same content blocks.', { size: 9.5, italic: true, color: C.muted })], { align: 'left', z: 6 }));
  fig({ doc: 'SDS', no: 19, section: '§5.5.1', slug: 'sds-fig-19-screen-wireframes',
    title: 'Figure 19 — Screen wireframes', width: 1480, height: 2290, nodes });
}

/* ===================== build, checklist, embed ===================== */
const results = [];
for (const f of figures) {
  const svg = renderSvg(f);
  const xml = renderDrawio(f);
  const svgPath = path.join(HERE, `${f.slug}.svg`);
  const drawioPath = path.join(HERE, `${f.slug}.drawio`);
  const pngPath = path.join(HERE, `${f.slug}.png`);
  fs.writeFileSync(svgPath, svg);
  fs.writeFileSync(drawioPath, xml);
  const png = renderPng(svgPath, pngPath, f.width, f.height, f.scale || 2);
  results.push({ ...f, drawn: fs.existsSync(pngPath) });
  console.log(`${f.slug}  ${png ? 'png' : 'svg only'}`);
}

const checklist = [
  '# Figure checklist', '',
  `Generated ${new Date().toISOString().slice(0, 10)}. Status comes from the files present in this folder.`, '',
  '| Document | Figure | Meaningful name | File | Status | Note |',
  '| --- | --- | --- | --- | --- | --- |',
  ...results.map((r) => `| ${r.doc} | ${r.no} | ${r.title.replace(/^Figure \d+[a-z]? — /, '')} | [\`${r.slug}\`](${r.slug}.svg) | ${r.drawn ? 'Drawn' : 'SVG only'} | ${r.note || ''} |`),
  '', `**Drawn: ${results.filter((r) => r.drawn).length} of ${results.length}. Current figures: ${results.filter((r) => r.current !== false).length}; retained variants: ${results.filter((r) => r.current === false).length}. Remaining: ${results.filter((r) => !r.drawn).length}.**`,
].join('\n');
fs.writeFileSync(path.join(HERE, 'CHECKLIST.md'), checklist + '\n');
console.log(`\n${results.length} figures; checklist written.`);

