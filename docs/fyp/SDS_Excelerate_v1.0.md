# Software Design Specification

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

## Document Information

| Field | Value |
| --- | --- |
| Customer | FAST School of Computing, NUCES Karachi Campus (academic project) |
| Project | Excelerate: A Subject-Centric CAIE Examination Preparation Platform |
| Document | Software Design Specification |
| Document version | 1.0 |
| Related SRS version | 1.0 |
| Status | Draft for supervisor review |
| Author(s) | Shareeq Rashid, Arham Alvi, Shahzad Hussain |
| Approver(s) | Sobia Iftikhar |
| Issue date | 30/11/2026 |
| Document location | https://github.com/shareeqq/excelerate/tree/main/docs/fyp |

## Document History

| Version | Name of person | Date | Description of change |
| --- | --- | --- | --- |
| 1.0 | Shareeq Rashid, Arham Alvi, Shahzad Hussain | 30/11/26 | Document created from SRS 1.0, the Phase 0–5 prototype, the approved revision and the post-review implementation. |
|  |  |  |  |
|  |  |  |  |

## Document Sign-Off

| Version | Sign-off authority | Signature | Sign-off date |
| --- | --- | --- | --- |
| 1.0 | Supervisor |  |  |
|  |  |  |  |

## Definitions, Acronyms and Abbreviations

| Term | Description |
| --- | --- |
| SDS | Software Design Specification |
| SRS | Software Requirements Specification |
| CAIE | Cambridge Assessment International Education |
| 9618 / 9702 | CAIE Computer Science / Physics syllabus codes |
| UML | Unified Modeling Language, version 2.x |
| DFD | Data-flow diagram |
| ER | Entity–relationship |
| RBAC | Role-based access control |
| SPA | Single-page application |
| DOM | Document Object Model |
| SVG | Scalable Vector Graphics |
| API | Application programming interface |
| JSON | JavaScript Object Notation |
| OIDC | OpenID Connect |
| CSP | Content Security Policy |
| TTL | Time to live |
| P95 | 95th percentile |
| RPO / RTO | Recovery point objective / recovery time objective |
| MVP | Minimum viable product |

## Table of Contents

1. Introduction
   1.1 Purpose of Document
   1.2 Intended Audience
   1.3 Project Overview
   1.4 Scope of the Design
   1.5 Document Conventions and References
2. Design Considerations
   2.1 Assumptions and Dependencies
   2.2 Design Constraints
   2.3 Design Goals and Principles
   2.4 Risks and Volatile Areas
3. System Architecture
   3.1 System Level Architecture
   3.2 Software Architecture
   3.3 Deployment Architecture
   3.4 Technology Stack
4. Design Strategy
5. Detailed System Design
   5.1 Database Design
   5.2 Class and Component Design
   5.3 Application Design
   5.4 Domain-Specific and Algorithmic Design
   5.5 Interface Design
   5.6 Security Design
6. Requirements-to-Design Traceability
7. Test Considerations
References
Appendices

---

# 1. Introduction

## 1.1 Purpose of Document

This SDS describes how **Excelerate** is designed to satisfy SRS version 1.0. It defines the system's decomposition, the responsibilities and interfaces of its components, the data model, the application behaviour, the algorithms that are not routine, the interface design and the security design. It is written for the development team as the implementation baseline, for testers as the source of integration and system tests, and for the supervisor and evaluation committee as the technical evidence that every requirement has a design home.

The document covers both the delivered FYP-I prototype and the FYP-II target architecture. The prototype is a static, single-file client application; the target replaces mock repositories with services. The design deliberately keeps the same component boundaries so that the prototype is a genuine architectural slice, not a throwaway mock-up.

## 1.2 Intended Audience

| Audience | Use of this document |
| --- | --- |
| Supervisor / co-supervisor | Review the design's rigour, traceability and feasibility; approve the baseline. |
| Project team | Implement screens, services, data structures and algorithms exactly as specified; use the interfaces as contracts. |
| Testers | Derive integration, system and acceptance tests from the sequence, state and activity descriptions. |
| Evaluation committee | Assess whether the design covers the SRS and whether the architecture is defensible. |
| Future maintainers | Understand why the code is structured as it is and where to add a backend or a new subject. |

## 1.3 Project Overview

Excelerate is a subject-centric exam-preparation platform for CAIE A Level Computer Science (9618) and Physics (9702). A student browses an open subject catalogue, opens a question hub, attempts the question, receives mark-scheme-level feedback, compares solutions, discusses the question, and sees how often it has appeared. A study coach supports planning, and subject workspaces provide a pseudocode runner and an adjustable force diagram. Teachers run classes, inspect question-level performance and share material; reviewers moderate the question bank. The SRS (§2) defines the problem and scope; this document defines the design that realises it.

## 1.4 Scope of the Design

- **Covered:** the complete FYP-I prototype — shell, routing, design system, all 23 screens, the mock data model, the question hub, the deterministic scan checker, the study coach, progress, the pseudocode interpreter and code review, the figure/diagram model, the walkthrough player, teacher analytics and reviewer workflow.
- **Covered as target design:** the FYP-II service boundaries, relational schema, REST interface, authentication, authorisation, upload pipeline, persistence and deployment.
- **Deferred:** real OCR, semantic marking, live model inference, native applications, payment, live CAIE content ingestion and full 9618 language coverage. Each deferral is noted where it affects a component.
- **Explicitly out of design scope:** school MIS integration, video infrastructure, proctoring and certification.

## 1.5 Document Conventions and References

- **Notation:** UML 2.5 for use-case, class, sequence, state and activity diagrams; Yourdon–DeMarco notation for DFDs; crow's-foot notation for the ER diagram. Diagrams are specified textually in this version so they can be drawn consistently in a diagramming tool; every figure has a number, a caption and a description of its elements.
- **Naming:** components use PascalCase (`QuestionService`); routes use lower-case kebab segments (`/question/<id>/solutions`); data entities use snake_case tables (`mark_scheme_point`); requirement IDs match the SRS exactly.
- **Layers:** presentation, application, domain, data. A component may only call the layer below it, except that presentation may read view-ready selectors from the domain.
- **References:** SRS 1.0, IEEE 1016-2009, IEEE 830-1998, the CAIE 9618 and 9702 syllabi, WCAG 2.1 and the project repository. Full citations are at the end.
- **Status words:** *current* means implemented in the FYP-I prototype; *planned* means specified for FYP-II; *design-only* means the interface exists in this document but has no implementation yet.

---

# 2. Design Considerations

## 2.1 Assumptions and Dependencies

### Design assumptions

- DA-1: The prototype remains a single self-contained HTML file; source may be split, but the delivered artifact inlines CSS, data and code.
- DA-2: The browser provides `localStorage`, the File API, object URLs and inline SVG. No other browser extension is required.
- DA-3: Mock data is sufficient to demonstrate every state, including empty, loading and error states.
- DA-4: The mark-scheme model is an ordered list of short points, each worth one or more marks; a question's points sum to its total marks.
- DA-5: A question's figure is represented by a semantic builder name and parameters, not by a stored bitmap, so figures stay crisp and theme-aware.
- DA-6: Walkthroughs are authored as captions plus annotation shapes; no recording or inference is involved.
- DA-7: The pseudocode runner is a teaching interpreter for the documented subset, not a compiler or a full language runtime.
- DA-8: FYP-II can host the same client as a static SPA and add an API without changing routes or screen contracts.
- DA-9: A student's uploaded file is untrusted input; in FYP-I it is never read, parsed or transmitted.
- DA-10: The product's content is invented; no CAIE text, figure or mark scheme is reproduced.

### Dependencies

| ID | Dependency | Design impact | Failure handling |
| --- | --- | --- | --- |
| DD-1 | Modern evergreen browser | ES2020 syntax, CSS custom properties, SVG, File API. | Feature-detect optional APIs; core flow works without preview. |
| DD-2 | GitHub Pages | Static hosting of the single file and docs. | The file also runs from disk. |
| DD-3 | Node.js (build only) | `build.mjs`, `verify.mjs`, browser audit. | Build is reproducible; no runtime dependency. |
| DD-4 | Optional Google Fonts (Inter) | Typography. | Falls back to system font stack offline. |
| DD-5 (planned) | OIDC identity provider | Authentication and role claims. | Sign-in shows retryable error; no partial account. |
| DD-6 (planned) | PostgreSQL | Durable entity storage. | API returns 503; client keeps draft. |
| DD-7 (planned) | S3-compatible object storage | Uploaded working and attachments. | Upload shows retry; attempt can be submitted without file. |
| DD-8 (planned) | OCR / marking service | Text extraction and point-level evaluation. | Fall back to manual marking queue; label result as unverified. |
| DD-9 (planned) | Study-coach model | Planning and method guidance. | Fall back to the authored prompt library. |

## 2.2 Design Constraints

| ID | Constraint | Source | Design response |
| --- | --- | --- | --- |
| DC-1 | No framework, bundler or runtime dependency. | NFR-023, project constraint | Vanilla modules, one build script, no npm runtime. |
| DC-2 | Single self-contained artifact ≤ 1 MB. | NFR-003 | Inline CSS/data/code; SVG generated at runtime; no bitmap assets in the app. |
| DC-3 | No backend in FYP-I. | SRS §2.5 | Repository interface with a mock implementation; in-memory state. |
| DC-4 | Hash routing. | File-open requirement | Router parses `location.hash`; every screen is addressable. |
| DC-5 | Mobile-first from 360 px; 430 px preview frame. | NFR-005, NFR-019 | Fluid layout, bottom tab bar, contained scrolling, no page-level overflow. |
| DC-6 | WCAG 2.1 AA. | NFR-018 | Semantic landmarks, labelled controls, focus styles, contrast tokens, reduced motion. |
| DC-7 | Warm token-only visual system. | NFR-021 | CSS custom properties; no raw hex in components; 2 px radius. |
| DC-8 | Invented content only. | BR-12 | Content policy enforced by review and verification copy checks. |
| DC-9 | Honest simulation labels. | BR-10 | Every simulated result carries a "sample" label and a plain-language limit. |
| DC-10 | Fixed semester timeline. | Project plan | Scope frozen at the approved revision; planned work isolated behind interfaces. |

## 2.3 Design Goals and Principles

| Quality goal | Priority | How the design supports it |
| --- | --- | --- |
| Usability | 1 | One question hub with stable header; mobile-first layout; plain-language feedback; every state designed. |
| Traceability and honesty | 2 | Every displayed mark maps to a named mark-scheme point; simulated results are labelled; requirements trace to components. |
| Maintainability | 3 | Layer boundaries, small services, one data module, tokens, verification script; no framework magic. |
| Performance | 4 | Single file, no network, local rendering, route-level render under 150 ms, capped interpreter. |
| Accessibility | 5 | Semantic HTML, keyboard paths, focus states, contrast tokens, reduced-motion handling. |
| Security | 6 | Role separation, no file transmission, output escaping, CSP-ready build, least privilege in planned API. |
| Portability | 7 | Any evergreen browser, Windows/macOS/Linux, static hosting or local file. |
| Extensibility | 8 | Repository interfaces, subject registry, builder-based figures, route-driven screens. |

**Design principles.**

1. **The question is the unit.** Every student feature attaches to a question, its mark scheme or an attempt.
2. **Separate what is real from what is simulated.** The interface and the data model distinguish authored content, deterministic local logic and planned services.
3. **Route owns state that must survive.** Each hub tab is a route; session-critical draft state lives in the draft store, not in the DOM.
4. **One source of truth per fact.** A mark-scheme point is defined once; result, insight and scan all read the same point list.
5. **Progressive replacement.** The mock repository and the API repository implement the same interface, so FYP-II swaps the adapter, not the screens.

## 2.4 Risks and Volatile Areas

| Risk / volatile area | Impact | Design mitigation |
| --- | --- | --- |
| Backend integration changes data shapes | H | Repository interfaces and view models isolate screens from transport; SRS/SDS define canonical entities now. |
| Real marking/OCR accuracy is lower than expected | H | Point-level results are always shown with confidence and a human override; prototype labels results as samples. |
| CAIE copyright or licensing challenge | H | Invented content; no paper reproduction; a content policy and review gate; licensing decision recorded as an open issue. |
| Study-coach model produces unsafe or complete answers | H | Coach is constrained to method/planning; guardrails, refusal path and teacher visibility; prototype uses canned replies. |
| Single-file artifact grows past budget | M | No bitmap assets; SVG builders; build reports size and fails above 1 MB. |
| Pseudocode interpreter diverges from 9618 | M | Documented subset, syllabus cross-check, unit tests for each construct, clear error messages. |
| Browser differences in file/object URL handling | M | Feature detection; graceful fallback to file name only; no file read required. |
| Student data privacy incident in FYP-II | H | Data minimisation, consent, encryption, retention, role-scoped queries, audit log. |
| Scope creep into a full LMS | M | Explicit out-of-scope list; supervisor change control; deferred features recorded. |
| Seeded analytics mistaken for real evidence | M | Seed data labelled in documentation; screens state that data is sample; FYP-II replaces it. |

---

# 3. System Architecture

## 3.1 System Level Architecture

Excelerate is partitioned into a **client application** and, in the target, **platform services**. The client owns presentation, interaction state and local deterministic logic. Services own identity, persistence, uploads, moderation and any model-based capability. The FYP-I client contains an in-process mock repository where the service adapters will later sit.

**Figure 1 — System-level architecture (component/package diagram).** The diagram shall show:

- **Package `Client`** containing:
  - `App Shell & Router` — owns the document shell, hash routing, role-based navigation and screen mounting.
  - `Design System` — tokens, primitives (button, field, card, badge, tabs, modal, toast, list states) and layout.
  - `Student Screens` — Home, Topics, Topic, Question Hub, Result, Progress, Study Coach, Community, Notes, Notifications, Profile.
  - `Teacher Screens` — Dashboard, Classes, Class Detail, Question Insight, Student Detail, Share.
  - `Reviewer Screens` — Queue, Review Detail.
  - `Domain Services` — Catalogue, Question, Attempt & Result, Scan Checker, Coach, Solutions & Comments, Progress, Class & Insight, Notification, Review.
  - `Subject Tools` — Pseudocode Interpreter, Code Review, Figure Kit, Diagram Model, Walkthrough Player, Ink Annotations.
  - `State & Draft Store` — session state, per-question drafts, in-memory mutations.
  - `Repository Interface` — contracts for catalogue, questions, attempts, solutions, classes, notifications and reviews.
  - `Mock Repository` — the FYP-I implementation seeded from `data.js` and `localStorage`.
- **Package `Platform Services (planned)`** containing `Identity`, `Application API`, `PostgreSQL`, `Object Storage`, `OCR/Marking`, `Study-Coach Model`.
- **Interfaces:** the client calls the repository interface; in FYP-I the binding is local, in FYP-II it is an HTTPS adapter. The client never calls the database or storage directly.
- **External actors** Student, Teacher and Reviewer attach to the Client package; the optional font and static host are supporting nodes.

| Component | Responsibility | Interfaces |
| --- | --- | --- |
| App Shell & Router | Document chrome, tab bar/side rail, route parsing, screen mounting, role guard. | `Router.parse(hash)`, `Router.navigate(route)`, `render()`. |
| Design System | Tokens, components, states, responsive and accessibility rules. | CSS classes and component template helpers. |
| Student Screens | Student journeys and view composition. | Read domain services; dispatch user intents. |
| Teacher Screens | Class monitoring and sharing. | `ClassService`, `ShareService`, `InsightService`. |
| Reviewer Screens | Moderation queue and decisions. | `ReviewService`. |
| Domain Services | Business rules, selectors and orchestration. | Repository interface; pure functions where possible. |
| Subject Tools | Subject-specific computation and rendering. | `Pseudo.run`, `CodeReview.review`, `Figures.render`, `DiagramModel.compute`, `Player`. |
| State & Draft Store | Session state and per-question drafts. | `AppState.get/set/persist`, `DraftStore.get/patch/clear`. |
| Repository Interface | Stable contracts for data access. | Async or sync methods returning domain objects. |
| Mock Repository | Seeded data, session mutations, reset on reload. | Implements repository interface. |
| Platform Services (planned) | Identity, persistence, files, marking, coach. | HTTPS/JSON; object storage; OIDC. |

## 3.2 Software Architecture

The client uses a **layered, route-driven architecture** with a unidirectional data flow:

1. **Presentation layer** — screen templates and shared components. It reads view-ready data and renders HTML; it does not compute marks or mutate repositories.
2. **Application layer** — router, screen controllers, event wiring and the draft store. It translates user intents into service calls and chooses the next route.
3. **Domain layer** — pure business logic: mark-scheme evaluation, scan estimate, weak-topic ranking, class insight, review validation, interpreter and diagram calculations.
4. **Data layer** — repository interface, mock repository and (planned) HTTP repository. The mock repository is seeded from `data.js`; session mutations live in memory.

**Figure 2 — Layered software architecture.** The diagram shall show four horizontal layers stacked top to bottom: *Presentation* (screens, components, tokens), *Application* (router, controllers, draft store), *Domain* (services, policies, algorithms), *Data* (repository interface, mock repository, HTTP adapter). Downward arrows are calls; a dashed upward arrow from Data to Domain represents returned domain objects. A side box marks *Browser APIs* (localStorage, File API, SVG) attached to the Data layer, and a dashed side box marks *Platform Services (planned)* attached to the HTTP adapter. The rule "no layer skips a layer" is printed as a note.

| Layer | Contains | May call | Must not |
| --- | --- | --- | --- |
| Presentation | Screen templates, shared components, tokens | Application (events), Domain selectors (read-only view models) | Repository directly, `fetch`, `localStorage` |
| Application | Router, controllers, draft store, state | Domain services, repository interface | Render markup directly except through components |
| Domain | Services, policies, algorithms, validators | Repository interface, pure helpers | DOM, browser storage, network |
| Data | Mock repository, HTTP adapter, storage adapter | Browser APIs, network | Business decisions or presentation strings |

**Communication rules.** The router parses the hash into a route descriptor and calls one screen function. The screen composes components from view models. Event handlers call a controller method, which calls a domain service. The service reads or writes through the repository and returns a result object; the controller updates state and navigates or re-renders. Domain services are synchronous in FYP-I; the interface is written so an adapter can return a promise in FYP-II without changing call sites (controllers `await` uniformly or the mock resolves immediately).

## 3.3 Deployment Architecture

**Current (FYP-I).** One static artifact, `excelerate.html`, is published by GitHub Pages and can also be opened from disk. Everything executes in the student's, teacher's or reviewer's browser. There is no application server. `localStorage` holds prototype preferences and session state; uploads never leave the browser. The only optional network request is the Google Fonts stylesheet/font.

**Target (FYP-II).** A static SPA is served from a CDN. The SPA calls an application API over HTTPS. The API reads and writes PostgreSQL, stores files in S3-compatible object storage through short-lived signed URLs, validates sessions with the identity provider, and calls OCR/marking and coach services through private, rate-limited adapters. A reverse proxy terminates TLS and sets security headers.

**Figure 3 — Deployment diagram.** The diagram shall show:

- **Device nodes:** `Student Device` (browser running the SPA), `Teacher Device`, `Reviewer Device`.
- **Execution environment:** `Browser` inside each device, containing `Excelerate SPA` and `localStorage`; the student device additionally shows `File Picker` and a local `Object URL`.
- **Hosting node:** `Static Host / CDN` serving `excelerate.html` and assets over HTTPS.
- **Application node:** `API Server` behind `Reverse Proxy (TLS, CSP, rate limit)`; the API contains `Auth Adapter`, `Attempt Service`, `Content Service`, `Class Service`, `Review Service`.
- **Data nodes:** `PostgreSQL` (primary + daily backup) and `Object Storage` (private bucket, signed URLs).
- **External services:** `Identity Provider`, `OCR/Marking Service`, `Study-Coach Model`, each connected by HTTPS with a dashed "planned/optional" line.
- **Protocol labels:** HTTPS on all external links; SQL on the private network; object-store API over HTTPS.

## 3.4 Technology Stack

| Layer / purpose | Technology | Version | Justification |
| --- | --- | --- | --- |
| Markup | HTML5 | Living Standard | Semantic structure, native form controls, accessibility. |
| Styling | CSS3 with custom properties | Living Standard | Token-driven theming, responsive layout, no preprocessor or build step. |
| Client language | JavaScript (ES2020) | ES2020 | Runs everywhere without transpilation; no framework overhead. |
| UI architecture | Route-driven vanilla SPA | Project-specific | Small team, single artifact, full control, easy inspection. |
| Figures | Inline SVG generated by a builder kit | SVG 1.1/2 | Crisp, theme-aware, self-contained, no chart library. |
| Icons | Inline SVG / system glyphs | — | No icon-font dependency. |
| Fonts | Inter via Google Fonts (optional) | Current | Readable UI type; system fallback offline. |
| Client storage | Web Storage (`localStorage`) | Web Storage API | Prototype preferences and session draft survival; no personal data. |
| Build | Node.js + `build.mjs` | Node 20 LTS+ | Inlines CSS/data/code into one file; reproducible. |
| Verification | Node scripts, headless Chrome/Edge | Project scripts | Static checks, route audit, screenshots; no test framework dependency. |
| Hosting | GitHub Pages | Current | Free HTTPS static hosting for the public prototype. |
| API (planned) | Node.js REST service (Express or Fastify) | Node 20 LTS+ | Same language as the client, small operational footprint. |
| Database (planned) | PostgreSQL | 16+ | Relational integrity for mark schemes, attempts and classes; JSONB for reasons. |
| Object storage (planned) | S3-compatible private bucket | — | Durable uploads with signed access. |
| Auth (planned) | OIDC provider | OAuth 2.0 / OIDC | Delegated identity, MFA, short-lived sessions. |
| OCR / marking (planned) | Selected in FYP-II | — | Point-level evaluation with human override. |
| Coach (planned) | Guardrailed model adapter | — | Planning and method guidance with refusal path. |

---

# 4. Design Strategy

| Decision area | Decision and reasoning | Trade-off |
| --- | --- | --- |
| Future extension / enhancement | Subject registry and topic data drive the catalogue; a new subject is data plus optional figure builders. New hub tabs are routes plus a panel component. Repository interfaces let FYP-II swap mock for HTTP without screen changes. | Slight indirection in the data layer; more files than a single script. |
| Reuse | Browser platform APIs, inline SVG, no third-party runtime. The design system reuses one set of tokens and components across all roles. The mark-scheme point list is reused by result, scan, insight, templates and review. | No ready-made chart or editor library; some custom code. |
| User interface paradigm | Mobile-first responsive web. Bottom tab bar on phones, side rail on wide screens. One primary action per screen, plain-language feedback, designed loading/empty/error states. | Desktop layouts are simpler than a dedicated desktop app. |
| Data management | FYP-I: seeded in-memory data plus `localStorage` for preferences. FYP-II: PostgreSQL with normalised entities, object storage for files, signed URLs, daily backups. All reads go through a repository. | Mock data resets on reload; not a persistence demonstration. |
| Concurrency and synchronisation | FYP-I is single-user and local; no locking. FYP-II uses optimistic concurrency on attempts and review decisions, unique constraints for likes and memberships, and idempotency keys for writes. | Eventual consistency for notification counters. |
| Error handling and logging | Domain services return result objects (`{ok, data, error}`); controllers render inline errors or a retryable state. The interpreter returns structured errors with a line number and partial output. FYP-II adds structured server logs with request IDs and an audit log for moderation. | More explicit plumbing than throwing exceptions everywhere. |
| Security strategy | FYP-I stores no credentials and transmits no files. FYP-II delegates authentication to OIDC, enforces RBAC server-side, validates all input, encodes output, sets CSP/HSTS and keeps secrets in the server environment. | Prototype cannot demonstrate real auth; it demonstrates role separation. |
| Testing strategy | Pure domain functions are unit-testable; repository interface allows fixtures; routes are audited in a real browser; static verification enforces copy/token/build rules. | Browser audit needs a local Chrome/Edge installation. |
| Content strategy | Invented questions in CAIE style, semantic figures, authored walkthroughs, explicit sample labels. | Content volume is deliberately small. |

---

# 5. Detailed System Design

## 5.1 Database Design

### 5.1.1 ER Diagram

The FYP-I prototype stores these entities as JavaScript objects in `src/data.js` and session state. The diagram below defines the **target relational schema** for FYP-II; the prototype's object shapes are a faithful subset so that migration is mechanical.

**Figure 4 — Entity–relationship diagram.** The diagram shall show the following entities as rectangles, with primary keys underlined and foreign keys marked `(FK)`. Attributes may be abbreviated to the key and two or three representative columns; the full list is in §5.1.2. Relationships use crow's-foot notation and the cardinalities below.

| Entity | Primary key | Representative attributes |
| --- | --- | --- |
| app_user | user_id | email (U), password_hash, display_name, role, status, consent_at |
| subject | subject_id | code (U), name, active |
| topic | topic_id | subject_id (FK), name, sort_order |
| question | question_id | subject_id (FK), topic_id (FK), kind, year, paper, marks, difficulty, stem, status |
| mark_scheme_point | point_id | question_id (FK), point_order, point_text, marks |
| question_appearance | appearance_id | question_id (FK), year, paper, session, variant |
| attempt | attempt_id | user_id (FK), question_id (FK), awarded, total, status, submitted_at |
| attempt_point | (attempt_id, point_id) | awarded |
| solution | solution_id | question_id (FK), author_id (FK), body, code, like_count, created_at |
| solution_comment | comment_id | solution_id (FK), author_id (FK), parent_comment_id (FK), body |
| solution_like | (solution_id, user_id) | created_at |
| question_discussion | post_id | question_id (FK), author_id (FK), body, created_at |
| class_group | class_id | teacher_id (FK), subject_id (FK), name, join_code (U) |
| class_membership | (class_id, student_id) | joined_at |
| class_share | share_id | class_id (FK), teacher_id (FK), share_type, note_id (FK), title |
| class_share_question | (share_id, question_id) | position |
| teacher_note | note_id | teacher_id (FK), subject_id (FK), topic_id (FK), title, body |
| notification | notification_id | user_id (FK), type, message, route, is_read |
| review_item | review_id | question_id (FK), submitted_by (FK), reviewer_id (FK), status, auto_check, reasons |
| attachment | attachment_id | owner_id (FK), attempt_id (FK), original_name, mime_type, size_bytes, storage_key |

**Relationships and cardinalities.**

1. `subject` **1 — N** `topic`; `subject` **1 — N** `question`; `subject` **1 — N** `class_group`.
2. `topic` **1 — N** `question`.
3. `question` **1 — N** `mark_scheme_point`; `question` **1 — N** `question_appearance`; `question` **1 — N** `attempt`; `question` **1 — N** `solution`; `question` **1 — N** `question_discussion`; `question` **1 — N** `review_item` (one active review, historical rows retained).
4. `app_user` **1 — N** `attempt` (as student); **1 — N** `solution`; **1 — N** `solution_comment`; **1 — N** `question_discussion`; **1 — N** `solution_like`; **1 — N** `class_group` (as teacher); **1 — N** `class_membership` (as student); **1 — N** `teacher_note`; **1 — N** `notification`; **1 — N** `review_item` (as submitter and as reviewer); **1 — N** `attachment` (as owner).
5. `attempt` **1 — N** `attempt_point`; `attempt` **N — 0..1** `attachment`.
6. `solution` **1 — N** `solution_comment`; `solution` **1 — N** `solution_like`; `solution` **0..1 — N** `attachment`.
7. `solution_comment` **0..1 — N** `solution_comment` through `parent_comment_id` (self-reference for replies).
8. `class_group` **1 — N** `class_membership`; `class_group` **1 — N** `class_share`.
9. `class_share` **1 — N** `class_share_question`; `class_share` **N — 0..1** `teacher_note`.
10. `class_share_question` **N — 1** `question`.
11. `teacher_note` **N — 1** `teacher`, `subject`, `topic`; `notification` **N — 1** `app_user`; `review_item` **N — 1** `question`.

**Layout guidance for the drawing:** place `app_user` at the top centre, `subject` top left, `topic` below it, `question` centre, `mark_scheme_point` and `question_appearance` to its right, `attempt` below centre-left, `solution` below centre-right, `class_group` far right with memberships/shares, and `review_item` top right. Use one colour for content entities, another for people/classes, and a third for support tables (likes, memberships, shares).

### 5.1.2 Data Dictionary

The types below target PostgreSQL 16. Length is the declared maximum; `TEXT` is unbounded. All timestamps are stored in UTC. Every table has a primary key. Junction tables use a composite key and no surrogate key.

#### 5.1.2.1 Entity `app_user`

| Field | Value |
| --- | --- |
| Entity name | app_user |
| Alias | User, Account |
| Where used / how used | Registration, sign-in, role guard, attempt authorship, solution authorship, class ownership, notifications, review decisions. |
| Content description | One person who can sign in; exactly one role determines what the person may see and do. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| user_id | Surrogate identifier for the account. | INT | 11 | NO | Auto-increment | PK |
| email | Sign-in address, stored lowercase and unique. | VARCHAR | 254 | NO | None | UQ |
| password_hash | Argon2id hash; never the plain password. | VARCHAR | 255 | NO | None | — |
| display_name | Name shown in the interface and on posts. | VARCHAR | 80 | NO | None | — |
| role | One of student, teacher, reviewer. | VARCHAR | 16 | NO | 'student' | IDX |
| status | active, suspended or deleted. | VARCHAR | 16 | NO | 'active' | — |
| consent_at | When the user accepted the privacy terms. | TIMESTAMP | — | YES | NULL | — |
| created_at | When the account was created. | TIMESTAMP | — | NO | now() | — |
| last_login_at | Most recent successful sign-in. | TIMESTAMP | — | YES | NULL | — |

#### 5.1.2.2 Entity `subject`

| Field | Value |
| --- | --- |
| Entity name | subject |
| Alias | Syllabus area, Course |
| Where used / how used | Home catalogue, topic filter, question authoring, class creation, share filter. |
| Content description | One CAIE syllabus offered by the platform, such as Computer Science 9618 or Physics 9702. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| subject_id | Stable short identifier, e.g. `cs` or `physics`. | VARCHAR | 16 | NO | None | PK |
| code | Official syllabus code, e.g. `9618`. | CHAR | 4 | NO | None | UQ |
| name | Display name, e.g. Computer Science. | VARCHAR | 80 | NO | None | — |
| description | One-sentence catalogue description. | TEXT | — | YES | NULL | — |
| active | Whether the subject is visible in the catalogue. | BOOLEAN | 1 | NO | TRUE | — |

#### 5.1.2.3 Entity `topic`

| Field | Value |
| --- | --- |
| Entity name | topic |
| Alias | Syllabus topic, Unit |
| Where used / how used | Topic browser, topic page, question authoring, progress calculation, teacher notes. |
| Content description | One topic within a subject, such as Kinematics or Databases. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| topic_id | Stable identifier, e.g. `phy-kinematics`. | VARCHAR | 32 | NO | None | PK |
| subject_id | Subject that owns the topic. | VARCHAR | 16 | NO | None | FK |
| name | Display name. | VARCHAR | 120 | NO | None | — |
| description | Short learner-facing description. | TEXT | — | YES | NULL | — |
| sort_order | Position within the subject. | SMALLINT | 5 | NO | 0 | — |
| active | Whether the topic is visible. | BOOLEAN | 1 | NO | TRUE | — |

#### 5.1.2.4 Entity `question`

| Field | Value |
| --- | --- |
| Entity name | question |
| Alias | Item, Exam question |
| Where used / how used | Topic lists, question hub header, Solve/Stats, attempts, solutions, share, review. |
| Content description | One invented exam-style question with a stem, marks, difficulty and optional figure; its mark scheme is stored in `mark_scheme_point`. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| question_id | Stable identifier, e.g. `phy-kin-1`. | VARCHAR | 32 | NO | None | PK |
| subject_id | Subject of the question. | VARCHAR | 16 | NO | None | FK |
| topic_id | Topic of the question. | VARCHAR | 32 | NO | None | FK |
| kind | past or practice. | VARCHAR | 10 | NO | 'practice' | — |
| source_label | Human-readable source, e.g. "9702 Paper 2, 2023". | VARCHAR | 120 | NO | None | — |
| year | Examination year for a past question. | SMALLINT | 5 | YES | NULL | IDX |
| paper | Paper number for a past question. | SMALLINT | 5 | YES | NULL | — |
| marks | Total marks; must equal the sum of mark-scheme marks. | SMALLINT | 5 | NO | None | — |
| difficulty | Easy, Medium or Hard. | VARCHAR | 10 | NO | 'Medium' | — |
| stem | The question text shown to the student. | TEXT | — | NO | None | — |
| figure_key | Figure builder and parameters, stored as JSONB. | JSONB | — | YES | NULL | — |
| feedback | Overall feedback shown after an attempt. | TEXT | — | YES | NULL | — |
| status | draft, auto_checked, flagged, approved, rejected or published. | VARCHAR | 16 | NO | 'draft' | IDX |
| created_by | Author of the question. | INT | 11 | NO | None | FK |
| approved_by | Reviewer who approved it. | INT | 11 | YES | NULL | FK |
| created_at | Creation timestamp. | TIMESTAMP | — | NO | now() | — |
| updated_at | Last edit timestamp. | TIMESTAMP | — | NO | now() | — |

#### 5.1.2.5 Entity `mark_scheme_point`

| Field | Value |
| --- | --- |
| Entity name | mark_scheme_point |
| Alias | Mark point, Credit point |
| Where used / how used | Marking an attempt, scan result, result screen, question insight, review validation, template comparisons. |
| Content description | One credit-worthy statement belonging to a question, with the marks it carries and its display order. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| point_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| question_id | Question that owns the point. | VARCHAR | 32 | NO | None | FK |
| point_order | Display and evaluation order, starting at 1. | SMALLINT | 5 | NO | None | UQ* |
| point_text | The credit-worthy statement. | VARCHAR | 255 | NO | None | — |
| marks | Marks awarded when the point is met. | SMALLINT | 5 | NO | 1 | — |

\* Unique together with `question_id`.

#### 5.1.2.6 Entity `question_appearance`

| Field | Value |
| --- | --- |
| Entity name | question_appearance |
| Alias | Past-paper occurrence |
| Where used / how used | Question Stats tab, question history, reviewer comparison with a past paper. |
| Content description | One recorded appearance of a question in a past paper; a question may appear in several years, papers or variants. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| appearance_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| question_id | Question that appeared. | VARCHAR | 32 | NO | None | FK |
| year | Year of the paper. | SMALLINT | 5 | NO | None | — |
| paper | Paper number. | SMALLINT | 5 | NO | None | — |
| session | Exam session code, e.g. MJ or ON. | CHAR | 2 | YES | NULL | — |
| variant | Paper variant. | SMALLINT | 5 | YES | NULL | — |

#### 5.1.2.7 Entity `attempt`

| Field | Value |
| --- | --- |
| Entity name | attempt |
| Alias | Submission, Try |
| Where used / how used | Solve submit, result screen, progress, weak topics, teacher analytics, student detail. |
| Content description | One student's submission for one question, including the answer text, awarded mark and status. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| attempt_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| user_id | Student who attempted the question. | INT | 11 | NO | None | FK |
| question_id | Question attempted. | VARCHAR | 32 | NO | None | FK |
| answer_text | The student's typed working. | TEXT | — | YES | NULL | — |
| attachment_id | Optional uploaded working. | INT | 11 | YES | NULL | FK |
| awarded | Marks awarded, 0 to the question total. | SMALLINT | 5 | YES | NULL | — |
| total | Total marks at the time of the attempt. | SMALLINT | 5 | NO | None | — |
| feedback | Point-aware feedback shown on the result screen. | TEXT | — | YES | NULL | — |
| scan_estimate | Last scan-and-check estimate for this attempt. | SMALLINT | 5 | YES | NULL | — |
| status | draft, submitted or marked. | VARCHAR | 12 | NO | 'submitted' | IDX |
| started_at | When the attempt began. | TIMESTAMP | — | NO | now() | — |
| submitted_at | When the answer was submitted. | TIMESTAMP | — | YES | NULL | — |

#### 5.1.2.8 Entity `attempt_point`

| Field | Value |
| --- | --- |
| Entity name | attempt_point |
| Alias | Point result |
| Where used / how used | Result screen, question insight (missed-point percentages), review of marking quality. |
| Content description | Whether one mark-scheme point was awarded in one attempt. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| attempt_id | Attempt being evaluated. | INT | 11 | NO | None | PK, FK |
| point_id | Mark-scheme point evaluated. | INT | 11 | NO | None | PK, FK |
| awarded | TRUE if the point was met. | BOOLEAN | 1 | NO | FALSE | — |

#### 5.1.2.9 Entity `solution`

| Field | Value |
| --- | --- |
| Entity name | solution |
| Alias | Community solution, Worked solution |
| Where used / how used | Solutions tab, community feed, solution detail, likes, comments, Try this solution. |
| Content description | A student-authored solution for one question, optionally including pseudocode. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| solution_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| question_id | Question the solution answers. | VARCHAR | 32 | NO | None | FK |
| author_id | Student who posted it. | INT | 11 | NO | None | FK |
| snippet | One-line summary shown in lists. | VARCHAR | 255 | NO | None | — |
| body | Full worked solution. | TEXT | — | NO | None | — |
| code | Optional pseudocode shown with Try this solution. | TEXT | — | YES | NULL | — |
| like_count | Denormalised count of likes. | INT | 11 | NO | 0 | — |
| comment_count | Denormalised count of comments. | INT | 11 | NO | 0 | — |
| status | visible or hidden by moderation. | VARCHAR | 12 | NO | 'visible' | IDX |
| created_at | When posted. | TIMESTAMP | — | NO | now() | — |

#### 5.1.2.10 Entity `solution_comment`

| Field | Value |
| --- | --- |
| Entity name | solution_comment |
| Alias | Reply, Comment |
| Where used / how used | Solution detail thread, comment counts, notifications. |
| Content description | A comment on a solution, optionally a reply to another comment. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| comment_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| solution_id | Solution being discussed. | INT | 11 | NO | None | FK |
| author_id | Author of the comment. | INT | 11 | NO | None | FK |
| parent_comment_id | Parent comment for a reply; NULL for a top-level comment. | INT | 11 | YES | NULL | FK |
| body | Comment text. | TEXT | — | NO | None | — |
| status | visible or hidden. | VARCHAR | 12 | NO | 'visible' | — |
| created_at | When posted. | TIMESTAMP | — | NO | now() | — |

#### 5.1.2.11 Entity `solution_like`

| Field | Value |
| --- | --- |
| Entity name | solution_like |
| Alias | Upvote |
| Where used / how used | Solutions ordering, Top solution badge, like toggle. |
| Content description | One student's like of one solution; the composite key prevents duplicates. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| solution_id | Solution liked. | INT | 11 | NO | None | PK, FK |
| user_id | Student who liked it. | INT | 11 | NO | None | PK, FK |
| created_at | When the like was recorded. | TIMESTAMP | — | NO | now() | — |

#### 5.1.2.12 Entity `question_discussion`

| Field | Value |
| --- | --- |
| Entity name | question_discussion |
| Alias | Question thread, Discussion post |
| Where used / how used | Discussion tab, question-level moderation, notifications. |
| Content description | One message in the single question-level discussion thread, separate from solution comments. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| post_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| question_id | Question being discussed. | VARCHAR | 32 | NO | None | FK |
| author_id | Author of the post. | INT | 11 | NO | None | FK |
| body | Post text. | TEXT | — | NO | None | — |
| status | visible or hidden. | VARCHAR | 12 | NO | 'visible' | — |
| created_at | When posted. | TIMESTAMP | — | NO | now() | — |

#### 5.1.2.13 Entity `class_group`

| Field | Value |
| --- | --- |
| Entity name | class_group |
| Alias | Class, Teaching group |
| Where used / how used | Teacher dashboard, class list, class detail, share, student visibility. |
| Content description | A teaching group owned by a teacher and tied to exactly one subject. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| class_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| teacher_id | Teacher who owns the class. | INT | 11 | NO | None | FK |
| subject_id | Subject taught in the class. | VARCHAR | 16 | NO | None | FK |
| name | Class name, e.g. 12B Computer Science. | VARCHAR | 80 | NO | None | — |
| join_code | Short code students use to join. | CHAR | 10 | NO | None | UQ |
| created_at | When created. | TIMESTAMP | — | NO | now() | — |
| archived | Whether the class is archived. | BOOLEAN | 1 | NO | FALSE | — |

#### 5.1.2.14 Entity `class_membership`

| Field | Value |
| --- | --- |
| Entity name | class_membership |
| Alias | Enrolment (class), Membership |
| Where used / how used | Class roster, student detail, teacher visibility checks, notifications. |
| Content description | One student's membership of one class; a student may belong to several classes. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| class_id | Class joined. | INT | 11 | NO | None | PK, FK |
| student_id | Student who joined. | INT | 11 | NO | None | PK, FK |
| joined_at | When the student joined. | TIMESTAMP | — | NO | now() | — |

#### 5.1.2.15 Entity `class_share`

| Field | Value |
| --- | --- |
| Entity name | class_share |
| Alias | Shared item |
| Where used / how used | Share screen, class detail shared list, student class view, notification. |
| Content description | A note or a set of questions shared with one class by its teacher. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| share_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| class_id | Class receiving the share. | INT | 11 | NO | None | FK |
| teacher_id | Teacher who shared it. | INT | 11 | NO | None | FK |
| share_type | note or questions. | VARCHAR | 10 | NO | None | — |
| note_id | Teacher note shared, when `share_type = note`. | INT | 11 | YES | NULL | FK |
| title | Display title for the share. | VARCHAR | 120 | NO | None | — |
| created_at | When shared. | TIMESTAMP | — | NO | now() | — |

#### 5.1.2.16 Entity `class_share_question`

| Field | Value |
| --- | --- |
| Entity name | class_share_question |
| Alias | Shared question |
| Where used / how used | Question-set shares, class detail, student practice set. |
| Content description | One question included in a question-set share, with its position. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| share_id | Share that contains the question. | INT | 11 | NO | None | PK, FK |
| question_id | Question included. | VARCHAR | 32 | NO | None | PK, FK |
| position | Order in the set. | SMALLINT | 5 | NO | 0 | — |

#### 5.1.2.17 Entity `teacher_note`

| Field | Value |
| --- | --- |
| Entity name | teacher_note |
| Alias | Note, Study note |
| Where used / how used | Share screen, student Notes screen, class detail, notification. |
| Content description | A teacher-authored note for a subject and topic, optionally shared with classes. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| note_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| teacher_id | Author. | INT | 11 | NO | None | FK |
| subject_id | Subject of the note. | VARCHAR | 16 | NO | None | FK |
| topic_id | Topic of the note. | VARCHAR | 32 | NO | None | FK |
| title | Note title. | VARCHAR | 120 | NO | None | — |
| body | Full note text, one paragraph per line. | TEXT | — | NO | None | — |
| status | visible or hidden. | VARCHAR | 12 | NO | 'visible' | — |
| created_at | When written. | TIMESTAMP | — | NO | now() | — |

#### 5.1.2.18 Entity `notification`

| Field | Value |
| --- | --- |
| Entity name | notification |
| Alias | Alert |
| Where used / how used | Notification screen, top-bar badge, deep links, new-note badges. |
| Content description | One message for one user, with a route to the related screen and a read state. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| notification_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| user_id | Recipient. | INT | 11 | NO | None | FK |
| type | share, comment, result, review, class or system. | VARCHAR | 24 | NO | None | — |
| message | Display text. | VARCHAR | 255 | NO | None | — |
| route | In-app route to open. | VARCHAR | 120 | NO | None | — |
| is_read | Whether the user has read it. | BOOLEAN | 1 | NO | FALSE | IDX |
| created_at | When created. | TIMESTAMP | — | NO | now() | — |

#### 5.1.2.19 Entity `review_item`

| Field | Value |
| --- | --- |
| Entity name | review_item |
| Alias | Moderation item, Review |
| Where used / how used | Reviewer queue, review detail, publication gate, audit. |
| Content description | A question submitted for moderation, with the automatic check result, reviewer decision and reasons. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| review_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| question_id | Question under review. | VARCHAR | 32 | NO | None | FK |
| submitted_by | Teacher or reviewer who submitted it. | INT | 11 | NO | None | FK |
| reviewer_id | Reviewer who decided; NULL while pending. | INT | 11 | YES | NULL | FK |
| status | draft, auto_checked, flagged, approved, rejected or published. | VARCHAR | 16 | NO | 'draft' | IDX |
| auto_check | pass or flagged, from the automated checks. | VARCHAR | 12 | YES | NULL | — |
| reasons | Check reasons and reviewer notes. | JSONB | — | YES | NULL | — |
| comment | Reviewer's decision comment. | TEXT | — | YES | NULL | — |
| created_at | When submitted. | TIMESTAMP | — | NO | now() | — |
| decided_at | When a decision was recorded. | TIMESTAMP | — | YES | NULL | — |

#### 5.1.2.20 Entity `attachment`

| Field | Value |
| --- | --- |
| Entity name | attachment |
| Alias | Upload, File |
| Where used / how used | Attempt upload, solution attachment, result review, retention and deletion. |
| Content description | Metadata for one uploaded image or PDF; the bytes live in private object storage under `storage_key`. |

| Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- |
| attachment_id | Surrogate identifier. | INT | 11 | NO | Auto-increment | PK |
| owner_id | User who uploaded the file. | INT | 11 | NO | None | FK |
| attempt_id | Attempt the file belongs to, if any. | INT | 11 | YES | NULL | FK |
| solution_id | Solution the file belongs to, if any. | INT | 11 | YES | NULL | FK |
| original_name | File name as chosen by the user. | VARCHAR | 255 | NO | None | — |
| mime_type | Validated media type. | VARCHAR | 100 | NO | None | — |
| size_bytes | Size in bytes; enforced at upload. | INT | 11 | NO | None | — |
| storage_key | Opaque object key; never shown to the client directly. | VARCHAR | 255 | NO | None | UQ |
| created_at | When uploaded. | TIMESTAMP | — | NO | now() | — |

## 5.2 Class and Component Design

The FYP-I implementation is modular JavaScript rather than classical object-oriented code, but each module has one class-like responsibility and a stable interface. The model below is therefore a **design-level class/component model**: it defines the contracts that the prototype implements as modules and that FYP-II will implement as services. This keeps the design honest about the code while giving testers and maintainers a precise vocabulary.

**Figure 5 — Class diagram.** The diagram shall show the following classes grouped into three packages: `ui` (Router, AppShell, Screens, Components), `domain` (the services and policies), and `data` (Repository interface, MockRepository, HttpRepository planned). Arrows show dependency (dashed) and composition (filled diamond) where a service owns a repository reference. Key attributes and methods are listed in the table; the diagram may abbreviate to two or three per class. Relationships to show explicitly: `AttemptService` uses `MarkingPolicy` and `ScanChecker`; `CoachEngine` reads `ProgressService`; `ClassService` and `InsightService` share `ClassRepository`; `SolutionService` uses `CommentService`; `QuestionService` reads `QuestionRepository` and `MarkSchemePoint`; all repositories implement `Repository`.

| Class / component | Responsibility | Key methods / interfaces |
| --- | --- | --- |
| Router | Parse the hash, map it to a screen and tab, and navigate. | `parse(hash)`, `navigate(route)`, `current()`. |
| AppShell | Render wordmark, notifications, profile, tab bar/side rail and mount the screen. | `renderShell(role, route)`, `setActiveTab(route)`. |
| AppStateStore | Hold role, mobile view, inspect mode, list state and route; persist preferences. | `get(key)`, `set(key,value)`, `persist()`, `load()`. |
| DraftStore | Hold per-question answer, file metadata, preview URL, scan result and help messages for the session. | `get(questionId)`, `patch(questionId, patch)`, `clear(questionId)`. |
| CatalogueService | Read subjects and topics; apply subject filter and search; compute topic progress. | `subjects()`, `topics(subjectId, query)`, `topic(topicId)`, `questions(topicId, filters)`. |
| QuestionService | Read one question, its mark scheme, its history and statistics. | `get(questionId)`, `markScheme(questionId)`, `stats(questionId)`, `history(questionId)`. |
| AttemptService | Create an attempt, call marking, persist the result and expose attempt history. | `submit(questionId, draft)`, `attempt(id)`, `history(userId)`. |
| MarkingPolicy | Apply mark-scheme points to an answer and compute the awarded mark and feedback. | `evaluate(question, answer, mode)`, `validate(question)`. |
| ScanChecker | Produce the deterministic sample estimate and point coverage. | `check(question, draft)`, `hasInput(draft)`. |
| CoachEngine | Produce hints, walkthroughs, checks and planning replies; build a roadmap from weak topics. | `reply(mode, question)`, `roadmap(weakTopics)`, `guard(message)`. |
| SolutionService | List, sort, like, post and retrieve solutions. | `list(questionId)`, `like(solutionId, userId)`, `post(questionId, body, code)`. |
| CommentService | Add and list solution comments and replies; maintain counts. | `list(solutionId)`, `add(solutionId, body, parentId)`. |
| DiscussionService | List and add question-level discussion posts. | `list(questionId)`, `add(questionId, body)`. |
| ProgressService | Compute marks per topic, weak topics and attempt history. | `byTopic(userId)`, `weakTopics(userId)`, `attempts(userId)`. |
| ClassService | List and create classes, read class detail and membership. | `classes(teacherId)`, `create(name, subjectId)`, `detail(classId)`. |
| InsightService | Compute question insight, mark distribution and student detail. | `question(classId, questionId)`, `student(classId, studentId)`. |
| ShareService | Record a note or question share for selected classes and notify members. | `share(classIds, type, payload)`, `sharedWith(classId)`. |
| NotificationService | List role/user notifications, mark read and resolve deep links. | `list(userId)`, `markRead(id)`, `unreadCount(userId)`. |
| ReviewService | List the queue, validate a decision and record approve/edit/reject/save. | `queue(filters)`, `get(reviewId)`, `decide(reviewId, decision, comment)`. |
| Pseudo | Tokenise, parse and interpret the documented pseudocode subset with safety limits. | `run(source, input)` → `{ok, output, steps, error, line}`. |
| CodeReview | Compare code structure and names with mark-scheme steps and common mistakes. | `review(question, source)` → findings with line references. |
| FigureKit | Build semantic SVG figures from primitives and an oblique projection. | `render({builder, params})`, `primitives`. |
| DiagramModel | Compute inclined-plane forces and acceleration from parameters. | `compute({angle, mass, friction})` → weight, parallel, resultant, acceleration. |
| WalkthroughPlayer | Manage step index, playing state, speed and annotation reveal. | `play()`, `pause()`, `step(delta)`, `seek(index)`, `setSpeed(x)`. |
| Repository | Define the data-access contract for all entities. | `getQuestion`, `listQuestions`, `saveAttempt`, `listSolutions`, `saveSolution`, `listClasses`, `saveShare`, `listNotifications`, `saveReview`. |
| MockRepository | Implement the contract from seeded data and in-memory maps. | Same as Repository; resets on reload. |
| HttpRepository (planned) | Implement the contract over HTTPS/JSON with auth headers. | Same as Repository; returns promises. |

## 5.3 Application Design

### 5.3.1 Data Flow Diagrams

**Figure 6 — DFD Level 0 (context).** One process, **0 Excelerate**, at the centre. External entities: **Student** (left), **Teacher** (right), **Reviewer** (top). Flows into 0: registration/sign-in, subject/topic choice, answer and working, like/comment/post, coach message, class selection, note/question share, review decision. Flows out of 0: question and mark scheme, result and feedback, solutions and discussion, progress, notifications, class analytics, review queue item. A dashed external entity **Browser Storage** is shown for the prototype, exchanging drafts and preferences. No database is shown at this level.

**Figure 7 — DFD Level 1.** Decompose process 0 into the processes and stores below. Draw processes as circles, stores as open rectangles, external entities as rectangles, and label every flow with its data.

| Process | Name | Inputs | Outputs | Stores |
| --- | --- | --- | --- | --- |
| P1 | Manage account and session | Credentials, role, profile edits | Session, role-specific home, profile confirmation | D1 Users |
| P2 | Browse catalogue | Subject/topic filter, search, question filters | Subject list, topic list, question list | D2 Subjects/Topics, D3 Questions, D5 Mark schemes |
| P3 | Attempt a question | Answer text, file metadata, question ID | Attempt record, scan result, result view | D4 Attempts, D6 Drafts |
| P4 | Check and help | Draft, question context, help mode | Sample estimate, hint, steps, check reply | D3 Questions, D5 Mark schemes, D6 Drafts |
| P5 | Manage solutions and discussion | Solution text, code, like, comment, discussion post | Ranked solutions, comment thread, discussion thread | D7 Solutions/Comments |
| P6 | Compute progress | Attempt history | Topic marks, weak topics, history | D4 Attempts |
| P7 | Manage classes and shares | Class details, selected classes, note, question IDs | Class list, class detail, share, notifications | D8 Classes/Shares/Notes, D10 Notifications |
| P8 | Review content | Queue filters, decision, comment | Review queue, decision record, publication status | D3 Questions, D9 Reviews |
| P9 | Notify | Share/comment/result/review events | Notification list, unread count | D10 Notifications |

**Data stores:** D1 Users; D2 Subjects and topics; D3 Questions; D4 Attempts and point results; D5 Mark schemes and appearances; D6 Session drafts; D7 Solutions, comments, likes and discussion; D8 Classes, memberships, shares and notes; D9 Review items; D10 Notifications.

**Level 2 (only where needed):** expand **P3 Attempt a question** into P3.1 validate draft, P3.2 evaluate points, P3.3 persist attempt, P3.4 render result; expand **P7 Manage classes and shares** into P7.1 select classes, P7.2 compose note or question set, P7.3 record share, P7.4 notify members. Other processes are simple enough at Level 1.

### 5.3.2 Sequence Diagrams

Each sequence below uses the same controller → service → repository → view pattern. Participant names match §5.2.

**Figure 8 — Sequence diagram: submit an answer and view the result.**

| # | From → To | Message |
| --- | --- | --- |
| 1 | Student → SolvePanel | Clicks Submit answer. |
| 2 | SolvePanel → AttemptService | `submit(questionId, draft)` after validating non-empty input. |
| 3 | AttemptService → QuestionService | `get(questionId)` and `markScheme(questionId)`. |
| 4 | AttemptService → MarkingPolicy | `evaluate(question, answer, "prototype")`. |
| 5 | MarkingPolicy → AttemptService | `{awarded, pointResults, feedback}`. |
| 6 | AttemptService → Repository | `saveAttempt(attempt)`; returns `attemptId`. |
| 7 | AttemptService → SolvePanel | `{ok:true, attemptId}`. |
| 8 | SolvePanel → Router | `navigate("/result/" + questionId)`. |
| 9 | Router → ResultScreen | Renders mark, point results and feedback. |

*Alternate:* at step 2, empty input returns `{ok:false, error:"empty-answer"}` and the panel focuses the answer box; at step 6, a repository failure returns a retryable error and the draft is preserved.

**Figure 9 — Sequence diagram: scan and check.**

| # | From → To | Message |
| --- | --- | --- |
| 1 | Student → SolvePanel | Selects Scan and check. |
| 2 | SolvePanel → DraftStore | `get(questionId)`. |
| 3 | SolvePanel → ScanChecker | `check(question, draft)`. |
| 4 | ScanChecker → ScanChecker | `hasInput(draft)`; if false, return `hasInput:false`. |
| 5 | ScanChecker → QuestionService | Reads mark-scheme points and the existing awarded mark. |
| 6 | ScanChecker → SolvePanel | `{hasInput:true, estimate, total, points:[{point, covered}]}`. |
| 7 | SolvePanel → DraftStore | `patch(questionId, {scanResult})`. |
| 8 | SolvePanel → Student | Renders the labelled sample result and the "does not read or upload your file" note. |

**Figure 10 — Sequence diagram: like and comment on a solution.**

| # | From → To | Message |
| --- | --- | --- |
| 1 | Student → SolutionDetail | Opens a solution. |
| 2 | SolutionDetail → SolutionService | `get(solutionId)` and `listComments(solutionId)`. |
| 3 | Student → SolutionDetail | Toggles like. |
| 4 | SolutionDetail → SolutionService | `like(solutionId, userId)`. |
| 5 | SolutionService → Repository | Checks the unique like, inserts or deletes, returns the new count. |
| 6 | SolutionService → SolutionDetail | Updated solution view model. |
| 7 | Student → SolutionDetail | Submits a comment. |
| 8 | SolutionDetail → CommentService | `add(solutionId, body, parentId)`. |
| 9 | CommentService → Repository | Saves the comment and increments `comment_count`. |
| 10 | CommentService → SolutionDetail | Updated thread. |

**Figure 11 — Sequence diagram: teacher shares a question set.**

| # | From → To | Message |
| --- | --- | --- |
| 1 | Teacher → ShareScreen | Selects classes and Questions, applies a subject filter. |
| 2 | ShareScreen → ClassService | `classes(teacherId)` for the selector. |
| 3 | ShareScreen → QuestionService | `listQuestions({subjectId})`. |
| 4 | Teacher → ShareScreen | Selects questions and sends. |
| 5 | ShareScreen → ShareService | `share(classIds, "questions", {title, questionIds})`. |
| 6 | ShareService → Repository | Saves one `class_share` and its `class_share_question` rows per class. |
| 7 | ShareService → NotificationService | Creates a notification for each class member. |
| 8 | ShareService → ShareScreen | `{ok:true, sharedCount}`; shows confirmation. |

*Alternate:* at step 5, no class or no item returns a validation error and Send stays disabled; at step 6, a partial failure is rolled back per class so no class receives half a set.

**Figure 12 — Sequence diagram: reviewer decides on a question.**

| # | From → To | Message |
| --- | --- | --- |
| 1 | Reviewer → QueueScreen | Applies subject/topic filter. |
| 2 | QueueScreen → ReviewService | `queue(filters)`. |
| 3 | ReviewService → Repository | Reads review items and their questions. |
| 4 | Reviewer → ReviewDetail | Opens an item. |
| 5 | ReviewDetail → ReviewService | `get(reviewId)` plus question and mark scheme. |
| 6 | Reviewer → ReviewDetail | Selects Approve, Edit, Reject or Save, with a comment. |
| 7 | ReviewDetail → ReviewService | `decide(reviewId, decision, comment)`. |
| 8 | ReviewService → MarkingPolicy | `validate(question)`; blocks approval if marks do not match. |
| 9 | ReviewService → Repository | Saves the decision and audit fields. |
| 10 | ReviewService → QueueScreen | Returns to the queue with the new status. |

### 5.3.3 State Transition Diagrams

**Figure 13 — State diagram: attempt lifecycle.**

States: **No attempt** → **Draft** → **Saved** → **Submitted** → **Marked**; **Submitted** may fail to **Failed (retryable)**; **Marked** may lead to **Retried** (a new attempt) and back to **No attempt** for that question.

| State | Meaning | Entry action | Exit / transition |
| --- | --- | --- | --- |
| No attempt | The student has not started or has cleared the draft. | None. | Typing or attaching → Draft. |
| Draft | Answer or attachment exists in the draft store. | Autosave in memory. | Save for later → Saved; Submit → Submitted; tab switch → Draft (preserved). |
| Saved | Explicitly saved for later in the session. | Toast confirmation. | Reopen or edit → Draft; Submit → Submitted. |
| Submitted | Payload sent to AttemptService. | Validate and mark. | Success → Marked; failure → Failed. |
| Marked | Result exists with point results. | Navigate to result. | Retry → new Draft; Next question → No attempt for that question. |
| Failed | Marking or persistence failed. | Show retryable error, keep draft. | Retry → Submitted; Cancel → Draft. |

**Figure 14 — State diagram: review item lifecycle.**

States: **Draft** → **Auto-checked** → (**Passed** or **Flagged**) → **Approved** or **Rejected** → **Published**; **Approved** may go to **Published**; **Rejected** may return to **Draft** after author edit.

| State | Meaning | Transition trigger |
| --- | --- | --- |
| Draft | Author is still editing. | Submit for review → Auto-checked. |
| Auto-checked | Automated checks have run. | Pass → Passed; issues → Flagged. |
| Passed / Flagged | Ready for a human decision. | Reviewer opens the item. |
| Approved | Reviewer accepted the item. | Publish → Published; Edit → Draft. |
| Rejected | Reviewer rejected it with a reason. | Author edits → Draft. |
| Published | Visible in the student question bank. | Withdraw (reviewer) → Flagged. |

### 5.3.4 Activity Diagrams

**Figure 15 — Activity diagram: solve a question.** Start → open question hub → read header → choose Solve → [decision: answer typed?] no → write answer or attach file → yes → optional Scan and check (decision: input present? no → inline hint; yes → sample result) → optional Question help → [decision: submit?] no → save/leave → end; yes → validate → mark → show result → [decision: retry / next / share] → loop or end. Include a parallel fork for "open code workspace" or "open diagram workspace" where the subject provides one.

**Figure 16 — Activity diagram: teacher shares material.** Start → open Share → select classes → [decision: type] note → write or upload note; questions → apply subject filter → select questions → preview → [decision: valid?] no → show reason and stay; yes → send → record share per class → notify members → confirmation → end.

**Figure 17 — Activity diagram: review a submitted question.** Start → open queue → filter → open item → read question and mark scheme → [decision: marks match?] no → block approval and flag; yes → compare with closest past question → add comment → [decision: approve / edit / reject / save] → record decision → update queue → end. A rejection without a reason loops back to the comment step.

## 5.4 Domain-Specific and Algorithmic Design

The product has six non-routine components. Each is specified with its inputs, outputs, algorithm, failure handling and known limits. All run locally in FYP-I.

### 5.4.1 Pseudocode interpreter (`Pseudo`)

**Purpose.** Run the exam-style pseudocode written in the Computer Science workspace and return deterministic output or a line-numbered error (FR-034, NFR-004).

**Inputs.** `source` (string), optional `inputText` (string) for `INPUT` statements.
**Outputs.** `{ok:true, output:[string], steps:int}` or `{ok:false, error:string, line:int, output:[string]}`.

**Pipeline.**

1. **Tokeniser.** Scans one logical line at a time. Recognises numbers (including decimals), quoted strings with escape handling, identifiers/command words, two-character operators (`<-`, `<>`, `<=`, `>=`) and single-character operators `+ - * / ^ & ( ) [ ] , : < > .`. Unknown characters raise `Unexpected character` with the line.
2. **Expression parser.** A recursive-descent parser over the token list with precedence for `OR`, `AND`, comparison, `+ - &`, `* /`, unary minus and `^`. It produces an expression tree evaluated against the current environment. Arrays are indexed with `name[index]`; record fields use `name.field`.
3. **Statement interpreter.** Executes the program block by block using a program counter. It handles `DECLARE`, assignment, `INPUT`, `OUTPUT`, `IF/THEN/ELSE/ENDIF`, `CASE/OF/OTHERWISE/ENDCASE`, `FOR/NEXT`, `WHILE/ENDWHILE`, `REPEAT/UNTIL`, `PROCEDURE/ENDPROCEDURE`, `FUNCTION/ENDFUNCTION`, `CALL`, `RETURN`, `TYPE/ENDTYPE`, `OPEN`, `READFILE`, `WRITEFILE`, `CLOSEFILE` and `EOF`.
4. **Environment and call stack.** A lexical environment maps names to typed values. Procedures and functions create a new frame; parameters are passed by value. `BYREF` is not supported. Recursion is allowed to a depth of 60.
5. **Virtual files.** A run-scoped map from file name to an array of lines. `OPEN ... FOR READ/WRITE/APPEND` creates or selects an entry; `READFILE` advances a per-file cursor; `WRITEFILE` appends; `EOF` tests the cursor. Files vanish when the run ends.
6. **Built-ins.** `LEFT`, `RIGHT`, `MID`, `LENGTH`, `TO_UPPER`, `TO_LOWER`, `NUM_TO_STR`, `STR_TO_NUM`, `IS_NUM`, `ASC`, `CHR`, `INT`, `RAND`. Argument counts and types are checked.
7. **Safety.** The interpreter aborts after 400,000 executed steps, 60 nested calls or 200 output lines, returning a limit error and the output produced so far. This prevents infinite loops from freezing the page (NFR-004).

**Core loop (design pseudocode).**

```text
PROCEDURE Run(statements)
    steps <- 0
    pc <- 1
    WHILE pc <= LENGTH(statements)
        IF steps >= MAX_STEPS THEN
            RETURN Error("Program stopped: step limit reached", currentLine)
        ENDIF
        statement <- statements[pc]
        result <- Execute(statement)
        IF result.error THEN RETURN result ENDIF
        pc <- result.nextPc
        steps <- steps + 1
    ENDWHILE
    RETURN Ok(output)
ENDPROCEDURE
```

**Failure handling.** A syntax error is caught before execution and reported with the line; a runtime error (unknown variable, type mismatch, array bounds, division by zero) reports the line and keeps prior output. The editor content is never modified by a failed run.

**Limits.** No two-dimensional arrays, classes, inheritance, `BYREF`, real disk I/O, imports or user-defined types beyond records. The design deliberately stops at the taught subset; extending it is a separate, testable task.

### 5.4.2 Deterministic scan checker (`ScanChecker`)

**Purpose.** Demonstrate point-level checking without reading a file or calling a model (FR-014, BR-10).

**Inputs.** `question` (with `marks`, `awarded`, `markScheme`), `draft` (answer text, file name).
**Output.** `{hasInput:boolean, estimate:int, total:int, points:[{point, covered:boolean}]}`.

**Algorithm.**

```text
FUNCTION Check(question, draft)
    hasAnswer <- TRIM(draft.answer) <> ""
    hasFile   <- draft.fileName <> ""
    IF NOT hasAnswer AND NOT hasFile THEN
        RETURN {hasInput: FALSE, estimate: 0, total: question.marks, points: []}
    ENDIF
    IF question.awarded IS A NUMBER THEN
        estimate <- question.awarded
    ELSE
        estimate <- MAX(1, question.marks - 1)
    ENDIF
    estimate <- CLAMP(estimate, 1, question.marks)
    points <- []
    FOR i <- 1 TO LENGTH(question.markScheme)
        APPEND(points, {point: question.markScheme[i].point, covered: i <= estimate})
    NEXT i
    RETURN {hasInput: TRUE, estimate: estimate, total: question.marks, points: points}
ENDFUNCTION
```

**Properties.** The result is deterministic for the same question and draft. It never inspects file bytes, never calls the network and never claims semantic understanding. The UI must display the estimate as a *sample* and show the line "This prototype does not read or upload your file."

**Failure handling.** No input returns a guidance message, not an error. A question with no mark scheme returns `hasInput` with an empty point list and a "mark scheme unavailable" note.

**Planned replacement.** In FYP-II the same interface is implemented by a marking adapter that returns point-level confidence; the client shows the same component with a "verified by marking service" label, and a human override remains available.

### 5.4.3 Marking and result calculation (`MarkingPolicy`)

**Purpose.** Convert an attempt into an awarded mark and point-level results, and validate that a question's mark scheme is internally consistent (FR-016, FR-017, FR-045, BR-05).

**Prototype rule.** The prototype does not perform semantic marking. On submit it uses the question's seeded `awarded` value when present; otherwise it uses `max(1, marks - 1)`. It marks the first *estimate* points earned and the rest missed, and composes feedback from the question's `feedback` field. The result screen states that the mark is generated from the mark scheme, not from an analysis of the answer.

**Validation rule.** `sum(point.marks for point in question.markScheme) == question.marks`. If not, `validate` returns the mismatch; review approval is blocked and the question cannot be published. This rule is design-only in FYP-I because all seeded questions satisfy it; the negative test is specified in TC-045.

**Production extension.** `evaluate` accepts a marking adapter result: a list of `{pointId, awarded, confidence, evidence}`. The policy sums `marks` for awarded points, clamps to the total, and stores `attempt_point` rows. A confidence below a threshold routes the attempt to a human review queue. Feedback is composed from missed points, not from a single global string.

**Failure handling.** A missing mark scheme, a total mismatch or an out-of-range estimate returns a structured error; the attempt is not saved and the draft is preserved.

### 5.4.4 Weak-topic roadmap (`CoachEngine.roadmap`)

**Purpose.** Build the "Build me a revision roadmap" reply from the student's own performance (FR-029).

**Inputs.** `ProgressService.byTopic(userId)` — for each topic, attempt count, marks earned, marks available and percentage.

**Algorithm.**

```text
FUNCTION Roadmap(topics)
    attempted <- FILTER(topics, count > 0)
    weak <- SORT(attempted, BY percent ASCENDING)
    weak <- FILTER(weak, percent < 70)
    weak <- TAKE(weak, 3)
    IF LENGTH(attempted) = 0 THEN
        RETURN StarterPlanBySubject()
    ENDIF
    plan <- []
    FOR i <- 1 TO LENGTH(weak)
        APPEND(plan, Week(i, weak[i].name, weak[i].percent, PracticeLink(weak[i].id)))
    NEXT i
    APPEND(plan, "Finish with one mixed past paper and review every missed mark-scheme point.")
    RETURN plan
ENDFUNCTION
```

**Output.** A short, numbered plan naming each weak topic and its current percentage, with a link to the topic's Practice tab. If the student has no attempts, the reply explains that a roadmap needs practice data and offers a starter plan by subject. The plan is coaching guidance, not a promise of a grade.

**Failure handling.** A topic with zero available marks is excluded. If no topic is below 70%, the reply congratulates the student and suggests maintaining accuracy with timed mixed practice.

### 5.4.5 Rule-based code review (`CodeReview`)

**Purpose.** Give useful, honest feedback on pseudocode without a model or a compiler (FR-035, BR-10).

**Inputs.** `question` (mark-scheme steps, `commonMistakes` where present), `source`.
**Output.** `{covered:[{step, evidenceLine}], missing:[{step, hint}], mistakes:[{line, message}]}`.

**Rules.**

1. **Structure signals:** presence and balance of `DECLARE`, `FOR/NEXT`, `WHILE/ENDWHILE`, `REPEAT/UNTIL`, `IF/ENDIF`, `PROCEDURE/ENDPROCEDURE`, `FUNCTION/ENDFUNCTION`.
2. **Naming signals:** identifiers used in the question or mark scheme (for example `largest`, `smallest`, `total`) and their first line of use.
3. **Command-word signals:** exact 9618 command words (`INPUT`, `OUTPUT`, `NEXT`, `ENDIF`, `ENDCASE`), indentation inside blocks and declaration-before-use.
4. **Common-mistake signals:** unclosed block, comparison against an uninitialised value, loop bound mismatch, missing unit/output, duplicated mark-scheme step.
5. **Coverage mapping:** each mark-scheme step is mapped to the structural signals it names. A step is "looks covered" when at least one signal is present; otherwise it is "check this" with a hint.

**Honesty.** The review panel states: "This is a rule-based check of structure and names. It does not understand what your program means." It never claims correctness and never auto-fixes code.

**Failure handling.** Empty code returns "There is nothing to review." Code that does not parse is reported by the interpreter first; the review can still run on raw text but labels findings as structural only.

### 5.4.6 Figure kit and diagram model (`FigureKit`, `DiagramModel`)

**Figure kit.** Figures are built as inline SVG from primitives (line, arrow, arc, circle, rect, text, path) in a fixed warm palette. An oblique projection maps 3D-ish coordinates `(x, y, z)` to 2D with configurable depth, so boxes, planes and blocks look three-dimensional without a 3D engine. Builders are semantic: `fallingBody`, `forceArrows`, `spring`, `pump`, `waveSuperposition`, `diffractionGrating`, `circuit`, `quarkComposition`, `queuePointers`, `logicGates`, `flowchart` and `inclinedPlane`. Each builder receives parameters, returns an SVG string and exposes a caption. The figure is decorative-but-informative; all meaning is also in text for accessibility.

**Diagram model.** The Physics workspace uses an inclined plane with angle θ, mass m and friction f.

```text
weight      <- mass * 9.81
parallel    <- weight * SIN(angle)
resultant   <- parallel - friction
acceleration<- IF resultant > 0 THEN resultant / mass ELSE 0
```

The block is at rest when `resultant <= 0`; the UI then shows the at-rest note and reports acceleration 0.0. Inputs are bounded by the sliders (angle 5–45°, mass 1–20 kg, friction 0–20 N), so division by zero and negative mass are impossible. The readout is a teaching aid, not a marking scheme.

**Failure handling.** An unknown builder name renders an accessible placeholder with the caption and a console warning; a parameter outside the slider range is clamped before computation.

### 5.4.7 Walkthrough player (`WalkthroughPlayer`)

**Purpose.** Reveal authored working over a figure in a controlled, deterministic sequence (FR-024).

**Model.** A walkthrough is an ordered array of steps. Each step has a caption and a list of annotation shapes (path, arrow, label, highlight) with optional timing. The player state is `{index, playing, speed, reducedMotion}`.

**Transitions.** `play()` starts an interval; `pause()` clears it; `step(±1)` clamps to `[0, length-1]`; `seek(i)` sets the index; `setSpeed(x)` changes the interval. The final step shows the final line and a "Replay" action. `prefers-reduced-motion` disables animation and changes steps instantly. The player never records, infers or uploads anything; the annotations are authored data.

**Failure handling.** A question without authored steps hides the player and offers the mark-scheme Walk me through. A malformed step is skipped and logged; the remaining steps still play.

---

## 5.5 Interface Design

### 5.5.1 User Interface Design

**Figure 18 — Navigation flow between screens.** The diagram shall show three swimlanes (Student, Teacher, Reviewer). Student: Sign in → Home → {Subject → Topic → Question Hub → Result; Community → Solution detail; Coach; Progress; Notifications; Profile}. The Question Hub fans out to Solve, Solutions, Discussion, Stats, Walkthrough, Code workspace and Diagram workspace. Teacher: Dashboard → Classes → Class detail → Question insight / Student detail; Share → confirmation; Community (read-only). Reviewer: Queue → Review detail → decision → Queue; Community (read-only). Dashed arrows mark routes reached from a notification. Label each edge with the route pattern.

**Figure 19 — Wireframes of main screens.** Provide low-fidelity wireframes for: S2 Home, S3 Topics, S5 Question hub (Solve), S5 Solutions tab, S5A Solution detail, S6 Result, S10 Progress, S11 Code workspace, S17 Dashboard, S18 Class detail, S19 Share, S7 Queue, S8 Review detail. Each wireframe shows the top bar, content blocks, primary action, secondary actions and the tab bar; annotate the mobile width (430 px) and the desktop side rail.

**Screen inventory.**

| ID | Screen | Route(s) | Role | Purpose |
| --- | --- | --- | --- | --- |
| S1 | Sign up / Login | `/login` | Public | Register or sign in; role choice; no subject choice. |
| S2 | Home | `/` | Student | Continue card, subject catalogue, recent attempts, community and note previews. |
| S3 | Topic browser | `/topics`, `/topics/<subjectId>` | Student | All topics, subject filter, search, progress. |
| S4 | Topic page | `/topic/<topicId>`, `/topic/<topicId>/practice` | Student | Past-paper and practice tabs with filters. |
| S5 | Question hub | `/question/<id>` and `/solutions`, `/discussion`, `/stats` | Student | Header plus Solve, Solutions, Discussion, Stats. |
| S5A | Solution detail | `/question/<id>/solutions/<solutionId>` | Student | Full solution, likes, comment thread. |
| S6 | Result | `/result/<questionId>` | Student | Mark, point results, feedback, next actions. |
| S7 | Reviewer queue | `/queue` | Reviewer | Filterable moderation queue with status badges. |
| S8 | Review detail | `/review/<reviewId>` | Reviewer | Question, mark scheme, reasons, similar question, decision. |
| S9 | Study coach | `/assistant` | Student | Prompts, question and file attachment, roadmap. |
| S10 | My progress | `/progress` | Student | Topic marks, weak topics, attempt history. |
| S11 | Code workspace | `/code/<questionId>` | Student | Editor, Run, Review, Reset, console. |
| S12 | Diagram workspace | `/diagram/<questionId>` | Student | Adjustable inclined plane, readout, notes, answer. |
| S13 | Community feed | `/community` | All | Search, filters, likes, comments, read-only for staff. |
| S14 | Post a solution | `/post-solution` | Student | Composer with optional question pre-fill. |
| S15 | Teacher notes | `/notes` | Student | Notes grouped by topic with New badges. |
| S16 | Notifications | `/notifications` | All | Role-specific list with read state and deep links. |
| S17 | Teacher dashboard | `/dashboard`, `/classes` | Teacher | Classes, counts, codes, Create class. |
| S18 | Class detail | `/class/<classId>` | Teacher | Student progress, shared items, question performance. |
| S18A | Question insight | `/insight/<classId>/<questionId>` | Teacher | Attempts, average, missed points, distribution. |
| S18B | Student detail | `/student/<classId>/<index>` | Teacher | Recent attempts, topic marks, weakest topic. |
| S19 | Share notes or questions | `/share` | Teacher | Class selection, note or question set, subject filter. |
| S20 | Profile and settings | `/profile` | All | Account details, save, sign out. |
| P1 | Foundations preview | `/foundations` | Prototype | Design-system preview; not a product screen. |
| P2 | Sitemap | `/sitemap` | Prototype | Every screen and phase; not a product screen. |

**Layout and responsive rules.**

- Phone (360–599 px): single column, 16 px side gutter, fixed bottom tab bar, content scrolls inside the app pane.
- Tablet (600–1023 px): single column with wider gutters and two-column card grids where useful.
- Desktop (1024 px+): side rail navigation, content max-width ~1120 px, two-column question/workspace layouts.
- The prototype's mobile preview is 430 px wide, fills available height up to 900 px, and has no scale transform. Width becomes `min(430px, 100vw - 24px)` on narrow windows.
- No horizontal page scroll at any supported width; long code and tables scroll within their own containers.

**UI states.** Every main list (Topics, Question lists, Solutions, Discussion, Community, Queue, Classes, Notifications, Notes) has loading, empty and error variants. The prototype exposes these through the list-state control; FYP-II maps them to request states. Empty states explain the next action; error states are retryable and never show raw exceptions.

**Accessibility.** Semantic landmarks (`header`, `nav`, `main`), one `h1` per screen, labelled inputs, `aria-current` on the active tab, `aria-live="polite"` for scan/comment/result updates, focus moved to the new heading after navigation, visible focus rings, 44 px targets, colour not used alone for status, and reduced-motion handling for the walkthrough and progress animations.

### 5.5.2 API / Service Interface Design

FYP-I has no network API; the repository interface is the internal service contract. The table below defines the **planned FYP-II REST surface**, which mirrors the component methods in §5.2. All endpoints return JSON with a standard envelope: `{data, meta}` on success and `{error:{code,message,fields}}` on failure. Authentication uses a bearer session token; roles are `student`, `teacher`, `reviewer`.

| Method | Endpoint / function | Request | Response | Auth |
| --- | --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | name, email, password, role | user + session | Public |
| POST | `/api/v1/auth/login` | email, password | user + session | Public |
| POST | `/api/v1/auth/logout` | — | 204 | Session |
| GET | `/api/v1/me` | — | profile | Session |
| PATCH | `/api/v1/me` | displayName, email | profile | Session |
| GET | `/api/v1/subjects` | — | subject list | Public |
| GET | `/api/v1/topics` | `subjectId`, `q` | topic list with counts | Public |
| GET | `/api/v1/topics/{topicId}` | — | topic + questions summary | Public |
| GET | `/api/v1/topics/{topicId}/questions` | `kind`, `year`, `paper`, `difficulty` | question summaries | Session |
| GET | `/api/v1/questions/{questionId}` | — | question, mark scheme, figure | Session |
| GET | `/api/v1/questions/{questionId}/stats` | — | appearances, years, papers, difficulty | Session |
| POST | `/api/v1/questions/{questionId}/attempts` | answerText, attachmentId | attempt with point results | Student |
| GET | `/api/v1/attempts/{attemptId}` | — | attempt + points + feedback | Owner/Teacher |
| GET | `/api/v1/me/attempts` | cursor, limit | attempt history | Student |
| POST | `/api/v1/questions/{questionId}/scan` | answerText, attachmentId | sample/verified estimate + points | Student |
| GET | `/api/v1/questions/{questionId}/solutions` | sort=likes | solution list | Session |
| POST | `/api/v1/questions/{questionId}/solutions` | body, code, attachmentId | solution | Student |
| GET | `/api/v1/solutions/{solutionId}` | — | full solution + comments | Session |
| POST | `/api/v1/solutions/{solutionId}/likes` | — | like count | Student |
| DELETE | `/api/v1/solutions/{solutionId}/likes` | — | like count | Student |
| GET | `/api/v1/solutions/{solutionId}/comments` | cursor | comment thread | Session |
| POST | `/api/v1/solutions/{solutionId}/comments` | body, parentCommentId | comment | Student |
| GET | `/api/v1/questions/{questionId}/discussion` | cursor | posts | Session |
| POST | `/api/v1/questions/{questionId}/discussion` | body | post | Student |
| GET | `/api/v1/me/progress` | — | topic marks, weak topics, history | Student |
| POST | `/api/v1/coach/messages` | text, questionId?, attachmentId? | labelled reply | Student |
| POST | `/api/v1/files` | multipart image/PDF | attachment metadata + signed URL | Session |
| GET | `/api/v1/files/{attachmentId}` | — | short-lived signed URL | Owner/Teacher |
| GET | `/api/v1/classes` | — | teacher's classes | Teacher |
| POST | `/api/v1/classes` | name, subjectId | class + join code | Teacher |
| GET | `/api/v1/classes/{classId}` | — | students, shares, performance | Teacher (owner) |
| GET | `/api/v1/classes/{classId}/insights/{questionId}` | — | attempts, average, missed points, distribution | Teacher (owner) |
| GET | `/api/v1/classes/{classId}/students/{studentId}` | — | attempts, topic marks, weakest topic | Teacher (owner) |
| POST | `/api/v1/classes/shares` | classIds, type, noteId?, title, questionIds? | shares + notification count | Teacher (owner) |
| GET | `/api/v1/notes` | `subjectId`, `topicId` | notes with read state | Student |
| GET | `/api/v1/notifications` | `unread` | notifications | Session |
| PATCH | `/api/v1/notifications/{notificationId}` | isRead | notification | Owner |
| GET | `/api/v1/reviews` | `subjectId`, `topicId`, `status` | queue items | Reviewer |
| GET | `/api/v1/reviews/{reviewId}` | — | question, mark scheme, reasons, similar question | Reviewer |
| POST | `/api/v1/reviews/{reviewId}/decision` | decision, comment | updated review item | Reviewer |

**Error codes.** `400 VALIDATION`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT` (duplicate like, email, join code), `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE`, `422 MARK_SCHEME_MISMATCH`, `429 RATE_LIMITED`, `503 SERVICE_UNAVAILABLE`. Every error includes a stable `code` and a user-safe `message`; field errors include a `fields` map.

**Versioning and idempotency.** The path carries `v1`. Write endpoints accept an `Idempotency-Key` header; a repeated key returns the original result. Pagination uses opaque cursors, not offsets.

---

## 5.6 Security Design

The prototype and the target have different security postures; the design states both so the gap is explicit.

| Concern | FYP-I prototype | FYP-II target |
| --- | --- | --- |
| Authentication | No credentials; a prototype control selects the role. Clearly labelled as a demonstration. | OIDC authorization-code flow with PKCE; MFA available; short-lived access tokens and rotating refresh tokens. |
| Password storage | None stored. | Argon2id with per-user salt and configured memory/time cost; password never logged. |
| Authorisation | Role-based navigation only; no sensitive data exists. | Server-side RBAC on every endpoint; object-level checks (a teacher may read only their own classes; a student only their own attempts). |
| Transport | HTTPS from GitHub Pages; the file also runs offline. | TLS 1.2+ only, HSTS, secure cookies, strict CORS allowlist. |
| Input validation | Escape all interpolated text; the interpreter is isolated and capped; no `eval` of user input. | Schema validation at the boundary, length/type/range checks, canonicalisation, output encoding, parameterised SQL. |
| Injection | No server, no SQL; user text is rendered as text, not HTML. | ORM/parameterised queries; no string-built SQL; CSP with no `unsafe-inline`; sanitise any rendered rich text. |
| File uploads | File picker only; no bytes read or sent; preview via local object URL. | Type and magic-byte validation, size limit, malware scan, private bucket, signed short-lived URLs, EXIF stripping, retention. |
| Secrets | None in the client. | Server-side secret manager; no secret in the SPA bundle or repository; rotation policy. |
| Audit | In-memory only. | Append-only audit log for sign-in, role change, review decision, share, deletion and admin access, with actor, action, target and UTC time. |
| Privacy | No personal data stored on a server; mock profiles only. | Data minimisation, consent record, access/export/delete requests, retention schedule, teacher visibility limited to own classes. |
| Abuse and rate limits | None needed (local). | Per-IP and per-user rate limits on auth, comments, likes, uploads and coach; CAPTCHA or proof-of-work on registration if abused. |
| Content moderation | Seeded, curated content. | Reviewer gate for questions; report/hide flow for solutions and comments; audit of decisions. |
| Client hardening | No third-party scripts; optional font only. | CSP, Subresource Integrity for any external asset, Trusted Types where supported, dependency review. |
| Pseudocode safety | Step/depth/output caps; no file or network access. | Same runner in a Web Worker or sandboxed frame with the same caps; no access to the host DOM. |

**Role-permission matrix.**

| Action | Student | Teacher | Reviewer |
| --- | --- | --- | --- |
| Browse catalogue and questions | Yes | Yes (read-only) | Yes (read-only) |
| Submit attempts, scan, coach | Yes | No | No |
| Post solutions, comments, discussion | Yes | No (read-only feed) | No (read-only feed) |
| Create classes, share notes/questions | No | Own classes only | No |
| View class analytics and student detail | Own data only | Own classes only | No |
| Review and decide questions | No | No | Yes |
| Manage users and roles | No | No | No (administrator, out of scope) |

**Defence in depth.** The client never treats hidden UI as a security control: the target API repeats every authorisation check. The client's local state is a cache, not an authority. A failed authorisation returns 403 without disclosing whether the target exists.

---

# 6. Requirements-to-Design Traceability

Every functional requirement in SRS 1.0 maps to a use case, a design element, a diagram or section, and a test case. NFRs map to the design mechanism that satisfies them. No SRS requirement is left without a design home; the three rows marked **Planned** are satisfied by a target component that is specified but not implemented in FYP-I.

| SRS requirement | Use case | Design element (class/component) | Diagram / section | Test case |
| --- | --- | --- | --- | --- |
| FR-001 | UC-STU-01 | AuthController, app_user, RegisterForm | §5.1.2.1, §5.5.1 S1 | TC-001 |
| FR-002 | UC-STU-01 | AuthController, SessionStore | §5.5.1 S1, §5.6 | TC-002 |
| FR-003 | UC-STU-01 | RoleGuard, Router, role tab map | §5.2, §5.6 | TC-003 |
| FR-004 | UC-STU-16 | ProfileService, app_user | §5.1.2.1, S20 | TC-004 |
| FR-005 | UC-STU-16 | NotificationService, notification | §5.1.2.18, S16 | TC-005 |
| FR-006 | UC-STU-02 | CatalogueService, SubjectCard | §5.2, S2 | TC-006 |
| FR-007 | UC-STU-02 | CatalogueService.topics, Router | §5.2, S3, Fig. 18 | TC-007 |
| FR-008 | UC-STU-02 | CatalogueService.questions, filters | §5.2, S4 | TC-008 |
| FR-009 | UC-STU-02, UC-STU-15 | CatalogueService.progress, ProgressService | §5.2, S3/S4/S10 | TC-009 |
| FR-010 | UC-STU-02, UC-STU-03 | Router.parse, QuestionService | §5.2, §5.5.1, Fig. 18 | TC-010 |
| FR-011 | UC-STU-03 | QuestionHeader, QuestionTabs, Router | §5.2, S5 | TC-011 |
| FR-012 | UC-STU-03 | SolvePanel, AttemptService, DraftStore | §5.2, §5.3.2, Fig. 8 | TC-012 |
| FR-013 | UC-STU-04 | UploadControl, AttachmentService | §5.2, §5.6, S5 | TC-013 |
| FR-014 | UC-STU-04 | ScanChecker | §5.4.2, Fig. 9 | TC-014 |
| FR-015 | UC-STU-05 | CoachEngine, QuestionHelp | §5.4.4, S5 | TC-015 |
| FR-016 | UC-STU-03, UC-STU-06 | AttemptService, MarkingPolicy, attempt, attempt_point | §5.1.2.7–8, §5.4.3 | TC-016 |
| FR-017 | UC-STU-06 | ResultScreen, MarkingPolicy.feedback | §5.2, S6 | TC-017 |
| FR-018 | UC-STU-07 | SolutionService.list, TopBadge | §5.1.2.9, S5 | TC-018 |
| FR-019 | UC-STU-07 | SolutionService.like, solution_like unique key | §5.1.2.11, Fig. 10 | TC-019 |
| FR-020 | UC-STU-07 | CommentService, solution_comment | §5.1.2.10, Fig. 10 | TC-020 |
| FR-021 | UC-STU-07 | SolutionDetailScreen, CodeWorkspace bridge | §5.5.1 S5A | TC-021 |
| FR-022 | UC-STU-09 | DiscussionService, question_discussion | §5.1.2.12, S5 | TC-022 |
| FR-023 | UC-STU-10 | QuestionService.stats, question_appearance | §5.1.2.6, S5 | TC-023 |
| FR-024 | UC-STU-13 | WalkthroughPlayer, Ink annotations | §5.4.7, S5 | TC-024 |
| FR-025 | UC-STU-03 | DraftStore, tab-route read | §5.2, §5.3.3 | TC-025 |
| FR-026 | UC-STU-14 | CoachEngine.prompts | §5.2, S9 | TC-026 |
| FR-027 | UC-STU-14 | CoachEngine.questionContext | §5.2, S9 | TC-027 |
| FR-028 | UC-STU-14 | CoachEngine.fileContext, AttachmentService | §5.2, S9 | TC-028 |
| FR-029 | UC-STU-14 | CoachEngine.roadmap, ProgressService | §5.4.4, S9 | TC-029 |
| FR-030 | UC-STU-15 | ProgressService, TopicProgress | §5.2, S10 | TC-030 |
| FR-031 | UC-STU-17 | CommunityService, feed filters | §5.2, S13 | TC-031 |
| FR-032 | UC-STU-08 | SolutionService.post, Composer | §5.2, S14 | TC-032 |
| FR-033 | UC-STU-11 | CodeWorkspace, Pseudo | §5.4.1, S11 | TC-033 |
| FR-034 | UC-STU-11 | Pseudo (tokeniser, parser, interpreter) | §5.4.1, S11 | TC-034 |
| FR-035 | UC-STU-11 | CodeReview | §5.4.5, S11 | TC-035 |
| FR-036 | UC-STU-12 | DiagramModel, FigureKit.inclinedPlane | §5.4.6, S12 | TC-036 |
| FR-037 | UC-TEA-01 | ClassService.create, class_group | §5.1.2.13, S17 | TC-037 |
| FR-038 | UC-TEA-01 | ClassService.detail, class_membership | §5.1.2.14, S18 | TC-038 |
| FR-039 | UC-TEA-01 | InsightService.question, attempt_point | §5.1.2.8, S18A | TC-039 |
| FR-040 | UC-TEA-01 | InsightService.student | §5.2, S18B | TC-040 |
| FR-041 | UC-TEA-02 | ShareService, class_share, class_share_question | §5.1.2.15–16, S19, Fig. 11 | TC-041 |
| FR-042 | UC-STU-02 | TeacherNoteService, teacher_note, notification | §5.1.2.17, S15 | TC-042 |
| FR-043 | UC-REV-01 | ReviewService.queue, review_item | §5.1.2.19, S7 | TC-043 |
| FR-044 | UC-REV-01 | ReviewService.decide, ReviewDetail | §5.3.2, S8, Fig. 12 | TC-044 |
| FR-045 | UC-REV-01 | MarkingPolicy.validate, publication guard | §5.4.3, Fig. 14 | TC-045 |
| FR-046 | All | MockRepository, data seed | §5.2, §5.5.1 | TC-046 |
| FR-047 | All | ContentPolicy, SampleLabel, copy audit | §5.6, §7.3 | TC-047 |
| NFR-001 | All | Build pipeline, single-file artifact | §3.4 | TC-NFR-001 |
| NFR-002 | All | Router, render strategy | §5.2 | TC-NFR-002 |
| NFR-003 | All | build.mjs size check | §3.4 | TC-NFR-003 |
| NFR-004 | UC-STU-11 | Pseudo safety counters | §5.4.1 | TC-NFR-004 |
| NFR-005 | All | Responsive layout, contained scrolling | §5.5.1 | TC-NFR-005 |
| NFR-006 | UC-STU-03 | DraftStore, AttemptService retry | §5.2, Fig. 13 | TC-NFR-006 |
| NFR-007 | UC-STU-04 | UploadControl, no network path | §5.6 | TC-NFR-007 |
| NFR-008 | All | Confirm dialog, list-state components | §5.5.1 | TC-NFR-008 |
| NFR-009 | UC-STU-01 | Auth adapter, Argon2id policy | §5.6 | TC-NFR-009 |
| NFR-010 | UC-STU-01 | RoleGuard, API authorisation middleware | §5.6 | TC-NFR-010 |
| NFR-011 | All | Reverse proxy, HSTS | §3.3, §5.6 | TC-NFR-011 |
| NFR-012 | All | Validation, output encoding, CSP, interpreter sandbox | §5.6 | TC-NFR-012 |
| NFR-013 | UC-REV-01, UC-TEA-02 | AuditService | §5.6 | TC-NFR-013 |
| NFR-014 | UC-STU-16 | Consent, privacy controls, retention | §5.6 | TC-NFR-014 |
| NFR-015 | All | Deployment topology and monitor | §3.3 | TC-NFR-015 |
| NFR-016 | All | PostgreSQL backup and restore | §3.3 | TC-NFR-016 |
| NFR-017 | All | Offline build, font fallback, error states | §3.3, §5.5.1 | TC-NFR-017 |
| NFR-018 | All | Design system, a11y rules | §5.5.1 | TC-NFR-018 |
| NFR-019 | All | Responsive breakpoints | §5.5.1 | TC-NFR-019 |
| NFR-020 | All | Usability-test protocol | §7 | TC-NFR-020 |
| NFR-021 | All | Token-only CSS | §5.5.1 | TC-NFR-021 |
| NFR-022 | All | Copy policy and audit | §5.6 | TC-NFR-022 |
| NFR-023 | All | Module layout, build, verify | §3.4, App. B | TC-NFR-023 |
| NFR-024 | All | Browser-support matrix | §3.4 | TC-NFR-024 |
| NFR-025 | All | API and database scaling design | §3.3 | TC-NFR-025 |

---

# 7. Test Considerations

## 7.1 Test Strategy

The design is testable at four levels:

1. **Unit tests** target pure domain logic: `MarkingPolicy.evaluate`, `MarkingPolicy.validate`, `ScanChecker.check`, `ProgressService.byTopic/weakTopics`, `CoachEngine.roadmap`, `DiagramModel.compute`, `CodeReview.review` and each construct of `Pseudo`. These run in Node with fixture objects and require no browser.
2. **Integration tests** target the controller → service → repository path: route parsing, draft survival, like/comment updates, share fan-out and review decisions. They run in a browser or a DOM test harness because the prototype has no framework test runner.
3. **System tests** target every route in a real browser: render, no console error, no horizontal overflow, keyboard reachability, mobile frame size and deep-link reload.
4. **Acceptance tests** target the SRS acceptance criteria with a small group of students and a teacher, using moderated tasks and the SUS questionnaire (NFR-020).

## 7.2 Test Environment and Tools

| Item | Value |
| --- | --- |
| Runtime | Node.js 20 LTS or later for scripts; current Chrome/Edge/Firefox/Safari for browser tests. |
| Static checks | `node scripts/verify.mjs` — data shapes, screens, routes, inspect notes, raw hex, gradients, forbidden copy, list states, build self-containment. |
| Syntax checks | `node --check src/app.js`, `node --check src/data.js`, and the same for each module. |
| Build check | `node build.mjs`; compare artifact size and hash; open the file from disk. |
| Browser audit | `node scripts/browser-audit.mjs` against a local server; every route, console errors, overflow, frame size, tab bar visibility. |
| Screenshots | `node scripts/screenshot.mjs` writes `docs/preview/*.png` for visual review. |
| Accessibility | axe-core (injected by the audit) plus manual keyboard and screen-reader checks. |
| Test data | Seeded mock data plus fixtures for empty, error, long-text, malformed-code and mismatch cases. |

## 7.3 Test Case Summary

The detailed cases use the IDs in §6. This table groups them by suite and states the expected evidence.

| Suite | Test IDs | Objective | Method | Expected result |
| --- | --- | --- | --- | --- |
| TS-01 Routing and shell | TC-010, TC-011, TC-NFR-002, TC-NFR-005 | Every route renders, tabs deep-link, no overflow. | Browser audit at five widths; reload each route. | All routes render; active tab correct; no horizontal scroll; no console error. |
| TS-02 Accounts and roles | TC-001–TC-003, TC-NFR-010 | Role separation and form validation. | Sign up as each role; attempt a forbidden route. | Allowed screens match the matrix; forbidden actions are absent. |
| TS-03 Catalogue | TC-006–TC-009 | Subject filter, search, topic tabs, progress. | Navigate `/topics`, `/topics/physics`, search, filter. | Correct subsets; counts update; empty state appears. |
| TS-04 Attempt and result | TC-012, TC-016, TC-017 | Submit creates a marked attempt. | Submit valid, empty and long answers. | Empty blocked; valid returns point results; total equals awarded sum. |
| TS-05 Upload and scan | TC-013, TC-014, TC-NFR-007 | File name, preview, deterministic scan, no transmission. | Attach image/PDF; scan with and without input; capture network. | Preview/name shown; no upload request; sample label visible; deterministic result. |
| TS-06 Question help and walkthrough | TC-015, TC-024, TC-025 | Help replies, authored steps, draft survival. | Use all help modes; switch tabs; scrub player. | Replies inline; steps fall back to mark scheme; draft and help preserved. |
| TS-07 Solutions | TC-018–TC-021, TC-019/020 | Sorting, badge, like, comment, detail, code bridge. | Like, unlike, comment, open detail, Try this solution. | Counts update; top badge correct; code loads in workspace. |
| TS-08 Discussion and stats | TC-022, TC-023 | Thread and history. | Post a comment; open a past and a practice question. | Comment appends; practice shows no appearances. |
| TS-09 Coach and progress | TC-026–TC-030, TC-NFR-020 | Prompts, attachment, roadmap, weak topics. | Ask for roadmap; attach question/file; open Progress. | Roadmap names weak topics; attachments shown; weak link opens Practice. |
| TS-10 Subject tools | TC-033–TC-036, TC-NFR-004 | Interpreter, review, diagram model. | Run valid, invalid and infinite programs; move sliders; review code. | Output/error/limit correct; readouts match formula; review lists steps. |
| TS-11 Teacher | TC-037–TC-041 | Classes, insight, student detail, share. | Open each seeded class/question/student; share a set. | Figures consistent; share recorded; notification created. |
| TS-12 Reviewer | TC-043–TC-045, TC-NFR-013 | Queue, decision, validation. | Approve, edit, reject without reason; mismatch fixture. | Decisions recorded; rejection requires reason; mismatch blocks approval. |
| TS-13 Copy and design rules | TC-047, TC-NFR-021, TC-NFR-022 | Tokens, copy, honesty. | Run verify script; read every student/teacher screen. | No raw hex/gradient; no forbidden words; sample labels present. |
| TS-14 Resilience | TC-NFR-006, TC-NFR-017 | Draft preservation and graceful failure. | Simulate failed submit; block font; disable network. | Draft kept; retry offered; app usable offline; font falls back. |
| TS-15 Build | TC-NFR-001, TC-NFR-003, TC-NFR-023 | Reproducible single file. | Two clean builds; open from disk. | Identical hash; ≤1 MB; no external `src` reference; app works. |

## 7.4 Non-Functional Verification

| NFR | Verification method | Evidence |
| --- | --- | --- |
| NFR-001, NFR-002 | Lighthouse and performance marks on a cold cache and a mid-range device profile. | Report with FCP/TTI and route-render percentiles. |
| NFR-003 | Build script prints bytes; CI fails above 1 MB. | Build log. |
| NFR-004 | Unit tests for step, depth and output limits; elapsed time. | Test output. |
| NFR-005, NFR-019 | Browser audit at 360/430/768/1024/1440 px. | `scrollWidth` comparison and screenshots. |
| NFR-006, NFR-017 | Failure-injection scenarios. | Manual test record. |
| NFR-007 | Network capture during upload and scan. | HAR file with no upload request. |
| NFR-008 | Manual destructive-action walkthrough. | Test record. |
| NFR-009–NFR-014, NFR-025 | Security review, API role tests, TLS scan, restore drill and load test in FYP-II. | Security checklist, API test output, scan report, load report. |
| NFR-015, NFR-016 | Uptime monitor and restore drill. | Monthly report and drill log. |
| NFR-018 | axe scan plus manual keyboard/screen-reader pass. | Accessibility report with defects and fixes. |
| NFR-020 | Moderated usability test, 8–12 participants, task log and SUS. | Usability report. |
| NFR-021, NFR-022 | Static verification script and copy audit. | Script output. |
| NFR-023, NFR-024 | Two builds, syntax checks, cross-browser smoke test. | Build hashes and browser matrix. |

## 7.5 Entry and Exit Criteria

- **Entry:** the build is current, static checks pass, the browser audit server is running, and the test data is seeded.
- **Exit:** all Must requirements have a passing test; no open Severity 1 or 2 defect; every Should requirement either passes or has an approved waiver; the traceability matrix has no empty design cell; the acceptance criteria in SRS §8 are evidenced.
- **Defect severity:** S1 = data loss, security exposure or a route that cannot render; S2 = a core task blocked; S3 = a workaround exists; S4 = cosmetic or copy.
- **Regression:** every fixed defect adds or updates a unit or browser check so the verification suite grows with the product.

## 7.6 Design-for-Testability Decisions

- Domain services are pure or repository-injected, so they can be tested without a browser.
- The repository interface allows fixture data for empty, error, long-text and mismatch cases without editing production data.
- Every screen is a route, so it can be loaded directly in a browser test.
- Every simulated output carries a stable label, so honesty can be asserted mechanically.
- The build is a pure function of `src/`, so reproducibility can be checked by hashing two builds.
- Safety limits in the interpreter are explicit constants, so boundary tests do not depend on timing.

---

# References

[1] IEEE Std 1016-2009, *IEEE Standard for Information Technology — Systems Design — Software Design Descriptions*, IEEE, 2009.

[2] IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*, IEEE, 1998.

[3] Object Management Group, *OMG Unified Modeling Language (OMG UML), Version 2.5.1*, OMG document formal/2017-12-05, 2017.

[4] ISO/IEC 25010:2011, *Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — System and software quality models*, ISO, 2011.

[5] W3C, "Web Content Accessibility Guidelines (WCAG) 2.1," W3C Recommendation, June 2018. [Online]. Available: https://www.w3.org/TR/WCAG21/

[6] Cambridge Assessment International Education, "Cambridge International AS & A Level Computer Science (9618)," syllabus page. [Online]. Available: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/

[7] Cambridge Assessment International Education, "Cambridge International AS & A Level Physics (9702)," syllabus page. [Online]. Available: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/

[8] OWASP Foundation, "OWASP Application Security Verification Standard 4.0.3," 2021. [Online]. Available: https://owasp.org/www-project-application-security-verification-standard/

[9] Excelerate project repository, "Source, build scripts, verification harness and revision specification," 2026. [Online]. Available: https://github.com/shareeqq/excelerate

---

# Appendices

## Appendix A — Figure Production Checklist

Use this checklist when drawing the diagrams in Lucidchart, draw.io or another UML-capable tool. Every figure must carry its number and caption in the SDS.

| Figure | Type | Must contain | Recommended layout | SDS section |
| --- | --- | --- | --- | --- |
| 1 | UML component/package | Client packages, services, repository, planned platform services, actors, interfaces. | Client left, services right, actors outside the boundary, planned components dashed. | §3.1 |
| 2 | Layered architecture | Presentation, Application, Domain, Data; browser APIs; planned services; downward call arrows. | Four stacked bands; side boxes for APIs/services. | §3.2 |
| 3 | UML deployment | Devices, browsers, CDN, API, PostgreSQL, object storage, identity, OCR/coach, protocols. | Devices top, CDN/API middle, data and external services bottom. | §3.3 |
| 4 | ER (crow's foot) | All entities in §5.1.1, PKs underlined, FKs, cardinalities. | Content entities centre, people/classes right, support tables edges. | §5.1.1 |
| 5 | UML class | Router, stores, services, repositories, subject tools; dependencies and composition. | Three packages (`ui`, `domain`, `data`); interfaces on the right. | §5.2 |
| 6 | DFD level 0 | Process 0, Student/Teacher/Reviewer, flows, browser storage (dashed). | Process centre, actors around, labels on every flow. | §5.3.1 |
| 7 | DFD level 1 | P1–P9, D1–D10, flows. | Processes in a grid, stores along the bottom, no crossing lines where avoidable. | §5.3.1 |
| 8 | Sequence — submit | Student, SolvePanel, AttemptService, MarkingPolicy, Repository, ResultScreen; 9 messages. | Lifelines left to right; activation bars; alt box for empty/failure. | §5.3.2 |
| 9 | Sequence — scan | Student, SolvePanel, DraftStore, ScanChecker, QuestionService; 8 messages. | Include the no-input branch. | §5.3.2 |
| 10 | Sequence — solution like/comment | Student, SolutionDetail, SolutionService, CommentService, Repository; 10 messages. | Two alt fragments: like toggle, comment. | §5.3.2 |
| 11 | Sequence — teacher share | Teacher, ShareScreen, ClassService, QuestionService, ShareService, Repository, NotificationService; 8 messages. | Include the validation alt. | §5.3.2 |
| 12 | Sequence — review | Reviewer, Queue, ReviewDetail, ReviewService, MarkingPolicy, Repository; 10 messages. | Include the mark-mismatch alt. | §5.3.2 |
| 13 | State — attempt | No attempt, Draft, Saved, Submitted, Marked, Failed; transitions and guards. | Linear left-to-right with a retry loop below. | §5.3.3 |
| 14 | State — review item | Draft, Auto-checked, Passed, Flagged, Approved, Rejected, Published. | Two branches after Auto-checked; return path to Draft. | §5.3.3 |
| 15 | Activity — solve | Start, open hub, answer/upload, scan, help, submit, result, retry/next/share, end. | Vertical flow with decision diamonds; parallel fork for subject workspaces. | §5.3.4 |
| 16 | Activity — share | Start, select classes, type branch, preview, validate, send, notify, end. | Vertical with a branch for note vs questions. | §5.3.4 |
| 17 | Activity — review | Start, queue, filter, open, validate marks, compare, comment, decision, end. | Vertical with a rejection loop back to comment. | §5.3.4 |
| 18 | Navigation flow | Three swimlanes and all routes in §5.5.1, notification dashed edges. | Student left, teacher middle, reviewer right. | §5.5.1 |
| 19 | Wireframes | S2, S3, S5 Solve, S5 Solutions, S5A, S6, S10, S11, S17, S18, S19, S7, S8. | 430 px mobile frame plus desktop side rail; annotate primary action. | §5.5.1 |

## Appendix B — Build, Run and Verify

```text
# development
python -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765/index.html

# static verification
node scripts/verify.mjs
node --check src/app.js
node --check src/data.js
node --check src/pseudo.js

# single-file build
node build.mjs

# optional browser audit (needs Chrome or Edge)
node scripts/browser-audit.mjs

# optional screenshots
node scripts/screenshot.mjs
```

The build must not leave an external reference to `src/styles.css`, `src/data.js` or `src/app.js` in `excelerate.html`. The artifact must open from disk and serve over GitHub Pages without change.

## Appendix C — Open Design Issues

| Issue | Decision needed | Owner | Impact if unresolved |
| --- | --- | --- | --- |
| Backend transport | Express vs Fastify, monolith vs split services | Project team | Low; repository interface isolates the choice. |
| Marking approach | OCR plus rule-based points vs model-assisted marking | Project team + supervisor | High for FR-016 beyond the prototype. |
| Coach guardrails | Allowed topics, refusal wording, logging of prompts | Project team + supervisor | High for BR-09/BR-10 in FYP-II. |
| File retention | 30 vs 90 days, and deletion on account close | Supervisor | Medium; affects NFR-014 and storage cost. |
| Reviewer onboarding | Admin-created accounts vs invitation flow | Project team | Low; out of the student MVP. |
| Pseudocode scope | Whether to add 2D arrays and real files in FYP-II | Arham Alvi | Medium; affects FR-034 and test volume. |
| Content licensing | Whether any licensed CAIE material will ever be imported | Supervisor | High; affects BR-12 and legal review. |
| Analytics privacy | Whether teachers see named students or aggregated data by default | Supervisor + pilot teacher | Medium; affects NFR-014 and UI copy. |





