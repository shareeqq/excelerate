#!/usr/bin/env node
/**
 * Builds the SRS figures from a single description.
 *
 * For every figure it writes:
 *   <name>.drawio   editable draw.io source (mxGraph XML)
 *   <name>.svg      report-ready vector, same geometry
 *   <name>.png      2x raster for Word, rendered from the SVG with Chrome
 *
 * Run:  node docs/fyp/diagrams/build-figures.mjs
 *
 * The palette follows the product's warm tokens (src/styles.css) so the
 * figures sit comfortably beside the prototype screenshots.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const C = {
  ink: '#191918',
  body: '#474744',
  muted: '#75756f',
  hair: '#dedcd1',
  hairStrong: '#b9b6a9',
  panel: '#f6f5ee',
  panelStrong: '#ecebe0',
  brand: '#a71d31',
  white: '#ffffff',
};

const FONT = 'Arial, Helvetica, sans-serif';
const LH = 1.24;

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const escXml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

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

/* ------------------------------------------------------------------ */
/* Figure description helpers                                          */
/* ------------------------------------------------------------------ */

function line(text, opts = {}) {
  return { text, size: 13, color: C.ink, bold: false, italic: false, ...opts };
}

function rect(id, x, y, w, h, opts = {}) {
  return {
    kind: 'rect',
    id,
    x,
    y,
    w,
    h,
    r: opts.r ?? 0,
    fill: opts.fill ?? C.white,
    stroke: opts.stroke ?? C.ink,
    sw: opts.sw ?? 1.2,
    dash: opts.dash ?? false,
    label: opts.label ?? null,
    z: opts.z ?? 10,
  };
}

function ellipse(id, cx, cy, rx, ry, opts = {}) {
  return {
    kind: 'ellipse',
    id,
    cx,
    cy,
    rx,
    ry,
    fill: opts.fill ?? C.white,
    stroke: opts.stroke ?? C.ink,
    sw: opts.sw ?? 1.2,
    label: opts.label ?? null,
    z: opts.z ?? 10,
  };
}

function actor(id, cx, cy, label, opts = {}) {
  return {
    kind: 'actor',
    id,
    cx,
    cy,
    label: [line(label, { size: 13, bold: true, ...(opts.labelStyle || {}) })],
    stroke: opts.stroke ?? C.ink,
    z: opts.z ?? 10,
  };
}

function text(id, cx, cy, w, h, lines, opts = {}) {
  return {
    kind: 'text',
    id,
    cx,
    cy,
    w,
    h,
    align: opts.align ?? 'center',
    bg: opts.bg ?? false,
    lines,
    z: opts.z ?? 20,
  };
}

function edge(id, from, to, opts = {}) {
  return {
    kind: 'edge',
    id,
    from,
    to,
    points: opts.points ?? [],
    stroke: opts.stroke ?? C.ink,
    width: opts.width ?? 1.2,
    dash: opts.dash ?? false,
    startArrow: opts.startArrow ?? null,
    endArrow: opts.endArrow === undefined ? 'block' : opts.endArrow,
    opacity: opts.opacity ?? 1,
    z: opts.z ?? 2,
  };
}

const nid = (id, fx = 0.5, fy = 0.5) => ({ id, fx, fy });
const pt = (x, y) => ({ x, y });

/* ------------------------------------------------------------------ */
/* Figure 1 — Context diagram                                          */
/* ------------------------------------------------------------------ */

function contextFigure() {
  const nodes = [];
  const edges = [];

  /* Platform boundary and its eight sub-areas */
  nodes.push(rect('platform', 560, 280, 840, 740, { r: 2, fill: C.white, stroke: C.ink, sw: 1.6, z: 1 }));
  nodes.push(text('platform-title', 900, 316, 600, 30, [line('Excelerate Platform', { size: 20, bold: true, color: C.brand })], { z: 3 }));

  const subRows = [344, 510, 676, 842];
  const subCols = [580, 988];
  const subW = 392;
  const subH = 152;
  const areas = [
    [['Catalogue', 'subjects and topics'], ['Question Hub', 'solve · solutions · discussion · stats']],
    [['Solutions & Discussion', 'ranked solutions and comments'], ['Progress', 'marks by topic and attempts']],
    [['Subject Workspaces', 'code and diagram workspaces'], ['Class & Insight', 'classes, question insight, students']],
    [['Review & Moderation', 'queue and review decisions'], ['Notifications', 'role-specific alerts']],
  ];
  areas.forEach((row, r) => {
    row.forEach(([name, sub], c) => {
      nodes.push(
        rect(`area-${r}-${c}`, subCols[c], subRows[r], subW, subH, {
          r: 2,
          fill: C.panel,
          stroke: C.hairStrong,
          sw: 1,
          label: [
            line(name, { size: 13.5, color: C.body }),
            line(sub, { size: 10.5, color: C.muted }),
          ],
          z: 3,
        }),
      );
    });
  });

  /* External entities */
  nodes.push(
    rect('student', 60, 350, 240, 440, {
      fill: C.panelStrong,
      stroke: C.ink,
      sw: 1.4,
      label: [line('Student', { size: 15, bold: true })],
      z: 4,
    }),
  );
  nodes.push(
    rect('teacher', 1660, 350, 240, 360, {
      fill: C.panelStrong,
      stroke: C.ink,
      sw: 1.4,
      label: [line('Teacher', { size: 15, bold: true })],
      z: 4,
    }),
  );
  nodes.push(
    rect('reviewer', 1100, 45, 400, 80, {
      fill: C.panelStrong,
      stroke: C.ink,
      sw: 1.4,
      label: [line('Reviewer', { size: 15, bold: true })],
      z: 4,
    }),
  );

  /* Student flows, left */
  const studentIn = [
    [380, 'credentials'],
    [418, 'subject / topic selection'],
    [456, 'answer text'],
    [494, 'uploaded working'],
    [532, 'likes and comments'],
    [570, 'coach messages'],
  ];
  studentIn.forEach(([y, label], i) => {
    edges.push(edge(`s-in-${i}`, pt(302, y), pt(556, y), { z: 2 }));
    nodes.push(text(`s-in-label-${i}`, 314, y - 11, 240, 16, [line(label, { size: 11.5, color: C.body })], { align: 'left', z: 5 }));
  });
  const studentOut = [
    [608, 'question bank'],
    [646, 'mark-scheme feedback'],
    [684, 'solutions'],
    [722, 'progress'],
    [760, 'notifications'],
  ];
  studentOut.forEach(([y, label], i) => {
    edges.push(edge(`s-out-${i}`, pt(556, y), pt(302, y), { z: 2 }));
    nodes.push(text(`s-out-label-${i}`, 314, y - 11, 240, 16, [line(label, { size: 11.5, color: C.body })], { align: 'left', z: 5 }));
  });

  /* Teacher flows, right */
  const teacherIn = [
    [400, 'class creation'],
    [438, 'shared notes / questions'],
    [476, 'class selection'],
  ];
  teacherIn.forEach(([y, label], i) => {
    edges.push(edge(`t-in-${i}`, pt(1656, y), pt(1404, y), { z: 2 }));
    nodes.push(text(`t-in-label-${i}`, 1412, y - 11, 240, 16, [line(label, { size: 11.5, color: C.body })], { align: 'left', z: 5 }));
  });
  const teacherOut = [
    [584, 'class progress'],
    [622, 'question insight'],
    [660, 'student detail'],
  ];
  teacherOut.forEach(([y, label], i) => {
    edges.push(edge(`t-out-${i}`, pt(1404, y), pt(1656, y), { z: 2 }));
    nodes.push(text(`t-out-label-${i}`, 1412, y - 11, 240, 16, [line(label, { size: 11.5, color: C.body })], { align: 'left', z: 5 }));
  });

  /* Reviewer flows, top right (two labelled arrows carry the flow groups) */
  edges.push(edge('r-in', pt(1180, 127), pt(1180, 276), { z: 2 }));
  edges.push(edge('r-out', pt(1320, 276), pt(1320, 127), { z: 2 }));
  nodes.push(
    text('r-in-label', 1188, 172, 190, 64, [
      line('queue filters', { size: 10.5, color: C.body }),
      line('review decision', { size: 10.5, color: C.body }),
      line('comment', { size: 10.5, color: C.body }),
    ], { align: 'left', z: 5 }),
  );
  nodes.push(
    text('r-out-label', 1328, 172, 210, 72, [
      line('submitted question', { size: 10.5, color: C.body }),
      line('mark scheme', { size: 10.5, color: C.body }),
      line('automatic-check reasons', { size: 10.5, color: C.body }),
      line('closest past question', { size: 10.5, color: C.body }),
    ], { align: 'left', z: 5 }),
  );

  /* Planned platform services */
  nodes.push(
    rect('planned-group', 540, 1085, 1360, 130, {
      r: 2,
      fill: 'none',
      stroke: C.hairStrong,
      sw: 1.1,
      dash: true,
      z: 1,
    }),
  );
  nodes.push(
    text('planned-label', 556, 1102, 800, 16, [
      line('Planned platform services (FYP-II) — not connected in the prototype', { size: 10.5, italic: true, color: C.muted }),
    ], { align: 'left', z: 5 }),
  );
  const planned = ['Identity Provider', 'Application Database', 'Object Storage', 'OCR / Marking Service', 'Study-Coach Model'];
  planned.forEach((name, i) => {
    const x = 556 + i * 266;
    const label = name.includes('/')
      ? [line('OCR / Marking', { size: 12, color: C.body }), line('Service', { size: 12, color: C.body })]
      : [line(name, { size: 12, color: C.body })];
    nodes.push(rect(`planned-${i}`, x, 1122, 250, 64, {
      r: 2,
      fill: C.white,
      stroke: C.hairStrong,
      sw: 1.1,
      dash: true,
      label,
      z: 3,
    }));
  });

  /* Key */
  nodes.push(rect('legend', 60, 1090, 430, 125, { r: 2, fill: C.white, stroke: C.hair, sw: 1, z: 30 }));
  nodes.push(text('legend-title', 80, 1110, 120, 16, [line('Key', { size: 12, bold: true })], { align: 'left', z: 32 }));
  edges.push(edge('legend-flow', pt(80, 1140), pt(150, 1140), { z: 31 }));
  nodes.push(text('legend-flow-label', 160, 1140, 200, 16, [line('data flow', { size: 11, color: C.body })], { align: 'left', z: 32 }));
  nodes.push(rect('legend-planned', 80, 1165, 60, 22, { r: 2, fill: C.white, stroke: C.hairStrong, sw: 1.1, dash: true, z: 31 }));
  nodes.push(text('legend-planned-label', 150, 1176, 300, 16, [line('planned service (FYP-II)', { size: 11, color: C.body })], { align: 'left', z: 32 }));

  return {
    name: 'srs-figure-01-context-diagram',
    title: 'Figure 1 — Context diagram',
    width: 2000,
    height: 1300,
    nodes,
    edges,
  };
}

/* ------------------------------------------------------------------ */
/* Figure 2 — Use case diagram                                         */
/* ------------------------------------------------------------------ */

function useCaseFigure() {
  const nodes = [];
  const edges = [];

  nodes.push(rect('boundary', 300, 110, 1200, 1040, { r: 2, fill: C.white, stroke: C.ink, sw: 1.6, z: 1 }));
  nodes.push(text('boundary-title', 900, 148, 400, 28, [line('Excelerate', { size: 19, bold: true, color: C.brand })], { z: 6 }));

  const RX = 129;
  const RY = 36;
  const ROW0 = 230;
  const STEP = 105;
  const LEFT_X = 610;
  const RIGHT_X = 950;

  const studentCases = [
    ['UC-STU-01', ['Create account', 'or sign in']],
    ['UC-STU-02', ['Browse catalogue', 'and topics']],
    ['UC-STU-03', ['Solve and submit', 'a question']],
    ['UC-STU-04', ['Upload working', 'and scan-check']],
    ['UC-STU-05', ['Request question help']],
    ['UC-STU-06', ['View result', 'and feedback']],
    ['UC-STU-07', ['Browse, like and', 'comment on solutions']],
    ['UC-STU-08', ['Post a solution']],
    ['UC-STU-09', ['Take part in', 'question discussion']],
    ['UC-STU-10', ['View question', 'statistics']],
    ['UC-STU-11', ['Use the code', 'workspace']],
    ['UC-STU-12', ['Use the diagram', 'workspace']],
    ['UC-STU-13', ['Watch a walkthrough']],
    ['UC-STU-14', ['Use the study coach']],
    ['UC-STU-15', ['Track progress']],
    ['UC-STU-16', ['Manage notifications', 'and profile']],
    ['UC-STU-17', ['Browse the', 'community feed']],
  ];

  const caseLabel = (id, names) => [
    line(id, { size: 10, color: C.muted, bold: false }),
    ...names.map((n) => line(n, { size: 12.5, color: C.ink })),
  ];

  const caseIds = [];
  studentCases.forEach(([id, names], i) => {
    const col = i < 9 ? 0 : 1;
    const row = i < 9 ? i : i - 9;
    const cx = col === 0 ? LEFT_X : RIGHT_X;
    const cy = ROW0 + row * STEP;
    const nodeId = id.toLowerCase();
    caseIds.push(nodeId);
    nodes.push(ellipse(nodeId, cx, cy, RX, RY, { label: caseLabel(id, names), z: 5 }));
  });

  const student = actor('student', 170, 650, 'Student', { z: 5 });
  nodes.push(student);
  caseIds.forEach((id) => {
    edges.push(edge(`assoc-${id}`, nid('student', 1, 0.5), nid(id, 0, 0.5), {
      width: 1,
      opacity: 0.55,
      endArrow: null,
      z: 2,
    }));
  });

  /* Teacher and reviewer use cases */
  const teacherCases = [
    ['tea01', 'UC-TEA-01', ['Monitor classes', 'and students'], 300, 130],
    ['tea02', 'UC-TEA-02', ['Share notes', 'or questions'], 400, 130],
  ];
  teacherCases.forEach(([id, uc, names, cy, rx]) => {
    nodes.push(ellipse(id, 1300, cy, rx, RY, { label: caseLabel(uc, names), z: 5 }));
  });
  nodes.push(ellipse('rev01', 1300, 700, 130, RY, {
    label: caseLabel('UC-REV-01', ['Review a submitted', 'question']),
    z: 5,
  }));

  /* Included helpers (unnumbered) */
  nodes.push(ellipse('help-tea', 1300, 520, 120, 32, {
    fill: C.panel,
    stroke: C.hairStrong,
    sw: 1.1,
    label: [line('Select classes and', { size: 11.5, color: C.muted }), line('filter questions', { size: 11.5, color: C.muted })],
    z: 5,
  }));
  nodes.push(ellipse('help-rev', 1300, 800, 115, 30, {
    fill: C.panel,
    stroke: C.hairStrong,
    sw: 1.1,
    label: [line('Filter the review queue', { size: 11.5, color: C.muted })],
    z: 5,
  }));
  nodes.push(text('help-rev-note', 1300, 850, 240, 14, [
    line('when a filter is chosen', { size: 10, italic: true, color: C.muted }),
  ], { z: 6 }));

  nodes.push(actor('teacher', 1630, 350, 'Teacher', { z: 5 }));
  nodes.push(actor('reviewer', 1840, 700, 'Reviewer', { z: 5 }));

  edges.push(edge('assoc-tea01', nid('teacher', 0, 0.5), nid('tea01', 1, 0.5), { width: 1.1, endArrow: null, z: 2 }));
  edges.push(edge('assoc-tea02', nid('teacher', 0, 0.5), nid('tea02', 1, 0.5), { width: 1.1, endArrow: null, z: 2 }));
  edges.push(edge('assoc-rev01', nid('reviewer', 0, 0.5), nid('rev01', 1, 0.5), { width: 1.1, endArrow: null, z: 2 }));

  /* Read-only associations with the community feed */
  edges.push(edge('assoc-ro-teacher', pt(1608, 366), nid('uc-stu-17', 0.306, 1), {
    width: 1,
    endArrow: null,
    opacity: 0.55,
    points: [pt(1470, 366), pt(1470, 1040), pt(936, 1040)],
    z: 2,
  }));
  edges.push(edge('assoc-ro-reviewer', pt(1818, 716), nid('uc-stu-17', 0.733, 1), {
    width: 1,
    endArrow: null,
    opacity: 0.55,
    points: [pt(1770, 716), pt(1770, 1080), pt(1010, 1080)],
    z: 2,
  }));
  nodes.push(text('ro-label-teacher', 1200, 1028, 90, 14, [line('read-only', { size: 10, italic: true, color: C.muted })], { bg: true, z: 6 }));
  nodes.push(text('ro-label-reviewer', 1380, 1068, 90, 14, [line('read-only', { size: 10, italic: true, color: C.muted })], { bg: true, z: 6 }));

  /* Include / extend relationships */
  edges.push(edge('extend-04-03', nid('uc-stu-04', 0.5, 0), nid('uc-stu-03', 0.5, 1), {
    dash: true,
    endArrow: 'open',
    stroke: C.muted,
    width: 1,
    z: 3,
  }));
  nodes.push(text('extend-04-03-label', 622, 492, 70, 14, [line('«extend»', { size: 9.5, italic: true, color: C.muted })], { align: 'left', bg: true, z: 6 }));

  edges.push(edge('extend-05-03', nid('uc-stu-05', 1, 0.5), nid('uc-stu-03', 1, 0.5), {
    dash: true,
    endArrow: 'open',
    stroke: C.muted,
    width: 1,
    points: [pt(770, 650), pt(770, 440)],
    z: 3,
  }));
  nodes.push(text('extend-05-03-label', 778, 636, 60, 14, [line('«extend»', { size: 9.5, italic: true, color: C.muted })], { align: 'left', bg: true, z: 6 }));

  edges.push(edge('include-06-03', nid('uc-stu-06', 1, 0.5), nid('uc-stu-03', 1, 0.5), {
    dash: true,
    endArrow: 'open',
    stroke: C.muted,
    width: 1,
    points: [pt(800, 755), pt(800, 440)],
    z: 3,
  }));
  nodes.push(text('include-06-03-label', 806, 716, 60, 14, [line('«include»', { size: 9.5, italic: true, color: C.muted })], { align: 'left', bg: true, z: 6 }));

  edges.push(edge('include-tea-helper', nid('tea02', 0.5, 1), nid('help-tea', 0.5, 0), {
    dash: true,
    endArrow: 'open',
    stroke: C.muted,
    width: 1,
    z: 3,
  }));
  nodes.push(text('include-tea-helper-label', 1312, 462, 70, 14, [line('«include»', { size: 9.5, italic: true, color: C.muted })], { align: 'left', bg: true, z: 6 }));

  edges.push(edge('include-rev-helper', nid('rev01', 0.5, 1), nid('help-rev', 0.5, 0), {
    dash: true,
    endArrow: 'open',
    stroke: C.muted,
    width: 1,
    z: 3,
  }));
  nodes.push(text('include-rev-helper-label', 1312, 753, 70, 14, [line('«include»', { size: 9.5, italic: true, color: C.muted })], { align: 'left', bg: true, z: 6 }));

  /* Supporting system for the prototype */
  nodes.push(rect('browser', 760, 1220, 280, 54, {
    r: 2,
    fill: C.white,
    stroke: C.hairStrong,
    sw: 1.1,
    dash: true,
    label: [
      line('Browser Storage', { size: 12.5, bold: true, color: C.body }),
      line('supporting system — prototype', { size: 10, color: C.muted }),
    ],
    z: 5,
  }));
  edges.push(edge('browser-link', pt(900, 1220), pt(900, 1152), {
    dash: true,
    endArrow: null,
    stroke: C.muted,
    width: 1,
    z: 2,
  }));
  nodes.push(text('browser-link-label', 912, 1186, 160, 14, [line('drafts, preferences', { size: 10, italic: true, color: C.muted })], { align: 'left', z: 6 }));

  /* Key — kept clear of the boundary's top-left corner */
  nodes.push(rect('legend', 40, 55, 250, 160, { r: 2, fill: C.white, stroke: C.hair, sw: 1, z: 30 }));
  nodes.push(text('legend-title', 58, 78, 120, 16, [line('Key', { size: 12, bold: true })], { align: 'left', z: 32 }));
  edges.push(edge('legend-assoc', pt(56, 105), pt(100, 105), { width: 1, opacity: 0.55, endArrow: null, z: 31 }));
  nodes.push(text('legend-assoc-label', 112, 105, 170, 16, [line('association', { size: 11, color: C.body })], { align: 'left', z: 32 }));
  edges.push(edge('legend-dash', pt(56, 143), pt(100, 143), { dash: true, endArrow: 'open', stroke: C.muted, width: 1, z: 31 }));
  nodes.push(text('legend-dash-label', 112, 143, 170, 16, [line('«include» / «extend»', { size: 11, color: C.body })], { align: 'left', z: 32 }));
  nodes.push(rect('legend-planned', 56, 172, 44, 22, { r: 2, fill: C.white, stroke: C.hairStrong, sw: 1.1, dash: true, z: 31 }));
  nodes.push(text('legend-planned-label', 112, 183, 175, 16, [line('supporting system (prototype)', { size: 10.5, color: C.body })], { align: 'left', z: 32 }));

  return {
    name: 'srs-figure-02-use-case-diagram',
    title: 'Figure 2 — Use case diagram',
    width: 1960,
    height: 1345,
    nodes,
    edges,
  };
}

/* ------------------------------------------------------------------ */
/* Geometry                                                            */
/* ------------------------------------------------------------------ */

const actorBox = (n) => ({ x: n.cx - 22, y: n.cy - 26, w: 44, h: 64 });

function anchorOf(ref, byId) {
  if (ref.x !== undefined) return { x: ref.x, y: ref.y };
  const n = byId.get(ref.id);
  const fx = ref.fx ?? 0.5;
  const fy = ref.fy ?? 0.5;
  if (n.kind === 'ellipse') {
    const dx = fx * 2 - 1;
    const dy = fy * 2 - 1;
    if (dx === 0 && dy === 0) return { x: n.cx, y: n.cy };
    const t = 1 / Math.hypot(dx / n.rx, dy / n.ry);
    return { x: n.cx + dx * t, y: n.cy + dy * t };
  }
  if (n.kind === 'actor') {
    const b = actorBox(n);
    return { x: b.x + fx * b.w, y: b.y + fy * b.h };
  }
  if (n.kind === 'text') {
    return { x: n.cx + (fx - 0.5) * n.w, y: n.cy + (fy - 0.5) * n.h };
  }
  return { x: n.x + fx * n.w, y: n.y + fy * n.h };
}

const endpointRef = (ref) => (ref.id !== undefined ? { id: ref.id, fx: ref.fx, fy: ref.fy } : { x: ref.x, y: ref.y });

/* ------------------------------------------------------------------ */
/* SVG renderer                                                        */
/* ------------------------------------------------------------------ */

function renderSvg(fig) {
  const byId = new Map(fig.nodes.map((n) => [n.id, n]));
  const items = [
    ...fig.nodes.map((n, i) => ({ item: n, z: n.z ?? 10, i })),
    ...fig.edges.map((e, i) => ({ item: e, z: e.z ?? 2, i: fig.nodes.length + i })),
  ].sort((a, b) => a.z - b.z || a.i - b.i);

  const markerKeys = new Set();
  for (const { item } of items) {
    if (item.kind !== 'edge') continue;
    if (item.endArrow) markerKeys.add(`${item.stroke}|${item.endArrow}`);
    if (item.startArrow) markerKeys.add(`${item.stroke}|${item.startArrow}`);
  }
  const markerId = (color, kind) => `m-${color.replace('#', '')}-${kind}`;
  const defs = [...markerKeys].map((key) => {
    const [color, kind] = key.split('|');
    const mid = markerId(color, kind);
    if (kind === 'open') {
      return `<marker id="${mid}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="10" markerHeight="10" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M2,1 L11,6 L2,11" fill="none" stroke="${color}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></marker>`;
    }
    return `<marker id="${mid}" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M1,1 L11,6 L1,11 Z" fill="${color}"/></marker>`;
  }).join('\n');

  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${fig.width}" height="${fig.height}" viewBox="0 0 ${fig.width} ${fig.height}" role="img" aria-label="${escAttr(fig.title)}">`);
  out.push(`<title>${escXml(fig.title)}</title>`);
  out.push(`<defs>\n${defs}\n</defs>`);
  out.push(`<rect width="${fig.width}" height="${fig.height}" fill="${C.white}"/>`);

  for (const { item } of items) {
    if (item.kind === 'edge') out.push(renderSvgEdge(item, byId, markerId));
    else out.push(renderSvgNode(item));
  }
  out.push('</svg>');
  return out.join('\n');
}

function renderSvgEdge(e, byId, markerId) {
  const a = anchorOf(e.from, byId);
  const b = anchorOf(e.to, byId);
  const pts = [a, ...e.points.map((p) => ({ x: p.x, y: p.y })), b];
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${fmt(p.x)},${fmt(p.y)}`).join(' ');
  const attrs = [
    `d="${d}"`,
    'fill="none"',
    `stroke="${e.stroke}"`,
    `stroke-width="${e.width}"`,
    `stroke-opacity="${e.opacity}"`,
    e.dash ? 'stroke-dasharray="6 4"' : '',
    e.startArrow ? `marker-start="url(#${markerId(e.stroke, e.startArrow)})"` : '',
    e.endArrow ? `marker-end="url(#${markerId(e.stroke, e.endArrow)})"` : '',
    'stroke-linecap="round"',
    'stroke-linejoin="round"',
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
  if (n.kind === 'actor') {
    const { cx, cy, stroke } = n;
    const head = `<circle cx="${fmt(cx)}" cy="${fmt(cy - 18)}" r="8" fill="none" stroke="${stroke}" stroke-width="1.4"/>`;
    const body = `<path d="M${fmt(cx)},${fmt(cy - 10)} L${fmt(cx)},${fmt(cy + 10)} M${fmt(cx - 15)},${fmt(cy - 2)} L${fmt(cx + 15)},${fmt(cy - 2)} M${fmt(cx)},${fmt(cy + 10)} L${fmt(cx - 11)},${fmt(cy + 30)} M${fmt(cx)},${fmt(cy + 10)} L${fmt(cx + 11)},${fmt(cy + 30)}" fill="none" stroke="${stroke}" stroke-width="1.4" stroke-linecap="round"/>`;
    return [head, body, svgLines(n.label, cx, cy + 44, 'middle')].join('\n');
  }
  if (n.kind === 'text') {
    const anchor = n.align === 'left' ? 'start' : n.align === 'right' ? 'end' : 'middle';
    let bg = '';
    if (n.bg) {
      const widths = n.lines.map((l) => measure(l.text, l.size, l.bold));
      const w = Math.max(...widths) + 8;
      const h = n.lines.reduce((s, l) => s + l.size * LH, 0) + 2;
      const x = n.align === 'left' ? n.cx - 4 : n.align === 'right' ? n.cx - w + 4 : n.cx - w / 2;
      bg = `<rect x="${fmt(x)}" y="${fmt(n.cy - h / 2)}" width="${fmt(w)}" height="${fmt(h)}" fill="${C.white}"/>`;
    }
    const textX = n.align === 'left' ? n.cx : n.align === 'right' ? n.cx : n.cx;
    return [bg, svgLines(n.lines, textX, n.cy, anchor)].join('\n');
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
      `x="${fmt(cx)}"`,
      `y="${fmt(yy)}"`,
      `font-family="${FONT}"`,
      `font-size="${l.size}"`,
      `fill="${l.color}"`,
      l.bold ? 'font-weight="700"' : '',
      l.italic ? 'font-style="italic"' : '',
      `text-anchor="${anchor}"`,
      'dominant-baseline="central"',
    ].filter(Boolean).join(' ');
    return `<text ${attrs}>${escXml(l.text)}</text>`;
  }).join('\n');
}

/* ------------------------------------------------------------------ */
/* draw.io renderer                                                    */
/* ------------------------------------------------------------------ */

function renderDrawio(fig) {
  const byId = new Map(fig.nodes.map((n) => [n.id, n]));
  const items = [
    ...fig.nodes.map((n, i) => ({ item: n, z: n.z ?? 10, i })),
    ...fig.edges.map((e, i) => ({ item: e, z: e.z ?? 2, i: fig.nodes.length + i })),
  ].sort((a, b) => a.z - b.z || a.i - b.i);

  const cells = items.map(({ item }) => renderDrawioCell(item, byId)).filter(Boolean);
  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="draw.io" type="device">
  <diagram id="${escAttr(fig.name)}" name="${escAttr(fig.title)}">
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
    const style = [
      `font-size:${l.size}px`,
      `color:${l.color}`,
      `line-height:${LH}`,
      l.bold ? 'font-weight:700' : '',
      l.italic ? 'font-style:italic' : '',
    ].filter(Boolean).join(';');
    return `<div style="${style}">${escXml(l.text)}</div>`;
  }).join('');
}

function baseFont(lines) {
  const l = lines[0];
  return `fontFamily=Arial;fontSize=${l.size};fontColor=${l.color};${l.bold ? 'fontStyle=1;' : ''}${l.italic ? 'fontStyle=2;' : ''}`;
}

function renderDrawioCell(n, byId) {
  if (n.kind === 'edge') {
    const style = [
      'edgeStyle=none',
      'rounded=0',
      'html=1',
      'endArrow=' + (n.endArrow ?? 'none'),
      n.endArrow === 'open' ? 'endFill=0' : 'endFill=1',
      'endSize=7',
      'startArrow=' + (n.startArrow ?? 'none'),
      n.startArrow === 'open' ? 'startFill=0' : 'startFill=1',
      `strokeColor=${n.stroke}`,
      `strokeWidth=${n.width}`,
      n.dash ? 'dashed=1;dashPattern=6 4' : 'dashed=0',
      n.opacity !== 1 ? `opacity=${Math.round(n.opacity * 100)}` : '',
    ].filter(Boolean).join(';') + ';';

    const a = endpointRef(n.from);
    const b = endpointRef(n.to);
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

  let x = 0;
  let y = 0;
  let w = 0;
  let h = 0;
  let style = '';
  let value = '';

  if (n.kind === 'rect') {
    x = n.x; y = n.y; w = n.w; h = n.h;
    const arcSize = n.r ? Math.max(0.15, (n.r / Math.min(n.w, n.h)) * 100) : 0;
    style = [
      `rounded=${n.r ? 1 : 0}`,
      `arcSize=${arcSize.toFixed(2)}`,
      'whiteSpace=wrap',
      'html=1',
      `fillColor=${n.fill}`,
      `strokeColor=${n.stroke}`,
      `strokeWidth=${n.sw}`,
      n.dash ? 'dashed=1;dashPattern=6 4' : '',
      'align=center',
      'verticalAlign=middle',
    ].filter(Boolean).join(';') + ';';
    if (n.label) {
      value = htmlValue(n.label);
      style += baseFont(n.label) + ';';
    }
  } else if (n.kind === 'ellipse') {
    x = n.cx - n.rx; y = n.cy - n.ry; w = n.rx * 2; h = n.ry * 2;
    style = 'ellipse;whiteSpace=wrap;html=1;' + `fillColor=${n.fill};strokeColor=${n.stroke};strokeWidth=${n.sw};align=center;verticalAlign=middle;`;
    if (n.label) {
      value = htmlValue(n.label);
      style += baseFont(n.label) + ';';
    }
  } else if (n.kind === 'actor') {
    const b = actorBox(n);
    x = b.x; y = b.y; w = b.w; h = b.h;
    style = 'shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;' +
      `fillColor=${C.white};strokeColor=${n.stroke};strokeWidth=1.4;` + baseFont(n.label);
    value = htmlValue(n.label);
  } else if (n.kind === 'text') {
    w = n.w; h = n.h;
    x = n.align === 'left' ? n.cx : n.align === 'right' ? n.cx - n.w : n.cx - n.w / 2;
    y = n.cy - n.h / 2;
    style = `text;html=1;strokeColor=none;fillColor=none;align=${n.align};verticalAlign=middle;` +
      baseFont(n.lines) +
      (n.bg ? 'labelBackgroundColor=#ffffff;' : '');
    value = htmlValue(n.lines);
  }

  return `<mxCell id="${escAttr(n.id)}" value="${escAttr(value)}" style="${escAttr(style)}" vertex="1" parent="1">
          <mxGeometry x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" as="geometry"/>
        </mxCell>`;
}

/* ------------------------------------------------------------------ */
/* Write + render                                                      */
/* ------------------------------------------------------------------ */

const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

function findChrome() {
  return CHROME_CANDIDATES.find((p) => {
    try { return fs.existsSync(p); } catch { return false; }
  });
}

function renderPng(svgPath, pngPath, width, height) {
  const chrome = findChrome();
  if (!chrome) {
    console.log(`  no Chrome/Edge found — skipped ${path.basename(pngPath)}`);
    return;
  }
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--default-background-color=FFFFFFFF',
    '--force-device-scale-factor=2',
    `--window-size=${width},${height}`,
    `--user-data-dir=${path.join(os.tmpdir(), 'excelerate-figure-render')}`,
    `--screenshot=${pngPath}`,
    'file:///' + svgPath.replace(/\\/g, '/'),
  ], { stdio: 'ignore' });
}

const figures = [contextFigure(), useCaseFigure()];

for (const fig of figures) {
  const svg = renderSvg(fig);
  const xml = renderDrawio(fig);
  const svgPath = path.join(HERE, `${fig.name}.svg`);
  const drawioPath = path.join(HERE, `${fig.name}.drawio`);
  const pngPath = path.join(HERE, `${fig.name}.png`);
  fs.writeFileSync(svgPath, svg);
  fs.writeFileSync(drawioPath, xml);
  console.log(`${fig.name}.drawio  (${(xml.length / 1024).toFixed(1)} KB)`);
  console.log(`${fig.name}.svg     (${(svg.length / 1024).toFixed(1)} KB)`);
  renderPng(svgPath, pngPath, fig.width, fig.height);
  console.log(`${fig.name}.png     2x render`);
}
