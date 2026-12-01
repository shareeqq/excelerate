# Excelerate — progress snapshot

Short context file for a fresh session. The long-form brief is `HANDOFF.md`; this is the state as of 14 Nov 2026.

## Where it lives
- Live: https://shareeqq.github.io/excelerate/ (GitHub Pages, `main`, auto-deploys on push)
- Repo: https://github.com/shareeqq/excelerate (public)
- Build artifact: `excelerate.html` — one self-contained file, no dependencies
- Serve locally: `python -m http.server 8765 --bind 127.0.0.1` → `/index.html`

## Stack
Vanilla HTML/CSS/JS. No framework, no bundler, no `package.json`.
`build.mjs` inlines `src/*` into `excelerate.html`.

| Path | Role |
| --- | --- |
| `index.html` | Dev shell: prototype bar + script tags |
| `src/styles.css` | Tokens, components, layouts |
| `src/data.js` | Mock data, figures, walkthroughs, screen map, inspect notes |
| `src/pseudo.js` | Pseudocode interpreter (9618 subset) |
| `src/figures.js` | Figure kit: primitives, oblique projection, builders |
| `src/ink.js` | Hand-drawn annotation paths |
| `src/app.js` | Routing, state, all screens, wiring |
| `scripts/verify.mjs` | Static checks (34) |
| `scripts/browser-audit.mjs` | Headless-Chrome checks (51) |
| `scripts/screenshot.mjs` | Writes `docs/preview/*.png` |

## State
- 26 questions, 13 topics, 23 screens; all routes render, inspect notes complete.
- Mobile frame 430 px wide, fills height up to 900 px.
- Checks: `node scripts/verify.mjs` (34/34), `node scripts/browser-audit.mjs` (51/51, needs unsandboxed Chrome), `node build.mjs` (~490 KB).

## Done (pushed to `main`)
1. Open subject model, question hub (Solve / Solutions / Discussion / Stats), Study coach.
2. Code review (rule-based) in the code workspace.
3. Figure kit + 3D-ish inclined plane + velocity–time graph + live diagram workspace.
4. Walkthrough player with ink annotations (play/pause/scrub/speed) at `/question/<id>/walkthrough`.
5. Teacher question insight `/insight/<class>/<question>` and student detail `/student/<class>/<index>`.
6. Interpreter: built-ins, `CASE`, records, virtual files; Physics "Check a value" (unit + s.f.).

## Not built yet
- **Teacher notes / solved-page tool** (the next feature): capture freehand ink on a question
  page, save it as steps, publish it to a class. The playback half exists (`WALKTHROUGHS`);
  the authoring half does not.
- Real persistence, backend, live AI, 2D arrays, real disk files.

## Conventions
- Warm tokens only, no gradients, no raw hex, 2 px radius.
- Never "generated" / "AI-generated" / "Generate" in student or teacher UI.
- No copied CAIE question text; content is invented.
- Commit → push; Pages redeploys automatically.
