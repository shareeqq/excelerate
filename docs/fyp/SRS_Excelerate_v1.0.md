# Software Requirements Specification

## Excelerate: A Subject-Centric CAIE Examination Preparation Platform

**Version: 1.0**

| Field | Value |
| --- | --- |
| Project Code | EXC-FYP-2026 (provisional) |
| Supervisor | Sobia Iftikhar |
| Co-Supervisor | N/A |
| Project Team | Shareeq Rashid (23K-3044)<br>Arham Alvi (23K-2012)<br>Shahzad Hussain (23P-3068) |
| Submission Date | 30 November 2026 |

**FAST School of Computing**
National University of Computer and Emerging Sciences, Karachi Campus

---

## Document History

| Version | Name of person | Date | Description of change |
| --- | --- | --- | --- |
| 1.0 | Shareeq Rashid, Arham Alvi, Shahzad Hussain | 30/11/26 | Document created from the approved project scope, the Phase 0–5 prototype and the post-review revision. |
|  |  |  |  |
|  |  |  |  |

## Distribution List

| Name | Role | Date sent |
| --- | --- | --- |
| Sobia Iftikhar | Supervisor | 30/11/2026 |
|  | Co-Supervisor |  |
|  |  |  |

## Document Sign-Off

| Version | Sign-off authority | Signature | Sign-off date |
| --- | --- | --- | --- |
| 1.0 | Supervisor |  |  |
|  |  |  |  |

## Table of Contents

1. Introduction
   1.1 Purpose of Document
   1.2 Intended Audience
   1.3 Definitions, Acronyms and Abbreviations
   1.4 Document Conventions
2. Overall Description
   2.1 Project Background
   2.2 Problem Statement
   2.3 Product Perspective
   2.4 Product Functions
   2.5 Project Scope
   2.6 Project Objectives
   2.7 Stakeholders
   2.8 User Classes and Characteristics
   2.9 Operating Environment
   2.10 Design and Implementation Constraints
   2.11 Assumptions and Dependencies
   2.12 Business Rules
   2.13 Legal, Ethical and Regulatory Requirements
3. External Interface Requirements
   3.1 User Interfaces
   3.2 Hardware Interfaces
   3.3 Software Interfaces
   3.4 Communication Interfaces
4. Functional Requirements
   4.1 Functional Hierarchy
   4.2 Use Case Diagram
   4.3 Use Case Descriptions
   4.4 Functional Requirements List
5. Non-Functional Requirements
   5.1 Performance Requirements
   5.2 Safety Requirements
   5.3 Security Requirements
   5.4 Reliability and Availability
   5.5 Usability Requirements
   5.6 Maintainability, Portability and Scalability
6. Data Requirements
7. User Documentation
8. Acceptance Criteria
9. Requirements Traceability Matrix
References
Appendices

---

# 1. Introduction

## 1.1 Purpose of Document

This Software Requirements Specification (SRS) defines the functional and non-functional requirements for **Excelerate: A Subject-Centric CAIE Examination Preparation Platform**, version 1.0. It is the agreed basis for the design in the Software Design Specification (SDS), for implementation in FYP-I and FYP-II, and for the acceptance tests that will be used to judge the delivered system.

The document specifies the complete product. The FYP-I deliverable is a high-fidelity, mobile-first, static prototype that implements the information architecture, navigation, screen behaviour, content model and deterministic local interactions. Requirements that depend on server-side services, real authentication, persistent storage or live model inference are identified in the traceability matrix as **Planned (FYP-II)** and are specified now so that the prototype's interfaces do not have to be redesigned later.

## 1.2 Intended Audience

| Audience | How they use this document |
| --- | --- |
| Supervisor / Co-supervisor | Review, challenge and approve the requirement baseline; assess completeness and scope. |
| Project team (designer, developer, tester) | Derive the design, implementation tasks and test cases. |
| Evaluation committee / jury | Assess the scope, rigour and feasibility of the proposed product. |
| Future maintainers | Understand what the system must do before changing it. |
| Course teachers and pilot students | Confirm that the workflows match real CAIE AS/A Level practice. |

## 1.3 Definitions, Acronyms and Abbreviations

| Term | Definition |
| --- | --- |
| CAIE | Cambridge Assessment International Education. |
| 9618 | Cambridge International AS and A Level Computer Science syllabus code. |
| 9702 | Cambridge International AS and A Level Physics syllabus code. |
| AS / A Level | The two-year Cambridge qualification structure that the product supports. |
| Mark scheme | The list of credit-worthy points a CAIE examiner uses to award marks. |
| Pseudocode | The structured, exam-style notation used in 9618 instead of a programming language. |
| Question hub | The student screen that combines Solve, Solutions, Discussion and Stats for one question. |
| Walkthrough | An authored, step-by-step reveal of working drawn over a question figure. |
| Scan and check | A local, deterministic comparison of typed or attached working with a question's mark-scheme points. |
| Study coach | The student-facing planning and study-help screen; it does not complete assessed work. |
| FR | Functional requirement. |
| NFR | Non-functional requirement. |
| UC | Use case. |
| BR | Business rule. |
| TC | Test case. |
| MoSCoW | Prioritisation: Must have, Should have, Could have, Won't have in this release. |
| RBAC | Role-based access control. |
| WCAG | Web Content Accessibility Guidelines. |
| DFD | Data-flow diagram. |
| ER | Entity–relationship. |
| UML | Unified Modeling Language. |
| SPA | Single-page application. |
| SVG | Scalable Vector Graphics. |
| OCR | Optical character recognition. |
| FYP | Final Year Project. |
| SRS / SDS | Software Requirements Specification / Software Design Specification. |
| MVP | Minimum viable product. |

## 1.4 Document Conventions

- Section numbering follows the university SRS template. No section is deleted; a section that does not apply states "Not applicable" with a reason.
- Requirement identifiers are **FR-###** for functional requirements, **NFR-###** for non-functional requirements, **UC-<ROLE>-NN** for use cases, **BR-NN** for business rules and **TC-###** for test cases.
- Priority follows MoSCoW. A **Must** requirement is part of the accepted baseline; **Should** and **Could** requirements may be traded only with supervisor approval.
- The word **shall** marks a mandatory, testable requirement. **Should** marks a desirable requirement. Every requirement is a single, verifiable statement.
- The FYP-I prototype is described as **current**; behaviour that requires the FYP-II backend is marked **planned**. Planned requirements are still normative for the design.
- All question stems, mark schemes and student data in the prototype are invented. No CAIE question text is reproduced.

---

# 2. Overall Description

## 2.1 Project Background

Cambridge International AS and A Level students in Pakistan prepare for high-stakes examinations in Computer Science (9618) and Physics (9702). The syllabi reward precise use of subject conventions: in Computer Science, structured pseudocode, records, arrays, file handling and database notation; in Physics, correct equations, units, significant figures and clear working. Past papers and mark schemes are published, but they are spread across many documents, and the mark scheme is written for examiners rather than learners.

Students commonly revise by attempting a paper, checking a printed mark scheme and moving on. That loop gives a mark but rarely explains *which* credit-worthy point was missed, why a method lost marks, or which topic should be revised next. Teachers, meanwhile, see a class average at the end of a topic but not the per-question, per-mark-scheme-point pattern that would let them reteach the exact step most students missed.

Existing revision products tend to be either content libraries (papers and solutions with no diagnosis), generic flashcard tools (no exam-specific method), or general-purpose AI chat tools that can produce an answer but cannot show a mark scheme, track a topic weakness or keep a teacher in the loop. Excelerate is designed around the unit that matters in CAIE preparation: **one question, its mark scheme, and the student's attempt against it**.

The FYP-I prototype demonstrates the product model in a single self-contained web file. It establishes an open subject catalogue, a four-tab question hub, solutions and discussion, a study coach, progress views, subject-specific workspaces and teacher/reviewer surfaces. FYP-II is intended to replace mock data with persistent services.

## 2.2 Problem Statement

| ID | Problem | Consequence for the user |
| --- | --- | --- |
| P1 | Mark schemes are examiner-facing; students see a final mark but not which credit-worthy point they missed. | Students repeat the same mistake because feedback is not diagnostic. |
| P2 | Revision material is fragmented across papers, PDFs, notes and videos. | Students lose time locating a question by topic, year and difficulty. |
| P3 | A question, its worked solutions, its discussion and its exam history are not connected. | Students cannot move from "I got this wrong" to "here is how others solved it" and "how often does this appear?" in one place. |
| P4 | Teachers see class averages but not question-level or mark-scheme-point-level gaps. | Reteaching is based on impression rather than evidence. |
| P5 | User-generated solutions vary in quality and are not tied to the mark scheme or reviewed. | Students may learn an incorrect method from an unmoderated answer. |
| P6 | Generic AI assistants can produce a complete answer with no honest boundary between help and assessed work. | Academic integrity is unclear and the student learns less. |

Each problem maps to at least one objective in Section 2.6.

## 2.3 Product Perspective

Excelerate is a **standalone, browser-based, subject-centric examination-preparation platform**. It is not a replacement for a school's learning management system and does not deliver the CAIE syllabus; it organises practice around the syllabus's subjects and topics. It sits between the published syllabus and the student's own work.

The product has three human roles — **Student**, **Teacher** and **Reviewer** — and one system boundary. In the FYP-I prototype, all data is local mock data, the role is selected from a prototype control, and no network service is called. In the FYP-II target, the same boundary is served by an application API, a relational database, object storage for uploads, an identity provider, and optional OCR/marking and study-coach services.

![Figure 1 — Context diagram](diagrams/srs-figure-01-context-diagram.png)

**Figure 1 — Context diagram.** The diagram shows:

- A central rounded rectangle labelled **Excelerate Platform** containing the sub-areas *Catalogue*, *Question Hub*, *Solutions & Discussion*, *Progress*, *Subject Workspaces*, *Class & Insight*, *Review & Moderation*, and *Notifications*.
- External entity **Student** (left) with flows: credentials, subject/topic selection, answer text, uploaded working, likes/comments, coach messages; returning: question bank, mark-scheme feedback, solutions, progress, notifications.
- External entity **Teacher** (right) with flows: class creation, shared notes/questions, class selection; returning: class progress, question insight, student detail.
- External entity **Reviewer** (top right) with flows: queue filters, review decision, comment; returning: submitted question, mark scheme, automatic-check reasons, closest past question.
- External systems (bottom, dashed as *planned*): **Identity Provider**, **Application Database**, **Object Storage**, **OCR / Marking Service**, **Study-Coach Model**. The prototype has no live connection to these; it uses browser storage and the local file picker.
- Arrows labelled with the data that crosses the boundary, not implementation detail.

## 2.4 Product Functions

| ID | Function | Summary |
| --- | --- | --- |
| F1 | Accounts and roles | Student, teacher and reviewer entry points; role-based navigation; profile and notifications. |
| F2 | Subject and topic catalogue | Open browsing of every subject and topic, with subject filter, search and progress. |
| F3 | Question hub | One question with Solve, Solutions, Discussion and Stats tabs, each directly linkable. |
| F4 | Attempt and feedback | Answer entry, working upload, scan and check, question help, submission, mark-scheme result and feedback. |
| F5 | Solutions and discussion | Ranked solutions, likes, threaded comments, a question-level discussion and solution posting. |
| F6 | Study coach | General study planning, question attachment, file attachment and a roadmap built from weak topics. |
| F7 | Progress | Marks per topic, weak-topic identification and attempt history. |
| F8 | Subject workspaces | A pseudocode editor and interpreter for Computer Science; an adjustable force diagram for Physics. |
| F9 | Teacher classes and insight | Classes, student progress, per-question insight, student detail, and sharing notes or questions. |
| F10 | Review and moderation | A reviewer queue, automatic-check reasons, comparison with a past question, and approve/edit/reject decisions. |
| F11 | Notifications | Role-specific notification list with read/unread state and deep links. |
| F12 | Content and build | Invented question bank with mark schemes, figures, walkthroughs, mock data and a reproducible single-file build. |

## 2.5 Project Scope

### In scope for FYP-I (delivered prototype)

- A mobile-first, responsive, clickable prototype covering the student, teacher and reviewer journeys.
- The open subject catalogue for Computer Science 9618 and Physics 9702.
- The four-tab question hub, solution detail and comments, question discussion and question statistics.
- Answer entry, image/PDF selection, deterministic scan and check, question help and authored walkthroughs.
- The study coach with general prompts, question attachment, file attachment and a weak-topic roadmap.
- Progress by topic, attempt history and weak-topic links.
- The Computer Science code workspace with a working subset interpreter and rule-based review.
- The Physics diagram workspace with a model-driven inclined-plane figure.
- Teacher dashboard, classes, class detail, question insight, student detail and sharing.
- Reviewer queue and review detail with approve/edit/reject/save actions.
- Notifications, profile, loading/empty/error states and a documented sitemap.
- Static verification and browser-audit scripts, screenshots and a single-file build.

### In scope for FYP-II (specified, not yet built)

- Server-side authentication, sessions and role-based authorisation.
- Persistent storage for users, questions, attempts, solutions, comments, classes, shares and notifications.
- Real file upload to object storage, with malware scanning and retention rules.
- A marking service that evaluates richer answers against mark-scheme points, with human override.
- OCR for photographed working and text extraction for PDFs.
- A study-coach service with guardrails, provenance labels and no completion of assessed work.
- Teacher analytics backed by real attempt data.
- Moderation workflow that gates publication of questions and solutions.

### Out of scope

| Excluded item | Reason |
| --- | --- |
| Native iOS/Android applications | The web application is responsive and installable from the browser; native shells add no FYP value. |
| Live ingestion of CAIE papers | Copyright and licensing; the prototype uses invented questions in CAIE style. |
| Payment, subscriptions and advertising | Not needed to validate the learning model. |
| Video hosting or live classes | The walkthrough player uses authored vector annotations, not video. |
| Proctoring, plagiarism detection and grade certification | The product supports practice, not high-stakes assessment. |
| A full school MIS / gradebook replacement | Excelerate complements, rather than replaces, school systems. |
| 2D arrays, classes and real disk I/O in the pseudocode runner | The runner targets the taught 9618 subset; broader language support is a later enhancement. |

## 2.6 Project Objectives

| ID | Objective | Measure of success |
| --- | --- | --- |
| O1 | Make every question reachable from a subject in at most three navigation actions. | Route audit: Home → subject → topic → question, or Home → continue card → question. |
| O2 | Give diagnostic feedback at mark-scheme-point level, not only a total. | Every result screen lists each point as earned or missed; every insight screen reports missed-point percentages. |
| O3 | Connect a question to its solutions, discussion and exam history. | All four hub tabs reachable from one header; each tab is a direct route. |
| O4 | Support both CS and Physics with subject-appropriate tools. | Code workspace runs the documented 9618 subset; diagram workspace recomputes forces from sliders. |
| O5 | Give teachers question-level evidence for reteaching. | Class detail and question insight show attempts, average, distribution and missed points. |
| O6 | Keep help honest and distinct from assessed work. | Scan, coach and code review are labelled as prototype samples; no "Generate answer" action exists. |
| O7 | Deliver a prototype that runs with no installation and no server. | `excelerate.html` opens from disk; all routes render; static and browser audits pass. |
| O8 | Establish a design that can accept a backend without redesign. | Requirements trace to service boundaries and repository interfaces in the SDS. |

## 2.7 Stakeholders

| Stakeholder | Interest / role | Key concerns |
| --- | --- | --- |
| Student (AS/A Level) | Primary user; practises questions, reads solutions, tracks progress. | Clear feedback, mobile use, honest help, no time wasted. |
| Teacher | Creates classes, shares material, reviews class performance. | Actionable insight, low setup effort, control over what is shared. |
| Reviewer / content moderator | Checks submitted questions and mark schemes before publication. | Consistent quality, traceable decisions, efficient queue. |
| Supervisor / co-supervisor | Academic guidance and approval. | Rigour, scope control, originality, ethical conduct. |
| Evaluation committee / jury | Assesses the FYP. | Working demonstration, complete documentation, feasibility. |
| FAST School of Computing | Institutional owner of the project. | Academic standards, plagiarism compliance, data protection. |
| Future maintainer | Extends the product after submission. | Readable modules, documented interfaces, reproducible build. |

## 2.8 User Classes and Characteristics

| User class | Description | Technical skill | Main functions used |
| --- | --- | --- | --- |
| Student | 16–19-year-old CAIE AS/A Level learner preparing for 9618 or 9702. | Medium; comfortable with mobile web and file uploads. | F2, F3, F4, F5, F6, F7, F8, F11. |
| Teacher | Subject teacher who runs one or more classes. | Medium; uses spreadsheets and a school portal. | F9, F5 (read-only), F11. |
| Reviewer | Senior teacher or content moderator who approves questions and solutions. | Medium–high; understands mark schemes and item quality. | F10, F5 (read-only), F11. |
| Supervisor / evaluator | Academic reviewer, not a daily user. | High domain, low product familiarity. | Demonstration routes, sitemap, inspect mode, documentation. |
| Maintainer / developer | Extends or repairs the system. | High. | Build scripts, verification harness, SDS, source modules. |

## 2.9 Operating Environment

- **Client:** any modern evergreen browser — Chrome, Edge, Firefox or Safari, current and previous major version. JavaScript enabled. Minimum viewport 360 CSS pixels; the design is mobile-first and scales to desktop with a side rail.
- **Devices:** smartphones, tablets, laptops and desktop computers. A camera or photo library is optional and used only through the browser's standard file picker.
- **Network:** the FYP-I prototype requires no network after download. The optional Google Fonts request degrades to system fonts when offline. The FYP-II target requires HTTPS.
- **Hosting (current):** GitHub Pages serving a static single file.
- **Hosting (planned):** a static front end on a CDN, an application API, a managed relational database and object storage, all behind TLS.
- **Development:** Node.js is used only to run the build and verification scripts; there is no runtime npm dependency.

## 2.10 Design and Implementation Constraints

1. **No framework, bundler or runtime dependency.** The prototype is vanilla HTML, CSS and JavaScript. This keeps the single file inspectable and removes supply-chain risk.
2. **Single self-contained artifact.** `excelerate.html` must open directly from disk with no installation, server or external asset other than an optional font.
3. **No backend in FYP-I.** Authentication, persistence, marking and model calls are simulated locally and clearly labelled.
4. **Hash-based routing.** A file opened from disk cannot rewrite paths, so routes use `#/…`.
5. **Invented content only.** No CAIE question text, mark scheme or figure may be copied; questions are written in the style of the syllabus.
6. **Warm design system.** Design tokens only, no raw colour values in components, no gradients and a 2 px corner radius except avatars, radios, toggles and status dots.
7. **Copy constraint.** Student and teacher interfaces never use "generated", "AI-generated" or "Generate"; there is no answer-generation button.
8. **Mobile frame.** The prototype's phone preview is 430 CSS pixels wide and fills the available height up to 900 pixels, with no scale transform.
9. **Browser storage only.** Drafts, likes and new comments live in memory for the session; the prototype does not persist personal data.
10. **Fixed academic timeline.** FYP-I is delivered in one semester; scope is frozen at the approved revision.

## 2.11 Assumptions and Dependencies

### Assumptions

- A1: Students have a device with a modern browser and intermittent internet access.
- A2: Students can type working or photograph handwritten working; OCR quality is not guaranteed.
- A3: Teachers can supply a class list and are willing to share notes/questions through the product.
- A4: The syllabus structure (subjects, topics, command words) remains stable for the project period.
- A5: Mark-scheme points can be represented as an ordered list of short statements with one or more marks each.
- A6: A deterministic, local sample is acceptable for demonstrating scan and coach behaviour in FYP-I.
- A7: Reviewers can judge question quality without access to CAIE's internal item bank.
- A8: The prototype is demonstrated on a laptop or phone; no installation is permitted on lab machines.

### Dependencies

- D1: CAIE 9618 and 9702 syllabi and published assessment objectives, used for content structure and command-word conventions.
- D2: Modern browser APIs — `localStorage`, File API, `URL.createObjectURL`, SVG.
- D3: GitHub Pages for the public prototype URL.
- D4 (planned): Identity provider supporting OIDC/OAuth 2.0.
- D5 (planned): Relational database and object storage.
- D6 (planned): OCR/marking and study-coach services, with rate limits and fallbacks.
- D7: Node.js for the build and verification scripts only.

## 2.12 Business Rules

| ID | Rule | Source |
| --- | --- | --- |
| BR-01 | A user has exactly one role: Student, Teacher or Reviewer. Role determines navigation and permitted actions. | Product model |
| BR-02 | Subjects are catalogue areas, not enrolments. A student is never required to choose or store a subject. | Approved revision, 12 Nov 2026 |
| BR-03 | A teacher class has exactly one subject, because a class is a teaching group. | Approved revision |
| BR-04 | A question may appear in the student bank only after reviewer approval and publication. | Content-quality policy |
| BR-05 | The number of marks in a question's mark scheme must equal the question's total marks. | Marking policy |
| BR-06 | A solution has at most one like per user; the highest-liked solution carries the "Top solution" badge. | Community policy |
| BR-07 | Question-level discussion and solution-level comments are separate threads. | Approved revision |
| BR-08 | A student may attempt a question more than once; each submission creates a new attempt. | Learning policy |
| BR-09 | The study coach and question help explain method and mark schemes; they do not produce a complete answer for submission. | Academic-integrity policy |
| BR-10 | Scan and coach outputs must state that they are prototype samples and must not claim to have read an uploaded file. | Honesty policy |
| BR-11 | Teacher and reviewer views of the community are read-only; only students post, like and comment. | Role policy |
| BR-12 | All question content is invented in CAIE style; no published CAIE text, figure or mark scheme is reproduced. | Copyright policy |

## 2.13 Legal, Ethical and Regulatory Requirements

- **Copyright and licensing.** CAIE papers, mark schemes and figures are protected works. The product uses invented questions and figures written in the style of the syllabus. Any future import of licensed content requires written permission and attribution. Open-source libraries, if added, must carry compatible licences and be recorded in the SDS.
- **Privacy and data protection.** Student names, emails, attempts, uploaded working and class membership are personal data. The FYP-I prototype stores no personal data on a server. FYP-II must collect the minimum data needed, obtain consent at registration, allow access and deletion, encrypt data in transit and at rest, and define retention periods. The design follows the spirit of the Pakistan Personal Data Protection Act 2023 and, where participants are in other jurisdictions, the UK/EU GDPR.
- **Minors.** Many A Level students are under 18. Class membership and teacher visibility must be limited to the student's own classes, and public community profiles must use display names rather than full identities.
- **Academic integrity.** The coach, question help and scan features are study aids. They must not complete assessed work, and the interface must make the boundary explicit. Teachers must be able to see when a solution was posted and by whom.
- **Accessibility.** The product targets WCAG 2.1 Level AA: perceivable contrast, keyboard operation, visible focus, labelled controls, resizable text and no reliance on colour alone. See NFR-018.
- **Honest AI labelling.** No feature claims live model analysis in FYP-I. Future model output must be labelled, attributable and overridable by a teacher or reviewer.
- **Institutional policy.** The project follows FAST-NUCES academic-integrity, plagiarism and research-ethics requirements. Usability testing requires participant consent and anonymised results.

---

# 3. External Interface Requirements

## 3.1 User Interfaces

The product is **mobile-first and responsive**. The primary layout is a single column with a fixed bottom tab bar on phones and a side rail on wide screens. The prototype's phone preview is 430 CSS pixels wide and fills the available height up to 900 pixels; the production layout must work from 360 CSS pixels upward without page-level horizontal scrolling.

| UI area | Requirement |
| --- | --- |
| Visual language | Warm neutral surfaces, one crimson brand colour for primary actions and active states, 2 px corner radius, no gradients, no resting shadows except the device frame. All colour comes from design tokens. |
| Navigation | Student tabs: Home, Topics, Community, Coach, Progress. Teacher tabs: Dashboard, Classes, Share, Community. Reviewer tabs: Queue, Community. A breadcrumb is present on detail screens. |
| Screen states | Every main list must define **loading**, **empty** and **error** states. Errors must be plain-language, recoverable and must not expose stack traces. |
| Forms | Every input has a visible label; validation messages appear next to the field; destructive or irreversible actions require confirmation. |
| Questions | The question header (breadcrumb, badges, title, source, stem) remains above the hub tabs; switching tabs never hides or resets the question. |
| Uploads | The file picker accepts images and PDFs, shows the chosen file name, offers a remove action and, for images, a contained local preview. The UI states that the file is not sent anywhere in the prototype. |
| Feedback | Scan, coach and code review results are labelled as samples; they never claim to have analysed a file or called a model. |
| Accessibility | Visible focus rings, 44 × 44 CSS-pixel minimum touch targets, text alternatives for icons, semantic headings, `aria-live` for async results, and reduced-motion support for walkthrough playback. |
| Copy | Student and teacher screens never use "generated", "AI-generated" or "Generate". Review statuses appear only on reviewer screens. |

The full screen inventory is specified in SDS §5.5.1.

## 3.2 Hardware Interfaces

**Not applicable.** Excelerate has no direct hardware interface: there are no sensors, actuators, serial ports, GPIO connections or specialised peripherals. It uses standard input devices (touch, keyboard, mouse) and the browser's file picker, which may open the device camera or photo library. Minimum practical hardware is a device capable of running a current evergreen browser with at least 2 GB of RAM and a 360 × 640 CSS-pixel viewport.

## 3.3 Software Interfaces

| External software / API | Version | Purpose | Data exchanged |
| --- | --- | --- | --- |
| Browser `localStorage` | Web Storage API | Persist prototype role and preferences; hold session drafts and in-memory likes/comments where applicable. | Small JSON values; no personal data in FYP-I. |
| Browser File API and `URL.createObjectURL` | HTML Living Standard | Select and preview an image or PDF; read only the file name and, for images, a local object URL. | File name, MIME type, local object URL. No file bytes leave the browser. |
| Inline SVG engine | Browser native | Render question figures, diagram workspace and walkthrough annotations. | Vector markup generated locally. |
| Google Fonts — Inter | Optional, current | Typography when online. | Font files; falls back to system fonts offline. |
| GitHub Pages | Static hosting | Serve `excelerate.html` and project documentation. | HTTP GET over HTTPS. |
| Identity provider (planned) | OIDC / OAuth 2.0 | Authenticate users and issue short-lived sessions. | Subject identifier, role claim, tokens. |
| Application API (planned) | REST/JSON over HTTPS | Serve catalogue, attempts, solutions, classes, notifications and reviews. | JSON request/response bodies; multipart uploads. |
| Relational database (planned) | PostgreSQL 16+ | Durable storage of all entities in SDS §5.1. | SQL over the private network. |
| Object storage (planned) | S3-compatible | Store uploaded images and PDFs. | Object key and metadata. |
| OCR / marking service (planned) | To be selected in FYP-II | Extract text from photographed working and evaluate it against mark-scheme points. | Image/PDF reference in; extracted text, point-level result out. |
| Study-coach service (planned) | To be selected in FYP-II | Produce planning and study guidance with guardrails. | Prompt, question context, student weak-topic summary; labelled response. |

## 3.4 Communication Interfaces

- **Current prototype:** no application network traffic. The page is loaded once over HTTPS from GitHub Pages (or from the local file system), and all interaction is local. Hash routes (`#/question/phy-kin-1/solutions`) change without a request.
- **Planned:** HTTPS with TLS 1.2 or later for all traffic; JSON (`application/json; charset=utf-8`) for API calls; `multipart/form-data` for uploads; server-sent events or WebSocket only if live notifications are added.
- **Timeouts and retries:** client requests time out after 15 seconds; idempotent GET requests retry twice with exponential backoff; writes are not retried automatically without an idempotency key.
- **Formats:** dates in ISO 8601 (`YYYY-MM-DD`), timestamps in UTC, identifiers as opaque strings, pagination by cursor.
- **Email (planned):** transactional email only for verification and password reset; no marketing email without consent.

---

# 4. Functional Requirements

## 4.1 Functional Hierarchy

1. **Accounts, roles and notifications**
   1.1 Student and teacher registration; sign in and sign out
   1.2 Role-based navigation and access control
   1.3 Profile editing
   1.4 Notification list, read/unread state and deep links
2. **Subject and topic catalogue**
   2.1 All-subject catalogue with no enrolment
   2.2 Topic browser with subject filter and search
   2.3 Topic page with past-paper and practice tabs, year/paper/difficulty filters
   2.4 Per-topic and per-question progress indicators
3. **Question hub**
   3.1 Persistent question header and four deep-linkable tabs
   3.2 Solve tab: answer, draft, save, submit
   3.3 Working upload with file name and image preview
   3.4 Scan and check
   3.5 Question help: hint, walkthrough, check my working, free text
   3.6 Solutions tab and solution detail
   3.7 Question discussion
   3.8 Question statistics
   3.9 Walkthrough player
4. **Attempt and result**
   4.1 Attempt creation and mark-scheme evaluation
   4.2 Result screen with earned/missed points and feedback
   4.3 Retry, next question and share my solution
5. **Solutions and community**
   5.1 Community feed with search and filters
   5.2 Solution likes and comments/replies
   5.3 Post a solution, with question pre-fill
   5.4 Read-only staff view of the community
6. **Study coach**
   6.1 General prompts and free-text chat
   6.2 Attach a question from the bank
   6.3 Attach a file or photo
   6.4 Revision roadmap from weak topics
7. **Progress**
   7.1 Marks per topic
   7.2 Weak-topic identification and practice link
   7.3 Attempt history
8. **Subject workspaces**
   8.1 Computer Science pseudocode editor, interpreter and console
   8.2 Rule-based code review against the question's mark scheme
   8.3 Physics diagram workspace with adjustable angle, mass and friction
9. **Teacher functions**
   9.1 Dashboard and class list
   9.2 Create class and class code
   9.3 Class detail: student progress, shared items, question performance
   9.4 Question insight: attempts, average, missed points, distribution
   9.5 Student detail: recent attempts, topic marks, weakest topic
   9.6 Share notes or questions with selected classes
   9.7 Teacher notes, student view
10. **Reviewer functions**
    10.1 Reviewer queue with subject/topic filters and status badges
    10.2 Review detail with mark scheme, automatic-check reasons and similar question
    10.3 Approve, edit, reject, save and publish workflow
11. **Content and build**
    11.1 Invented question bank with mark schemes, figures and walkthroughs
    11.2 Seeded mock data for all roles
    11.3 Reproducible single-file build and verification scripts
12. **System-wide**
    12.1 Loading, empty and error states
    12.2 Inspect mode and sitemap for prototype review
    12.3 Honest labelling of simulated results

## 4.2 Use Case Diagram

![Figure 2 — Use case diagram](diagrams/srs-figure-02-use-case-diagram.png)

**Figure 2 — Use case diagram.** The diagram shows:

- **Actors:** Student (left), Teacher (right), Reviewer (far right). A secondary actor **Browser Storage** may be shown at the bottom as a supporting system for the prototype.
- **System boundary:** a rectangle labelled *Excelerate*.
- **Student use cases:** UC-STU-01 Create account or sign in; UC-STU-02 Browse catalogue and topics; UC-STU-03 Solve and submit a question; UC-STU-04 Upload working and scan-check; UC-STU-05 Request question help; UC-STU-06 View result and feedback; UC-STU-07 Browse, like and comment on solutions; UC-STU-08 Post a solution; UC-STU-09 Take part in question discussion; UC-STU-10 View question statistics; UC-STU-11 Use the code workspace; UC-STU-12 Use the diagram workspace; UC-STU-13 Watch a walkthrough; UC-STU-14 Use the study coach; UC-STU-15 Track progress; UC-STU-16 Manage notifications and profile; UC-STU-17 Browse the community feed.
- **Teacher use cases:** UC-TEA-01 Monitor classes and students; UC-TEA-02 Share notes or questions.
- **Reviewer use case:** UC-REV-01 Review a submitted question.
- **Relationships:** UC-STU-04 and UC-STU-05 both `<<extend>>` UC-STU-03 at the student's choice. UC-STU-06 `<<include>>` UC-STU-03 because a result requires an attempt. UC-TEA-02 `<<include>>` class selection and question filtering. UC-REV-01 `<<include>>` queue filtering only when the reviewer chooses a filter. Teacher and Reviewer also associate with UC-STU-17 in read-only mode; their association lines are labelled `read-only`.
- **Layout:** student use cases in two columns inside the boundary, teacher and reviewer use cases on the right; association lines without arrowheads except for include/extend, which use dashed arrows.

## 4.3 Use Case Descriptions

### UC-STU-01 — Create account or sign in

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-01 |
| Use case name | Create account or sign in |
| Actor(s) | Student, Teacher; Identity Provider (planned) |
| Priority | Must |
| Description | A new user registers as a student or teacher, or an existing user signs in and enters the role-appropriate home screen. |
| Trigger | The user opens the sign-in screen or selects "Sign up". |
| Pre-conditions | The user has a browser and, for sign-in, an existing account. |
| Post-conditions | The user has an authenticated session and sees the home screen for their role. |
| Related requirements | FR-001, FR-002, FR-003, NFR-009, NFR-010 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the sign-in screen. | Displays sign-in and sign-up forms with a role choice. |
| 2 | Enters name, email and password, chooses Student or Teacher, and submits. | Validates the fields and creates the account. No subject choice is requested. |
| 3 | — | Signs the user in and opens the role-appropriate home screen. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | Email is already registered. | Shows an inline error and offers sign-in instead. |
| 2b | Password does not meet the stated rule. | Lists the unmet rule next to the field and keeps the entered values. |
| 3a | The service is unavailable (planned). | Shows a retryable error and does not create a partial account. |

### UC-STU-02 — Browse catalogue and topics

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-02 |
| Use case name | Browse catalogue and topics |
| Actor(s) | Student |
| Priority | Must |
| Description | The student browses every subject, filters topics by subject, searches, opens a topic's past-paper or practice questions, and can open teacher notes grouped by topic from a notification. |
| Trigger | The student selects a subject card, the Topics tab, or a teacher-note notification. |
| Pre-conditions | The catalogue is available. |
| Post-conditions | The student sees a filtered question list or the topic-grouped notes, and can open a question or note. |
| Related requirements | FR-006, FR-007, FR-008, FR-009, FR-010, FR-042 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Topics. | Lists all subjects and all topics with a subject filter and search box. |
| 2 | Chooses Physics. | Navigates to the Physics view and shows only Physics topics with counts and progress. |
| 3 | Searches "kinematics" and opens the topic. | Filters the list and opens the topic page. |
| 4 | Selects Past paper, then applies year and difficulty filters. | Shows matching questions and opens the selected question hub. |
| 5 | Opens a teacher-note notification. | Shows notes grouped by topic with a New badge for unseen notes. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The subject has no topics. | Shows the empty state with a link back to all subjects. |
| 3a | The search has no match. | Shows "No topics match" and keeps the filter controls. |
| 4a | No questions match the filters. | Shows the empty state and a Clear filters action. |

### UC-STU-03 — Solve and submit a question

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-03 |
| Use case name | Solve and submit a question |
| Actor(s) | Student |
| Priority | Must |
| Description | The student reads a question, writes an answer, optionally saves it for later, and submits it for a mark-scheme result. |
| Trigger | The student opens a question's Solve tab. |
| Pre-conditions | The question exists and is published. |
| Post-conditions | A new attempt exists with an awarded mark and point-level results. |
| Related requirements | FR-011, FR-012, FR-016, FR-025, NFR-006 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the question hub. | Shows the question header and the Solve tab with answer box and actions. |
| 2 | Types an answer. | Keeps the draft in session memory. |
| 3 | Optionally saves for later and moves to another tab. | Preserves the draft; returning restores it. |
| 4 | Submits the answer. | Creates an attempt, evaluates it against the mark scheme and opens the result screen. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 4a | The answer is empty. | Blocks submission, focuses the answer box and explains what is required. |
| 4b | The answer is very long. | Accepts it up to the stated limit and warns before truncation. |
| 4c | Marking fails (planned). | Keeps the draft, shows a retryable error and does not create a partial attempt. |

### UC-STU-04 — Upload working and scan-check

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-04 |
| Use case name | Upload working and scan and check |
| Actor(s) | Student |
| Priority | Should |
| Description | The student attaches a photo or PDF of working and asks the prototype to compare the answer or file with the mark scheme. |
| Trigger | The student chooses "Upload your working" or "Scan and check" on the Solve tab. |
| Pre-conditions | The question is open. |
| Post-conditions | A sample estimate and a per-point covered/check list are shown for the current draft. |
| Related requirements | FR-013, FR-014, NFR-007, NFR-010 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Selects an image or PDF. | Shows the file name, type and, for images, a local thumbnail; offers Remove. |
| 2 | Selects Scan and check. | Checks that there is typed working or a file. |
| 3 | — | Shows a labelled sample estimate, covered points and points to check. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | There is neither typed working nor a file. | Shows a friendly inline message instead of a result. |
| 1a | The file type or size is unsupported. | Rejects it with the accepted types and maximum size. |
| 3a | The file is an image and the browser cannot preview it. | Shows the file name only; scan still uses the draft state, not the file. |

### UC-STU-05 — Request question help

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-05 |
| Use case name | Request question help |
| Actor(s) | Student |
| Priority | Should |
| Description | The student asks for a hint, a worked method, a check of their working or a short free-text question about the current question. |
| Trigger | The student uses the Question help panel. |
| Pre-conditions | The question is open on the Solve tab. |
| Post-conditions | An inline, question-specific response appears and remains available while the tab is open. |
| Related requirements | FR-015, FR-024, BR-09, BR-10 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Selects Hint. | Shows a method-level hint that does not reveal the final answer. |
| 2 | Selects Walk me through. | Shows the authored steps, ending with the final line, labelled as a worked solution. |
| 3 | Types a short question and sends it. | Shows a canned, question-aware reply inline. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The question has no authored steps. | Falls back to the mark-scheme points in order. |
| 3a | The message is empty or too long. | Disables send or shows the length limit; no request is made. |
| 3b | The student asks for a complete submitted answer. | Explains that the coach teaches method and will not write the assessed answer. |

### UC-STU-06 — View result and feedback

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-06 |
| Use case name | View result and feedback |
| Actor(s) | Student |
| Priority | Must |
| Description | After submission, the student sees the mark, each mark-scheme point as earned or missed, written feedback and the next actions. |
| Trigger | Successful submission of an attempt. |
| Pre-conditions | An attempt has been marked. |
| Post-conditions | The result is visible; the student can retry, go to the next question or share a solution. |
| Related requirements | FR-016, FR-017, FR-032 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Submits an answer. | Opens the result screen with awarded and total marks. |
| 2 | Reviews the point list and feedback. | Marks each point earned or missed and explains the gap. |
| 3 | Chooses Retry, Next question or Share my solution. | Starts a new attempt, opens the next question, or opens the composer pre-filled with this question. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 3a | There is no next question. | Hides Next question and offers Back to topic. |
| 3b | The attempt is a prototype sample. | States that the mark is generated from the question's mark scheme, not from semantic analysis. |

### UC-STU-07 — Browse, like and comment on solutions

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-07 |
| Use case name | Browse, like and comment on solutions |
| Actor(s) | Student |
| Priority | Must |
| Description | The student reads solutions for a question, likes a solution, opens its detail and adds a comment or reply. |
| Trigger | The student opens the Solutions tab or a community card. |
| Pre-conditions | At least one solution exists or the empty state is shown. |
| Post-conditions | The like/comment count reflects the student's action for the session. |
| Related requirements | FR-018, FR-019, FR-020, FR-021 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Solutions. | Lists solutions most-liked first with a Top solution badge. |
| 2 | Likes a solution. | Toggles the like and updates the count. |
| 3 | Opens a solution. | Shows the full solution, code if present, comments and a comment box. |
| 4 | Posts a comment. | Appends the comment in the session and updates the count. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 3a | The solution contains pseudocode. | Offers Try this solution, which loads the code into the code workspace. |
| 4a | The comment is empty. | Disables posting and shows the reason. |
| 1a | There are no solutions. | Shows an empty state with a link to post the first solution. |

### UC-STU-08 — Post a solution

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-08 |
| Use case name | Post a solution |
| Actor(s) | Student |
| Priority | Should |
| Description | The student writes a worked solution for a chosen question, attaches an optional file, previews it and posts it. |
| Trigger | The student selects Share a solution, or Share my solution on a result screen. |
| Pre-conditions | The student is signed in as a student. |
| Post-conditions | The solution appears in the question's Solutions tab and the community feed. |
| Related requirements | FR-032, BR-11 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the composer. | Shows question selector, method box and optional file. |
| 2 | Chooses a question and writes the method. | Validates the fields and shows a preview. |
| 3 | Posts. | Adds the solution, shows a toast and opens the question's Solutions tab. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The solution is empty. | Keeps the Post action disabled with an explanation. |
| 1a | The composer was opened from a question. | Pre-selects that question and keeps it changeable. |
| 3a | Posting fails (planned). | Keeps the draft, shows a retryable error and does not duplicate on retry. |

### UC-STU-09 — Take part in question discussion

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-09 |
| Use case name | Take part in question discussion |
| Actor(s) | Student |
| Priority | Could |
| Description | The student reads and adds to a single question-level discussion thread, separate from solution comments. |
| Trigger | The student opens the Discussion tab. |
| Pre-conditions | The question exists. |
| Post-conditions | The new comment is appended for the session. |
| Related requirements | FR-022, BR-07 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Discussion. | Shows the question-level thread or the empty state. |
| 2 | Writes a comment and posts. | Appends it with the display name and time. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The comment is empty. | Keeps Post disabled and explains why. |
| 2b | The comment contains a link or markup. | Renders it as plain text; no HTML is executed. |

### UC-STU-10 — View question statistics

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-10 |
| Use case name | View question statistics |
| Actor(s) | Student |
| Priority | Could |
| Description | The student sees how often a question has appeared, in which years and papers, its marks and difficulty. |
| Trigger | The student opens the Stats tab. |
| Pre-conditions | The question exists. |
| Post-conditions | The statistics are displayed or the no-appearances state is shown. |
| Related requirements | FR-023 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Stats. | Shows appearances, years, papers, marks and difficulty. |
| 2 | — | For a practice question, shows "No past appearances yet". |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | History data is missing but the question is a past question. | Falls back to the question's own year and paper as one appearance. |

### UC-STU-11 — Use the code workspace

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-11 |
| Use case name | Use the code workspace |
| Actor(s) | Student |
| Priority | Should |
| Description | The student edits pseudocode for a Computer Science question, runs it, reviews it against the mark scheme and resets it. |
| Trigger | The student selects Open code workspace on a CS question. |
| Pre-conditions | A code template exists for the question. |
| Post-conditions | Output or a clear runtime error is shown; review findings are listed. |
| Related requirements | FR-033, FR-034, NFR-004, NFR-012 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the workspace. | Shows the question and a numbered editor with the template. |
| 2 | Edits the code and selects Run. | Interprets the program and prints output or an error with a line number. |
| 3 | Selects Review. | Lists which mark-scheme steps the code appears to cover and common mistakes. |
| 4 | Selects Reset. | Restores the template after confirmation. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The program exceeds the step or depth limit. | Stops safely, reports the limit and keeps the output so far. |
| 2b | A syntax or runtime error occurs. | Shows the message and line; the editor keeps the code. |
| 3a | The code is empty. | Explains that there is nothing to review. |

### UC-STU-12 — Use the diagram workspace

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-12 |
| Use case name | Use the diagram workspace |
| Actor(s) | Student |
| Priority | Should |
| Description | The student adjusts angle, mass and friction on an inclined-plane model, reads the resolved forces and writes an answer. |
| Trigger | The student selects Open diagram workspace on a Physics question. |
| Pre-conditions | The question has the inclined-plane figure. |
| Post-conditions | The readout reflects the chosen parameters and the answer can be submitted. |
| Related requirements | FR-035 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the workspace. | Shows the diagram, sliders, readout and answer box. |
| 2 | Moves the angle, mass or friction slider. | Recomputes weight, parallel component, resultant and acceleration. |
| 3 | Selects Reset diagram. | Restores the default parameters. |
| 4 | Writes and submits an answer. | Opens the result screen. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | Friction is at least the parallel component. | Shows the block-at-rest note and zero acceleration. |
| 4a | The answer is empty. | Blocks submission and focuses the answer box. |

### UC-STU-13 — Watch a walkthrough

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-13 |
| Use case name | Watch a walkthrough |
| Actor(s) | Student |
| Priority | Could |
| Description | The student plays an authored sequence that draws the working onto the question figure, with play, pause, step, scrub and speed controls. |
| Trigger | The student opens the walkthrough from a question. |
| Pre-conditions | The question has authored steps. |
| Post-conditions | The student can replay any step or return to the question. |
| Related requirements | FR-024 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the walkthrough. | Shows the figure and the first caption. |
| 2 | Selects Play. | Reveals annotations step by step with the captions. |
| 3 | Pauses, steps or scrubs. | Holds or moves to the chosen step deterministically. |
| 4 | Changes speed. | Adjusts the interval between steps. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The student prefers reduced motion. | Steps change without animation. |
| 1a | The question has no authored walkthrough. | Offers the mark-scheme Walk me through instead. |

### UC-STU-14 — Use the study coach

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-14 |
| Use case name | Use the study coach |
| Actor(s) | Student |
| Priority | Should |
| Description | The student chats about study planning, attaches a question or file, and can request a revision roadmap built from weak topics. |
| Trigger | The student opens the Coach tab. |
| Pre-conditions | The student has the student role. |
| Post-conditions | A reply appears in the conversation with any attached context named. |
| Related requirements | FR-026, FR-027, FR-028, FR-029, BR-09, BR-10 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Coach. | Shows an empty conversation and suggested prompts. |
| 2 | Selects Build me a revision roadmap. | Builds a plan from the weakest topics and shows it with the topics named. |
| 3 | Attaches a question and a file, then sends a message. | Shows the question and file name with the message and replies in context. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The student has no attempts. | Explains that a roadmap needs some practice data and offers a starter plan by subject. |
| 3a | The attached file is unsupported. | Rejects it with the accepted types. |
| 3b | The student asks the coach to complete an assignment. | Declines and offers a method-focused alternative. |

### UC-STU-15 — Track progress

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-15 |
| Use case name | Track progress |
| Actor(s) | Student |
| Priority | Should |
| Description | The student reviews marks per topic, sees weak topics and opens targeted practice, and reviews every past attempt. |
| Trigger | The student opens Progress. |
| Pre-conditions | At least one attempt exists, or the empty state is shown. |
| Post-conditions | The student can navigate to practice for a weak topic. |
| Related requirements | FR-030, FR-009 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Progress. | Shows per-topic marks, weak topics and attempt history. |
| 2 | Selects a weak topic. | Opens that topic's Practice tab. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | There are no attempts. | Shows an empty state with a link to browse questions. |

### UC-STU-16 — Manage notifications and profile

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-16 |
| Use case name | Manage notifications and profile |
| Actor(s) | Student, Teacher, Reviewer |
| Priority | Should |
| Description | The user reads role-specific notifications that deep-link to the related screen, edits profile details and signs out. |
| Trigger | The user opens Notifications or Profile. |
| Pre-conditions | The user is signed in. |
| Post-conditions | Read state and profile changes are saved for the session. |
| Related requirements | FR-004, FR-005, NFR-014 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Notifications. | Lists items for the role with read/unread state. |
| 2 | Opens an item. | Marks it read and navigates to its related screen. |
| 3 | Opens Profile, edits the display name and saves. | Validates and confirms the change. |
| 4 | Selects Sign out. | Ends the session and returns to sign-in. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 3a | The email is invalid or already used. | Shows an inline error and does not save. |
| 4a | There are unsaved changes. | Asks for confirmation before signing out. |

### UC-STU-17 — Browse the community feed

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-17 |
| Use case name | Browse the community feed |
| Actor(s) | Student; Teacher and Reviewer (read-only) |
| Priority | Should |
| Description | The student searches and filters shared solutions, opens a solution or its question, and staff can read the same feed without posting. |
| Trigger | The user opens the Community tab. |
| Pre-conditions | The community feed is available. |
| Post-conditions | The user has reached a solution detail or a question hub. |
| Related requirements | FR-031, FR-032, BR-11 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Community. | Shows the feed with search, subject, topic, type and year filters. |
| 2 | Applies a subject and topic filter. | Shows matching solutions with likes and comment counts. |
| 3 | Opens a solution. | Students open the solution detail route; staff open the read-only modal. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | No post matches the filters. | Shows the empty state and a Clear filters action. |
| 3a | A staff account selects Read full solution. | Opens the read-only modal with comments and no posting controls. |

### UC-TEA-01 — Monitor classes and students

| Field | Value |
| --- | --- |
| Use case ID | UC-TEA-01 |
| Use case name | Monitor classes and students |
| Actor(s) | Teacher |
| Priority | Must |
| Description | The teacher views classes, creates a class, opens class progress, inspects one question's performance and opens one student's detail. |
| Trigger | The teacher opens Dashboard or Classes. |
| Pre-conditions | The teacher is signed in. |
| Post-conditions | The teacher identifies a class, question or student that needs attention. |
| Related requirements | FR-036, FR-037, FR-038, FR-039 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Dashboard. | Lists classes with student counts and codes. |
| 2 | Opens a class. | Shows student progress, shared items and question performance. |
| 3 | Opens a question. | Shows attempts, average, missed-point shares and distribution. |
| 4 | Opens a student. | Shows recent attempts, topic marks and the weakest topic. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | The teacher has no classes. | Shows an empty state with Create class. |
| 2a | A class has no attempts yet. | Shows the empty analytics state instead of zero-filled charts. |

### UC-TEA-02 — Share notes or questions

| Field | Value |
| --- | --- |
| Use case ID | UC-TEA-02 |
| Use case name | Share notes or questions |
| Actor(s) | Teacher |
| Priority | Should |
| Description | The teacher selects classes, writes or uploads a note, or selects questions from the whole bank with a subject filter, and sends the share. |
| Trigger | The teacher opens Share. |
| Pre-conditions | The teacher has at least one class. |
| Post-conditions | The share is recorded for the class and appears in the student's class view and notifications. |
| Related requirements | FR-040, FR-041, BR-03 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Selects one or more classes. | Shows the class subject context. |
| 2 | Chooses Note or Questions. | Shows the note editor or the question bank with a subject filter. |
| 3 | Writes the note or selects questions. | Shows a preview and count. |
| 4 | Sends. | Confirms, records the share and notifies the class. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | No class is selected. | Disables Send and explains why. |
| 3a | No note text or question is chosen. | Disables Send and explains why. |
| 4a | The share fails (planned). | Keeps the selection, shows a retryable error and avoids duplicate sends. |

### UC-REV-01 — Review a submitted question

| Field | Value |
| --- | --- |
| Use case ID | UC-REV-01 |
| Use case name | Review a submitted question |
| Actor(s) | Reviewer |
| Priority | Should |
| Description | The reviewer filters the queue, opens a question with its mark scheme and automatic-check reasons, and approves, edits, rejects or saves it. |
| Trigger | The reviewer opens Queue or a notification. |
| Pre-conditions | The reviewer is signed in and review items exist. |
| Post-conditions | The item has a decision and an audit record; approved items can be published. |
| Related requirements | FR-042, FR-043, FR-044, BR-04, BR-05 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Queue. | Lists items with status and automatic-check badges. |
| 2 | Filters by subject or topic and opens an item. | Shows question, mark scheme, reasons and the closest past question. |
| 3 | Adds a comment and selects Approve. | Records the decision, the reviewer and the time. |
| 4 | — | Moves the item to the publishable state and updates the queue. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The item has no similar question. | Hides the comparison panel rather than showing an empty card. |
| 3a | The reviewer selects Reject without a reason. | Requires a short reason before the decision is recorded. |
| 3b | The mark total does not equal the question marks. | Blocks approval and highlights the mismatch. |

## 4.4 Functional Requirements List

### Table 1: Functional requirements

| ID | Requirement | Priority | Use case | Source |
| --- | --- | --- | --- | --- |
| FR-001 | The system shall allow a visitor to register as a Student or a Teacher with a display name, email address and password, without choosing a subject. | Must | UC-STU-01 | Project brief; approved revision |
| FR-002 | The system shall allow a registered user to sign in and sign out, and shall show a clear error for invalid credentials. | Must | UC-STU-01 | Project brief |
| FR-003 | The system shall restrict navigation and actions by role (Student, Teacher, Reviewer) and shall not expose another role's controls. | Must | UC-STU-01 | BR-01 |
| FR-004 | The system shall allow a signed-in user to view and edit their display name and email, and shall not request a subject preference. | Should | UC-STU-16 | Approved revision |
| FR-005 | The system shall list role-specific notifications with read/unread state, and each item shall open its related screen. | Should | UC-STU-16 | Prototype review |
| FR-006 | The system shall present every subject as a catalogue entry from Home, with no enrolment or "my subjects" concept. | Must | UC-STU-02 | Approved revision |
| FR-007 | The system shall list all topics, allow filtering by subject through a route (`/topics` and `/topics/<subjectId>`), and allow search across topic names and descriptions. | Must | UC-STU-02 | Approved revision |
| FR-008 | The system shall provide a topic page with Past paper and Practice tabs and filters for year, paper and difficulty. | Must | UC-STU-02 | Project brief |
| FR-009 | The system shall show per-topic progress and per-question attempt state where data exists. | Should | UC-STU-02, UC-STU-15 | Learning objective O2 |
| FR-010 | The system shall allow any question to be opened at a stable route, and shall provide direct routes for each hub tab. | Must | UC-STU-02, UC-STU-03 | Approved revision |
| FR-011 | The system shall display one question header above four tabs — Solve, Solutions, Discussion and Stats — and shall keep the header visible when tabs change. | Must | UC-STU-03 | Approved revision |
| FR-012 | The Solve tab shall provide an answer box, Save for later and Submit answer actions, and shall block empty submissions with an explanation. | Must | UC-STU-03 | Project brief |
| FR-013 | The Solve tab shall accept an image or PDF upload, display the file name, offer removal, and show a local preview for images; the file shall not be transmitted in FYP-I. | Should | UC-STU-04 | Approved revision; NFR-007 |
| FR-014 | The Scan and check action shall require typed working or an attached file and shall show a clearly labelled sample estimate with covered and to-check mark-scheme points. | Should | UC-STU-04 | Approved revision |
| FR-015 | The Question help panel shall offer Hint, Walk me through and Check my working plus a short free-text question, and shall answer inline without leaving the question. | Should | UC-STU-05 | Approved revision |
| FR-016 | The system shall create an attempt on submission, award marks against the question's mark-scheme points, and record the point-level result. | Must | UC-STU-03, UC-STU-06 | BR-05, BR-08 |
| FR-017 | The Result screen shall show the awarded and total marks, each mark-scheme point as earned or missed, written feedback, and actions for Retry, Next question and Share my solution. | Must | UC-STU-06 | Problem P1 |
| FR-018 | The Solutions tab shall list every solution for the question, most-liked first, with a Top solution badge, like count, comment count and a link to solution detail. | Must | UC-STU-07 | Approved revision |
| FR-019 | The system shall allow a student to like or unlike a solution, with at most one like per student per solution, and shall update the displayed count. | Should | UC-STU-07 | BR-06 |
| FR-020 | The system shall allow a student to add a comment or a reply to a solution comment and shall display comments in chronological order. | Should | UC-STU-07 | Approved revision |
| FR-021 | The system shall provide a solution detail view with the full solution, code where present, its comments, and a Try this solution action that loads the code into the code workspace. | Should | UC-STU-07 | Approved revision |
| FR-022 | The Discussion tab shall provide one question-level thread with an empty state and a comment form, separate from solution comments. | Could | UC-STU-09 | BR-07 |
| FR-023 | The Stats tab shall show appearances, years seen, papers, marks and difficulty, and shall show "No past appearances yet" for practice questions. | Could | UC-STU-10 | Approved revision |
| FR-024 | The walkthrough player shall reveal authored steps over the question figure with play, pause, previous, next, scrub and speed controls. | Could | UC-STU-13 | Project brief |
| FR-025 | The system shall preserve a question's typed answer, attachment name, image preview, scan result and help messages while the student switches hub tabs, for the session only. | Should | UC-STU-03 | Approved revision |
| FR-026 | The Study coach shall accept a free-text message and offer general prompts, including "Build me a revision roadmap". | Should | UC-STU-14 | Approved revision |
| FR-027 | The Study coach shall allow the student to attach any question in the bank as context, showing its subject and topic. | Should | UC-STU-14 | Approved revision |
| FR-028 | The Study coach shall allow the student to attach a file or photo and shall show the file name with the message. | Should | UC-STU-14 | Approved revision |
| FR-029 | The revision-roadmap reply shall be built from the student's weakest topics and shall name those topics; if no attempt data exists, it shall explain why and offer a starter plan. | Should | UC-STU-14 | Learning objective O2 |
| FR-030 | The Progress screen shall show marks per topic, identify up to three weak topics with a link to their Practice tab, and list past attempts. | Should | UC-STU-15 | Problem P1 |
| FR-031 | The community feed shall support search and filters for subject, topic, question type and year, with likes and comment counts. | Should | UC-STU-17 | Phase 4 scope |
| FR-032 | The system shall allow a student to post a solution for a chosen question with an optional file, preview it, and redirect to that question's Solutions tab; staff shall see the community read-only. | Should | UC-STU-08 | BR-11 |
| FR-033 | The Computer Science workspace shall provide the question, a fixed pseudocode template, a numbered editor, Run, Review and Reset actions, and an output console. | Should | UC-STU-11 | Problem P4 |
| FR-034 | The pseudocode runner shall interpret the documented 9618 subset — declaration, input/output, selection, CASE, FOR, WHILE, REPEAT, procedures, functions, one-dimensional arrays, records, in-memory text files and the listed built-in functions — and shall report errors with a line number. | Should | UC-STU-11 | CAIE 9618 syllabus |
| FR-035 | The Review action shall compare the code's structure and names with the question's mark-scheme steps and list common mistakes with line references, without claiming semantic understanding. | Should | UC-STU-11 | Honesty policy |
| FR-036 | The Physics diagram workspace shall let the student adjust angle, mass and friction, shall recompute weight, parallel component, resultant and acceleration, and shall provide Reset diagram, notes and an answer box. | Should | UC-STU-12 | CAIE 9702 syllabus |
| FR-037 | The Teacher dashboard shall list classes with student counts and join codes, and shall allow the creation of a class with a name and subject. | Must | UC-TEA-01 | Problem P5 |
| FR-038 | The class detail screen shall show each student's progress and last activity, items shared with the class, and a question-performance list. | Must | UC-TEA-01 | Problem P5 |
| FR-039 | The question insight screen shall show attempts, average mark, each mark-scheme point's missed percentage and a mark distribution for one class and question. | Must | UC-TEA-01 | Problem P5 |
| FR-040 | The student detail screen shall show recent attempts, marks per topic and the weakest topic for one student in one class. | Should | UC-TEA-01 | Problem P5 |
| FR-041 | The Share screen shall let a teacher select one or more classes, write or upload a note, or select questions from the whole bank with a subject filter, and send the share. | Should | UC-TEA-02 | Approved revision |
| FR-042 | The student shall be able to view teacher notes grouped by topic, with a New badge for unseen notes and a route from the related notification. | Should | UC-STU-02 | Phase 4 scope |
| FR-043 | The Reviewer queue shall list review items with status and automatic-check badges and shall filter by subject and topic. | Should | UC-REV-01 | Phase 2 scope |
| FR-044 | The review detail screen shall show the question, mark scheme, check reasons, closest past question, comment box and Approve, Edit, Reject and Save actions. | Should | UC-REV-01 | Phase 2 scope |
| FR-045 | The system shall prevent approval of a question whose mark-scheme marks do not equal its total marks, and shall prevent unpublished questions from entering the student bank. | Should | UC-REV-01 | BR-04, BR-05 |
| FR-046 | The system shall ship seeded mock data covering both subjects, all topics, every role, classes, solutions and reviews, and shall reset in-memory changes on reload in FYP-I. | Must | All | Prototype scope |
| FR-047 | The system shall use only invented question, mark-scheme and figure content in CAIE style, and shall label simulated marking, scanning and coaching as prototype samples. | Must | All | BR-10, BR-12 |

---

# 5. Non-Functional Requirements

Each requirement below is measurable or verifiable. Thresholds marked **(FYP-II)** apply to the planned server-backed release; the FYP-I prototype is verified against the same user-facing threshold where the browser permits.

## 5.1 Performance Requirements

### Table 2: Performance requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-001 | The single-file prototype shall become interactive within 2 seconds on a 10 Mbps desktop connection and within 5 seconds on a throttled mobile connection. | Lighthouse/Chrome performance trace on a cold cache; record first contentful paint and time to interactive. | Must |
| NFR-002 | Switching between screens and question tabs shall complete within 150 ms on a mid-range phone, without a full page reload. | Browser performance marks around route render; 20 repetitions; report median and 95th percentile. | Must |
| NFR-003 | The production build artifact shall not exceed 1 MB uncompressed. | `build.mjs` reports the byte size; static check fails above the limit. | Should |
| NFR-004 | A sample pseudocode program shall run to completion or stop at the safety limit within 1 second, and the runner shall abort after 400,000 steps, 60 nested calls or 200 output lines. | Unit tests with known programs and deliberate infinite loops; measure elapsed time. | Must |
| NFR-005 | No core screen shall produce page-level horizontal scrolling at viewport widths from 360 to 1440 CSS pixels. | Browser audit at 360, 430, 768, 1024 and 1440 px; assert `scrollWidth <= clientWidth`. | Must |

## 5.2 Safety Requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-006 | The system shall not lose an in-progress answer or scan result when the student switches question tabs, and shall offer retry after a failed submission. | Manual scenario: type, attach, scan, switch all tabs, return; compare draft; simulate failure. | Must |
| NFR-007 | Uploaded files shall remain in the browser in FYP-I, and the interface shall state that no file is read or uploaded. | Network panel shows no upload request; inspect copy; browser audit. | Must |
| NFR-008 | Destructive actions (reset code, sign out with unsaved changes, reject a question) shall require confirmation or retain a recoverable copy, and every main list shall provide empty and error states. | Manual test of each action; static check that each list state exists. | Should |

## 5.3 Security Requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-009 | In FYP-II, passwords shall be stored only as Argon2id (or equivalent) hashes, sessions shall use short-lived signed tokens, and no credential shall be logged. | Code review of the auth module; database inspection; log inspection. | Must (FYP-II) |
| NFR-010 | The system shall enforce role-based authorisation on every server endpoint, not only in the interface. | API tests: call each endpoint with each role and with no session; expect 401/403. | Must (FYP-II) |
| NFR-011 | All production traffic shall use HTTPS with TLS 1.2 or later; HSTS shall be enabled. | TLS scan; response-header inspection. | Must (FYP-II) |
| NFR-012 | The system shall validate input at the boundary and encode output so that user text cannot execute as markup; the FYP-II service shall additionally apply a Content Security Policy and run user code only in the isolated interpreter. | Fuzz/validation tests; XSS payload tests in comments and profile; CSP header check in FYP-II. | Must |
| NFR-013 | Reviewer decisions and teacher shares shall be recorded in an append-only audit log with actor, action, target and UTC timestamp. | Query the audit table after representative actions; verify entries cannot be edited by the actor. | Should (FYP-II) |
| NFR-014 | The system shall collect only the personal data needed for the service, obtain consent at registration, allow the user to request export and deletion, and never publish a student's email or full name. | Data inventory; registration flow inspection; privacy-policy checklist; deletion test. | Must (FYP-II) |

## 5.4 Reliability and Availability

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-015 | The production service shall be available for at least 99.5% of each calendar month, excluding announced maintenance. | Uptime monitor; monthly report. | Should (FYP-II) |
| NFR-016 | The production data store shall be backed up daily, with a recovery point objective of 24 hours and a recovery time objective of 4 hours; a restore shall be tested before release. | Restore drill from a backup; record duration and data loss. | Should (FYP-II) |
| NFR-017 | The product shall degrade gracefully: the prototype shall remain usable offline after download, the optional font shall fall back to system fonts, and a failed request shall show a retryable error instead of a blank screen. | Offline test with the network disabled; font blocked; simulate API failure. | Must |

## 5.5 Usability Requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-018 | The interface shall meet WCAG 2.1 Level AA for the core student, teacher and reviewer flows: 4.5:1 text contrast, keyboard operation, visible focus, labelled controls, 44 px touch targets, text alternatives and reduced-motion support. | Automated axe scan plus manual keyboard and screen-reader checks on the core flows; record defects. | Must |
| NFR-019 | The layout shall be usable from 360 CSS pixels upward, with the primary navigation reachable without horizontal scrolling and the bottom tab bar visible on phones. | Browser audit at the widths in NFR-005; visual inspection on a physical phone. | Must |
| NFR-020 | At least 90% of participants (minimum 8) shall complete the core tasks — find a topic, submit an attempt, read the result, open a solution, open Progress — without assistance, and the System Usability Scale score shall be at least 75. | Moderated usability test with task success log and SUS questionnaire; report per task. | Should |
| NFR-021 | Every screen shall use the shared design tokens and components; no component shall contain a raw colour value, a gradient or a corner radius other than the documented exceptions. | Static verification script scans CSS and markup for raw hex, gradients and radius values. | Must |
| NFR-022 | Student and teacher copy shall be honest about simulated behaviour, shall not use "generated", "AI-generated" or "Generate", and shall not claim to have read a file or called a model when it has not. | Copy audit in the verification script and manual review of every student/teacher screen. | Must |

## 5.6 Maintainability, Portability and Scalability

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-023 | The source shall be split into documented modules and assembled by one reproducible build; static verification and syntax checks shall pass with zero errors before release. | Run `node scripts/verify.mjs`, `node --check` on each source file and `node build.mjs`; compare artifact hash across two builds. | Must |
| NFR-024 | The product shall support the current and previous major versions of Chrome, Edge, Firefox and Safari, and shall remain usable without the optional web font. | Cross-browser smoke test of every route; font-blocked test. | Must |
| NFR-025 | The FYP-II architecture shall support at least 10,000 registered users, 100 concurrent active users, and a p95 API response time below 500 ms for catalogue and attempt reads. | Load test with seeded data at 100 concurrent users; measure p95 per endpoint. | Should (FYP-II) |

---

# 6. Data Requirements

The detailed relational design, keys and column types are in SDS §5.1. This section states the data the system stores or processes.

| Data entity | Description | Key attributes |
| --- | --- | --- |
| User | A student, teacher or reviewer with one role. | user ID, email, password hash, display name, role, status, consent date. |
| Subject | A CAIE syllabus area offered by the catalogue. | subject ID, code (9618/9702), name, description, active flag. |
| Topic | A syllabus topic within one subject. | topic ID, subject ID, name, description, order. |
| Question | An invented exam-style question with a mark scheme and optional figure. | question ID, subject, topic, kind, source, year, paper, marks, difficulty, stem, status. |
| Mark-scheme point | One credit-worthy statement for a question. | point ID, question ID, order, text, marks. |
| Question appearance | A past-paper appearance of a question. | question ID, year, paper, session, variant. |
| Attempt | One submission by one student for one question. | attempt ID, user, question, answer text, attachment, awarded, total, feedback, timestamps. |
| Attempt point | Whether one mark-scheme point was awarded in an attempt. | attempt ID, point ID, awarded flag. |
| Solution | A student-authored worked solution for a question. | solution ID, question, author, body, code, counts, created time. |
| Solution comment | A comment or reply on a solution. | comment ID, solution, author, parent comment, body, created time. |
| Solution like | One student's like of one solution. | solution ID, user ID, created time. |
| Question discussion | A question-level discussion post. | post ID, question, author, body, created time. |
| Class | A teaching group owned by a teacher, with one subject. | class ID, teacher, subject, name, join code, archived flag. |
| Class membership | A student's membership of a class. | class ID, student ID, joined time. |
| Class share | A note or question set shared with a class. | share ID, class, teacher, type, note, title, created time. |
| Class share question | One question inside a question-set share. | share ID, question ID, position. |
| Teacher note | A note written by a teacher for a subject and topic. | note ID, teacher, subject, topic, title, body, created time. |
| Notification | A role- or user-specific message with a route. | notification ID, user, type, message, route, read flag, created time. |
| Review item | A question awaiting or holding a moderation decision. | review ID, question, submitter, reviewer, status, automatic check, reasons, timestamps. |
| Attachment | Metadata for an uploaded image or PDF. | attachment ID, owner, attempt or solution, original name, MIME type, size, storage key. |

**Data retention, backup and privacy.** In FYP-I no personal data is stored on a server: mock profiles, drafts, likes and comments exist in the browser session and reset on reload. FYP-II shall keep attempts and solutions for the life of the account, retain audit logs for at least 12 months, delete uploaded files within 30 days of an account deletion request, back up daily (NFR-016), and restrict access to a student's attempts to that student, their teachers in shared classes, and authorised reviewers. Uploaded files shall be private by default and served through short-lived signed URLs.

---

# 7. User Documentation

| Deliverable | Audience | Contents |
| --- | --- | --- |
| Quick-start guide (one page) | Students, teachers | How to open the prototype, switch role, browse a subject, attempt a question and find help. |
| Student guide | Students | Question hub tabs, upload and scan, solutions and discussion, study coach, progress, code and diagram workspaces. |
| Teacher guide | Teachers | Classes, class detail, question insight, student detail, sharing notes and questions. |
| Reviewer guide | Reviewers | Queue filters, automatic-check reasons, approving, editing, rejecting and publishing. |
| Maintainer guide | Future developers | Source layout, build command, verification scripts, design tokens, copy rules and how to add a question or screen. |
| In-product help | All users | Inspect-mode notes on the prototype, empty-state guidance, field hints and honest labels on simulated results. |

---

# 8. Acceptance Criteria

The system is accepted when the conditions below are met, with the evidence recorded. For FYP-I, criteria that depend on the backend are assessed as "design accepted; implementation deferred to FYP-II".

| Req. ID | Acceptance criterion | Verification method |
| --- | --- | --- |
| FR-006–FR-010 | Given a visitor, when they open Home and choose Physics then Kinematics, then they reach a question hub in three actions or fewer, and no subject is stored on the account. | Demonstration and route audit. |
| FR-011 | Given any question, when the student switches among Solve, Solutions, Discussion and Stats, then the question header stays visible and the URL identifies the tab. | Browser test and deep-link reload. |
| FR-012, FR-016, FR-017 | Given a typed answer, when the student submits, then an attempt is created, every mark-scheme point is shown as earned or missed, and the total equals the awarded sum. | System test with a seeded question. |
| FR-013, FR-014 | Given an attached image or PDF, when the student runs Scan and check, then the file name and preview are shown, the result is labelled a sample, and no network request carries the file. | Network capture and visual inspection. |
| FR-018–FR-021 | Given a question with solutions, when the student opens Solutions, likes one and comments, then the order, badge, counts and comment thread update correctly for the session. | Interaction test. |
| FR-022, FR-023 | Given a question, when the student opens Discussion or Stats, then the correct thread or statistics appear, and a practice question shows no past appearances. | Interaction test. |
| FR-024, FR-025 | Given a partly completed Solve tab, when the student opens Walk me through and returns, then the draft and help messages are unchanged, and the walkthrough can be scrubbed deterministically. | Manual scenario. |
| FR-026–FR-029 | Given a student with at least three attempted topics, when they request a revision roadmap, then the reply names the weakest topics and orders the plan by weakness. | Demonstration with seeded attempts. |
| FR-030 | Given past attempts, when the student opens Progress, then marks per topic and up to three weak topics are shown, and a weak topic opens Practice. | Interaction test. |
| FR-033–FR-035 | Given the CS workspace, when the student runs a valid program, a syntactically invalid program and an infinite loop, then output, a line-numbered error and a safe limit message appear respectively. | Unit tests plus demonstration. |
| FR-036 | Given the Physics workspace, when the student changes angle, mass and friction, then the four readouts recompute and the at-rest note appears when friction prevents sliding. | Calculation check against expected values. |
| FR-037–FR-041 | Given a teacher account, when the teacher opens a class, a question insight and a student detail, then the seeded figures are consistent across the three screens. | Cross-screen data check. |
| FR-043–FR-045 | Given a review item whose mark-scheme total mismatches the question marks, when the reviewer tries to approve, then approval is blocked with an explanation. | Negative test. |
| NFR-018, NFR-019 | Given the core flows, when audited at 360 px and with a keyboard only, then no critical accessibility violation is found and every action is reachable. | Axe scan, keyboard walkthrough and phone test. |
| NFR-021, NFR-022 | Given the built artifact, when the verification script runs, then there are no raw hex values, gradients, forbidden copy or missing list states. | `node scripts/verify.mjs`. |
| NFR-023 | Given a clean checkout, when the build is run twice, then both artifacts are identical and every route renders without a console error. | Build hash comparison and browser audit. |

---

# 9. Requirements Traceability Matrix

Status values: **Prototype** = demonstrable in FYP-I, including behaviour that is simulated and labelled as such; **Partial** = the user-facing behaviour exists but a formal production control or audit is deferred; **Planned** = specified for FYP-II; **Design** = satisfied by the architecture and verified at design review.

| Req. ID | Use case | Design reference (SDS section) | Test case ID | Status | Priority |
| --- | --- | --- | --- | --- | --- |
| FR-001 | UC-STU-01 | §5.2 AuthController; §5.5.1 S1 | TC-001 | Prototype | Must |
| FR-002 | UC-STU-01 | §5.2 AuthController; §5.5.1 S1 | TC-002 | Prototype | Must |
| FR-003 | UC-STU-01 | §5.2 RoleGuard; §5.6 | TC-003 | Prototype | Must |
| FR-004 | UC-STU-16 | §5.2 ProfileService; §5.5.1 S20 | TC-004 | Prototype | Should |
| FR-005 | UC-STU-16 | §5.2 NotificationService; §5.5.1 S16 | TC-005 | Prototype | Should |
| FR-006 | UC-STU-02 | §5.2 CatalogueService; §5.5.1 S2 | TC-006 | Prototype | Must |
| FR-007 | UC-STU-02 | CatalogueService, Router; §5.5.1 S3 | TC-007 | Prototype | Must |
| FR-008 | UC-STU-02 | CatalogueService, QuestionRepository; S4 | TC-008 | Prototype | Must |
| FR-009 | UC-STU-02, UC-STU-15 | CatalogueService, ProgressService; S3/S4/S10 | TC-009 | Prototype | Should |
| FR-010 | UC-STU-02, UC-STU-03 | Router, QuestionService; §5.3.1 | TC-010 | Prototype | Must |
| FR-011 | UC-STU-03 | QuestionHeader, QuestionTabs; S5 | TC-011 | Prototype | Must |
| FR-012 | UC-STU-03 | SolvePanel, AttemptService; S5 | TC-012 | Prototype | Must |
| FR-013 | UC-STU-04 | UploadControl, AttachmentService; S5 | TC-013 | Prototype | Should |
| FR-014 | UC-STU-04 | ScanChecker; §5.4.2 | TC-014 | Prototype | Should |
| FR-015 | UC-STU-05 | CoachEngine, QuestionHelp; §5.4.1 | TC-015 | Prototype | Should |
| FR-016 | UC-STU-03, UC-STU-06 | AttemptService, MarkingPolicy; §5.4.3 | TC-016 | Prototype | Must |
| FR-017 | UC-STU-06 | ResultScreen; S6 | TC-017 | Prototype | Must |
| FR-018 | UC-STU-07 | SolutionService; S5/S5A | TC-018 | Prototype | Must |
| FR-019 | UC-STU-07 | SolutionService.like; §5.3.2 | TC-019 | Prototype | Should |
| FR-020 | UC-STU-07 | CommentService; §5.3.2 | TC-020 | Prototype | Should |
| FR-021 | UC-STU-07 | SolutionDetailScreen; S5A | TC-021 | Prototype | Should |
| FR-022 | UC-STU-09 | DiscussionService; S5 | TC-022 | Prototype | Could |
| FR-023 | UC-STU-10 | QuestionService.stats; S5 | TC-023 | Prototype | Could |
| FR-024 | UC-STU-13 | WalkthroughPlayer; §5.3.4 | TC-024 | Prototype | Could |
| FR-025 | UC-STU-03 | DraftStore; §5.3.2 | TC-025 | Prototype | Should |
| FR-026 | UC-STU-14 | CoachEngine; S9 | TC-026 | Prototype | Should |
| FR-027 | UC-STU-14 | CoachEngine context selector; S9 | TC-027 | Prototype | Should |
| FR-028 | UC-STU-14 | CoachEngine attachment; S9 | TC-028 | Prototype | Should |
| FR-029 | UC-STU-14 | CoachEngine.roadmap, ProgressService; §5.4.4 | TC-029 | Prototype | Should |
| FR-030 | UC-STU-15 | ProgressService; S10 | TC-030 | Prototype | Should |
| FR-031 | UC-STU-17 | CommunityService; S13 | TC-031 | Prototype | Should |
| FR-032 | UC-STU-08 | SolutionService.post; S14 | TC-032 | Prototype | Should |
| FR-033 | UC-STU-11 | CodeWorkspace, Pseudo; S11 | TC-033 | Prototype | Should |
| FR-034 | UC-STU-11 | Pseudo interpreter; §5.4.1 | TC-034 | Prototype | Should |
| FR-035 | UC-STU-11 | CodeReview; §5.4.5 | TC-035 | Prototype | Should |
| FR-036 | UC-STU-12 | DiagramModel, FigureKit; §5.4.6 | TC-036 | Prototype | Should |
| FR-037 | UC-TEA-01 | ClassService; S17 | TC-037 | Prototype | Must |
| FR-038 | UC-TEA-01 | ClassService.detail; S18 | TC-038 | Prototype | Must |
| FR-039 | UC-TEA-01 | InsightService; S18A | TC-039 | Prototype | Must |
| FR-040 | UC-TEA-01 | InsightService.student; S18B | TC-040 | Prototype | Should |
| FR-041 | UC-TEA-02 | ShareService; S19 | TC-041 | Prototype | Should |
| FR-042 | UC-STU-02 | TeacherNoteService; S15 | TC-042 | Prototype | Should |
| FR-043 | UC-REV-01 | ReviewService.queue; S7 | TC-043 | Prototype | Should |
| FR-044 | UC-REV-01 | ReviewService.decide; S8 | TC-044 | Prototype | Should |
| FR-045 | UC-REV-01 | ReviewService validation; §5.4.3 | TC-045 | Design | Should |
| FR-046 | All | MockRepository; §5.2 | TC-046 | Prototype | Must |
| FR-047 | All | ContentPolicy, label components; §5.6 | TC-047 | Prototype | Must |
| NFR-001 | All | Build pipeline; §3.4 | TC-NFR-001 | Prototype | Must |
| NFR-002 | All | Router; §5.2 | TC-NFR-002 | Prototype | Must |
| NFR-003 | All | Build pipeline; §3.4 | TC-NFR-003 | Prototype | Should |
| NFR-004 | UC-STU-11 | Pseudo safety limits; §5.4.1 | TC-NFR-004 | Prototype | Must |
| NFR-005 | All | Responsive layout; §5.5.1 | TC-NFR-005 | Prototype | Must |
| NFR-006 | UC-STU-03 | DraftStore, AttemptService; §5.3.2 | TC-NFR-006 | Prototype | Must |
| NFR-007 | UC-STU-04 | UploadControl; §5.6 | TC-NFR-007 | Prototype | Must |
| NFR-008 | All | Confirmation, list states; §5.5.1 | TC-NFR-008 | Prototype | Should |
| NFR-009 | UC-STU-01 | Auth service; §5.6 | TC-NFR-009 | Planned | Must |
| NFR-010 | UC-STU-01 | RoleGuard, API middleware; §5.6 | TC-NFR-010 | Design | Must |
| NFR-011 | All | Deployment; §3.3 | TC-NFR-011 | Planned | Must |
| NFR-012 | All | Validation, output encoding, CSP, interpreter sandbox; §5.6 | TC-NFR-012 | Partial | Must |
| NFR-013 | UC-REV-01, UC-TEA-02 | Audit service; §5.6 | TC-NFR-013 | Planned | Should |
| NFR-014 | UC-STU-16 | Privacy controls; §5.6 | TC-NFR-014 | Planned | Must |
| NFR-015 | All | Deployment; §3.3 | TC-NFR-015 | Planned | Should |
| NFR-016 | All | Backup plan; §3.3 | TC-NFR-016 | Planned | Should |
| NFR-017 | All | Offline build, error states; §3.3/§5.5.1 | TC-NFR-017 | Prototype | Must |
| NFR-018 | All | Design system, accessibility rules; §5.5.1 | TC-NFR-018 | Partial | Must |
| NFR-019 | All | Responsive rules; §5.5.1 | TC-NFR-019 | Prototype | Must |
| NFR-020 | All | Usability test plan; §7 | TC-NFR-020 | Planned | Should |
| NFR-021 | All | Design tokens; §5.5.1 | TC-NFR-021 | Prototype | Must |
| NFR-022 | All | Copy policy; §5.6 | TC-NFR-022 | Prototype | Must |
| NFR-023 | All | Module layout, build and verify; §3.4/§7 | TC-NFR-023 | Prototype | Must |
| NFR-024 | All | Browser support; §2.9 | TC-NFR-024 | Partial | Must |
| NFR-025 | All | Scalability design; §3.3 | TC-NFR-025 | Planned | Should |

---

# References

[1] IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*, IEEE, 1998.

[2] IEEE Std 1016-2009, *IEEE Standard for Information Technology — Systems Design — Software Design Descriptions*, IEEE, 2009.

[3] ISO/IEC 25010:2011, *Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — System and software quality models*, ISO, 2011.

[4] W3C, "Web Content Accessibility Guidelines (WCAG) 2.1," W3C Recommendation, June 2018. [Online]. Available: https://www.w3.org/TR/WCAG21/

[5] Cambridge Assessment International Education, "Cambridge International AS & A Level Computer Science (9618)," syllabus page. [Online]. Available: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/

[6] Cambridge Assessment International Education, "Cambridge International AS & A Level Physics (9702)," syllabus page. [Online]. Available: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/

[7] OWASP Foundation, "OWASP Application Security Verification Standard 4.0.3," 2021. [Online]. Available: https://owasp.org/www-project-application-security-verification-standard/

[8] J. Nielsen, *Usability Engineering*, San Francisco, CA, USA: Morgan Kaufmann, 1993.

[9] Excelerate project repository, "README, handoff and revision specification," 2026. [Online]. Available: https://github.com/shareeqq/excelerate

---

# Appendices

## Appendix A — Open Issues and TBD List

| Issue # | Open issue / TBD | Owner | Due date |
| --- | --- | --- | --- |
| 1 | Confirm the official project code with the department; current value is provisional. | Shareeq Rashid | Before final submission |
| 2 | Select the FYP-II backend stack and hosting provider. | Project team | Start of FYP-II |
| 3 | Decide whether OCR and marking use a commercial API or an open model, and record the data-processing terms. | Project team + supervisor | FYP-II design phase |
| 4 | Confirm CAIE content licensing position before any real paper is imported. | Supervisor | Before content import |
| 5 | Recruit 8–12 pilot students and obtain consent for the usability test (NFR-020). | Project team | FYP-II evaluation |
| 6 | Agree the retention period for uploaded working with the institution. | Supervisor | FYP-II design phase |
| 7 | Confirm whether reviewer accounts are created by an administrator or by invitation. | Project team | FYP-II design phase |
| 8 | Validate the 9618 pseudocode subset against the current syllabus and a subject teacher. | Arham Alvi | Before final demonstration |

## Appendix B — Assumptions Behind the Requirements

- The prototype demonstrates the product model; it does not claim production security, persistence or marking accuracy.
- All counts in the prototype (questions, topics, classes) are seeded sample data, not live totals.
- The mark-scheme point model assumes one point can carry one or more marks; the prototype currently uses one mark per point.
- The teacher analytics in FYP-I use seeded attempt data; they become live only when attempts are persisted in FYP-II.



