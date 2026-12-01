# Excelerate — what the prototype actually builds

**Product.** Excelerate is a subject-centric CAIE AS/A Level exam-preparation platform for Computer Science (9618) and Physics (9702). Its unit of work is **one question, its mark scheme, and the student's attempt against it**, with subject-specific tools and teacher evidence at mark-scheme-point level.

**This document describes the FYP-I prototype as built, not the FYP-II target.** It is a high-fidelity, mobile-first, client-side web app: one self-contained HTML file, no backend, no real accounts, no network calls, no live AI. All content is invented in CAIE style; all behaviour runs locally and deterministically. The interactions are real to click through; the data and marking behind them are samples.

**Built with** vanilla HTML/CSS/JS — no framework, no bundler, no dependencies. 23 product screens plus a design-system preview and a sitemap, hash routing, inline SVG for every figure, warm design tokens throughout.

## Content in the prototype

- 2 subjects (Computer Science 9618, Physics 9702), 13 topics, 26 invented exam-style questions (past-paper and practice), each with mark-scheme points, model answers, feedback and worked steps.
- 15 question figures drawn as inline SVG, 2 authored walkthroughs.
- 2 teacher classes with mock students, 6 reviewer queue items, community posts, teacher notes and role-specific notifications.
- 3 roles: Student, Teacher, Reviewer.

**Prototype shell.** Outside the app, a control strip switches role (Student / Teacher / Reviewer), opens a 430 px mobile app view, turns on Inspect mode (a short note on any element: what it is, who uses it, where it leads), previews loading / empty / error list states, and opens the Foundations design-system page and a sitemap of every screen.

## Student

**Catalogue and navigation**

- Role-based shell: wordmark, notifications, profile, role tabs (bottom bar on mobile, side rail on wide screens); 430 px phone frame in the prototype controls.
- Sign in / sign up for students or teachers. No subject is chosen at sign-up.
- Home: continue card, every subject as a catalogue entry, recent attempts, community and teacher-note previews.
- Topics: every subject with a subject filter, live search, and progress per topic.
- Topic page: past-paper and practice tabs, year / paper / difficulty filters, empty practice state.
- **Open catalogue, not enrolment:** subjects are browsable by anyone; only a teacher class carries a subject, because a class is a teaching group.

**Question hub** — one question, a persistent header, and four deep-linkable tabs (a tab can be reloaded or linked directly):

- **Solve** — answer box; image/PDF picker with file chip and image preview; Save for later; Submit; links to the subject workspaces.
  - **Scan and check** — a deterministic sample check that lists the mark-scheme points still to show. Needs typed or attached working first. It never reads or uploads the file; feedback is written from the mark scheme, not the answer.
  - **Check a value** (Physics) — checks a typed number against the target within 1%, the unit, and the stated significant figures, and shows the model answer.
  - **Question help** — Hint / Walk me through / Check my working plus a short question box; replies are canned local text that draws on the question's worked steps or mark-scheme points.
- **Solutions** — every solution for the question, most-liked first, Top-solution badge, likes, comment counts, link to each solution's detail. Solution detail has a comment thread with replies; pseudocode solutions offer **Try this solution**, which loads the code into the workspace.
- **Discussion** — one question-level thread, separate from solution comments.
- **Stats** — appearances, years seen, papers, marks and difficulty.

**Result, walkthrough, progress**

- **Result** — the mark, every mark-scheme point marked earned or missed, plain-language feedback, and Retry / Next question / Share my solution.
- **Walkthrough player** — authored steps reveal ink annotations (circles, underlines, arrows, highlights) over the question figure; play, pause, previous, next, scrub and speed controls. Two questions have a full authored walkthrough; the separate Question-help "Walk me through" action falls back to the mark-scheme points for the rest.
- **Progress** — marks per topic, weak-topic identification that opens practice, and the full attempt history.

**Subject workspaces**

- **Code workspace (Computer Science)** — LeetCode-style layout: question and fixed template, numbered editor, Run / Review / Reset, output console. It runs a real in-browser **9618-subset pseudocode interpreter**: `DECLARE`, `INPUT`, `OUTPUT`, `IF`, `CASE … OTHERWISE`, `FOR`, `WHILE`, `REPEAT`, procedures and functions, 1D arrays, records (`TYPE`/`ENDTYPE`, dot notation), virtual text files (`OPEN`, `READFILE`, `WRITEFILE`, `CLOSEFILE`, `EOF`), and built-ins (`LEFT`, `RIGHT`, `MID`, `LENGTH`, `TO_UPPER`, `TO_LOWER`, `NUM_TO_STR`, `STR_TO_NUM`, `IS_NUM`, `ASC`, `CHR`, `INT`, `RAND`). Limits: 400,000 steps, 60 nested calls; no 2D arrays, classes or real disk.
  - **Review** is rule-based: it compares the program's structure and names with the question's mark scheme and common mistakes, and lists issues with line numbers. It is not semantic and calls no model — the panel says so.
- **Diagram workspace (Physics)** — a model-driven inclined plane with adjustable angle, mass and friction; the force arrows recompute from the sliders, with Reset, notes and an answer box.

**Community, coaching and account**

- Community feed with search and subject / topic / question-type / year filters, likes and comment counts. Students open the question hub; teachers and reviewers get a read-only dialog.
- Post a solution: choose a question (pre-filled when opened from one), write the method, attach a file, preview, post.
- **Study coach**: general prompts including a revision roadmap built from the student's weakest topics; attach any question in the bank; attach a file or photo whose name is shown; canned local replies.
- Teacher notes (student view): notes grouped by topic, New badge for unseen notes.
- Notifications: role-specific, read/unread state, every item deep-links to its screen.
- Profile and settings: account details, Save, Sign out. No subject choice.

## Teacher

- **Dashboard**: classes, student counts, class codes, Create class.
- **Classes**: full class list, each opening the class detail.
- **Class detail**: student progress list, everything shared with the class, and a question-performance list.
- **Question insight** (one class × one question): attempts, average, every mark-scheme point with the percentage of attempts that missed it, and a mark distribution.
- **Student detail**: one learner's recent attempts, marks per topic, and the weakest topic called out.
- **Share**: choose classes; write or upload a note, or pick questions from the whole bank with a subject filter; then send.
- Community is read-only.

## Reviewer

- **Queue** with subject and topic filters, status badges and automatic-check badges.
- **Review detail**: the question, its mark scheme, automatic-check reasons, the closest past-paper question, a comment box, and Approve / Edit / Reject / Save.
- Community is read-only.

## The genuinely invented mechanics

Not the screen chrome — the parts that make this product specific:

1. **Mark-scheme-point diagnosis as the unit of feedback.** The result screen and the teacher's question insight both report per-point evidence (earned/missed, % of a class that missed each point), not just a score.
2. **Authored walkthroughs.** Working is a list of ink annotation steps over a figure, replayed by a player with scrubbing and speed — no video, recording or model.
3. **Subject workspaces.** A working 9618 pseudocode interpreter with a rule-based mark-scheme review, and a Physics force model that recomputes an inclined-plane diagram from angle, mass and friction.
4. **Semantic figure kit.** Figures come from a small kit — SVG primitives, an oblique projection for 3D-ish shapes, and builders (inclined plane, velocity–time graph, free-body diagram, projectile, pulley, ray diagram, field lines) — so they stay crisp and theme-aware rather than stored bitmaps.
5. **Question hub.** Solve, solutions, discussion, stats and attempt history are one object with four linkable routes, rather than separate features.
6. **Open catalogue + class-scoped teaching.** Students are not enrolled in subjects; teachers share material to classes.
7. **Check a value.** Deterministic Physics answer checking on value (1%), unit and significant figures.

## Deliberately simulated — do not read as real

- Marking, Scan and check, coach replies and teacher analytics are mock/deterministic, not services.
- No OCR or file analysis: uploads stay in the browser and are never read or sent.
- No authentication or persistent session beyond the prototype role switch.
- Drafts, likes, new comments and new solutions are session-only and reset on reload.
- List counts (e.g. 46 questions in a topic, 24 students in a class) are realistic labels; only a small sample is rendered.
- All question text, mark schemes and figures are invented; no CAIE material is copied.
- Not built: teacher notes authoring/publishing (the next feature), 2D arrays, real disk files, backend, real analytics, moderation publication, live AI.

## Engineering and checks

- `build.mjs` inlines the source into one self-contained `excelerate.html`; the same file works from disk and on GitHub Pages.
- `scripts/verify.mjs` — 34 static checks (data shape, copy, tokens, build, interpreter, figures, walkthroughs, review).
- `scripts/browser-audit.mjs` — 51 headless-Chrome interaction checks.
- `scripts/screenshot.mjs` — captures `docs/preview/*.png` from the mobile preview.
