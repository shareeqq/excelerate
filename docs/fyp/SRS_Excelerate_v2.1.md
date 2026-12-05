# Software Requirements Specification

## Excelerate: A Subject-Centric CAIE Examination Preparation Platform

**Version: 2.1**

| Field | Value |
| --- | --- |
| Project Code | To be confirmed |
| Supervisor | Sobia Iftikhar |
| Co-Supervisor | N/A |
| Project Team | Shareeq Rashid (23K-3044)<br>Arham Alvi (23K-2012)<br>Shahzad Hussain (23P-3068) |
| Submission Date | To be confirmed |

**FAST School of Computing**
National University of Computer and Emerging Sciences, Karachi Campus

---

## Document History

| Version | Name of person | Date | Description of change |
| --- | --- | --- | --- |
| 2.1 | Shareeq Rashid | 01/12/26 | Removed content-approval dependencies, renumbered business rules, corrected the teacher problem and objective, and added LangChain to the SRS. |
| 2.0 | Shareeq Rashid | 30/11/26 | Rewritten to specify the real product; earlier draft content removed. |

## Distribution List

| Name | Role | Date sent |
| --- | --- | --- |
| Sobia Iftikhar | Supervisor | 01/12/2026 |
|  | Co-Supervisor |  |
|  |  |  |

## Document Sign-Off

| Version | Sign-off authority | Signature | Sign-off date |
| --- | --- | --- | --- |
| 2.1 | Supervisor |  |  |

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
   Appendix A — Open Issues and TBD List
   Appendix B — Features not in this release
   Appendix C — Figure Production Checklist

---

# 1. Introduction

## 1.1 Purpose of Document

This Software Requirements Specification (SRS) defines the functional and non-functional requirements for **Excelerate: A Subject-Centric CAIE Examination Preparation Platform**, version 2.1. It is the agreed basis for the design in the Software Design Specification (SDS), for implementation, and for the acceptance tests that will judge the delivered system.

The document specifies the complete product as it will be built: a mobile application and a web application for Cambridge International AS and A Level students preparing for Computer Science (9618) and Physics (9702), with a server-backed platform for accounts, questions, marking, community, progress, study coaching and administration. Every requirement is normative. Where a value is not yet agreed, the document says **To be confirmed** and records the item in Appendix A.

## 1.2 Intended Audience

| Audience | How they use this document |
| --- | --- |
| Supervisor / co-supervisor | Review, challenge and approve the requirement baseline; assess completeness and scope. |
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
| Past paper question | A real CAIE question, organised by topic instead of by year, with its real mark scheme and a source line such as "9702 Paper 4, 2023". |
| Practice question | A new, unseen question written in the CAIE style, with its own mark scheme, labelled "Practice". |
| Mark scheme | The list of credit-worthy points a CAIE examiner uses to award marks. |
| Mark-scheme point | One credit-worthy statement in a mark scheme, carrying one or more marks. |
| Question hub | The screen that combines the Solve, Solutions, Discussion and Stats tabs for one question. |
| Pipeline run | One background job in which the system produces practice questions from a chosen subject, topic, difficulty and count. |
| Draft | The status of a practice question that the pipeline has created and that is not yet visible to anyone outside Reviewer and Admin screens. |
| AI check | An automated quality check of a draft for topic fit, difficulty fit, mark-scheme consistency and similarity to existing questions. |
| AI-checked | The status of a complete draft after its AI check; it is waiting for a Reviewer decision. |
| Published | The status of a practice question that a Reviewer or Admin has approved; only Published questions are visible to Students and Teachers. |
| Rejected | The status of a question that failed the pipeline's completeness rules or that a Reviewer turned down; it is kept on record and hidden from Students and Teachers. |
| Judge0 | An open-source service that executes submitted programs in an isolated sandbox. |
| PEG.js | An open-source parser generator used to translate CAIE pseudocode into a program the sandbox can run. |
| Qdrant | An open-source vector database used to find questions whose meaning is similar. |
| Embedding | A numeric representation of a question's text that allows similarity search. |
| RAG | Retrieval-augmented generation: retrieving relevant source material before a language model answers. |
| LLM | Large language model. |
| LangChain | An open-source framework for retrieval-augmented generation, used by the AI backend to ground model replies in retrieved question, mark-scheme and note passages. |
| AI study coach | The student-facing chat feature that explains method and mark schemes; it is labelled as AI and does not complete assessed work. |
| JWT | JSON Web Token, the signed token the API gateway issues after sign-in. |
| API gateway | The single entry point that authenticates requests, checks roles and forwards them to the correct service. |
| RBAC | Role-based access control. |
| FR | Functional requirement. |
| NFR | Non-functional requirement. |
| UC | Use case. |
| BR | Business rule. |
| TC | Test case. |
| MoSCoW | Prioritisation: Must have, Should have, Could have, Won't have in this release. |
| WCAG | Web Content Accessibility Guidelines. |
| DFD | Data-flow diagram. |
| ER | Entity–relationship. |
| UML | Unified Modeling Language. |
| API | Application programming interface. |
| SMTP | Simple Mail Transfer Protocol, used for transactional email. |
| MinIO | Open-source, S3-compatible object storage. |
| Redis | Open-source in-memory store used here as a job queue. |
| Docker Compose | A tool that starts a set of containers from one configuration file. |
| TBC | To be confirmed; recorded as an open issue in Appendix A. |

## 1.4 Document Conventions

- Section numbering follows the university SRS template. No section is deleted; a section that does not apply states "Not applicable" with a reason.
- Requirement identifiers are **FR-###** for functional requirements, **NFR-###** for non-functional requirements, **UC-ROLE-NN** for use cases, **BR-NN** for business rules and **TC-###** for test cases.
- Priority follows MoSCoW. A **Must** requirement is part of the accepted baseline; **Should** and **Could** requirements may be traded only with supervisor approval.
- The word **shall** marks a mandatory, testable requirement. **Should** marks a desirable requirement. Every requirement is a single, verifiable statement.
- Every functional requirement maps to exactly one use case in Section 4.3, and every use case lists exactly the requirements that map to it.
- Numbers that are initial targets are labelled as such and listed in Appendix A for confirmation with the supervisor.
- No student or teacher screen offers automatic answer creation, and interface copy avoids terms that imply it.

---

# 2. Overall Description

## 2.1 Project Background

Cambridge International AS and A Level students in Pakistan prepare for high-stakes examinations in Computer Science (9618) and Physics (9702). The syllabi reward precise use of subject conventions: in Computer Science, structured pseudocode and program design; in Physics, correct equations, units, significant figures and clear working. Past papers and mark schemes are published, but they are spread across many documents, and a mark scheme is written for examiners rather than learners.

Students commonly revise by attempting a paper, checking a printed mark scheme and moving on. That loop gives a mark but rarely explains *which* credit-worthy point was missed, why a method lost marks, or which topic should be revised next. Published revision platforms such as Save My Exams, Medly AI, Alevels.ai and Revision Village address parts of this problem, to the team's knowledge [1][2][3][4], but they tend to be either content libraries or general assistants. Excelerate is designed around the unit that matters in CAIE preparation: **one question, its mark scheme, and the student's attempt against it**.

Excelerate offers two kinds of question. A **past paper question** is a real CAIE question, reorganised by topic rather than by year, with its real mark scheme and a source line. A **practice question** is new material in the CAIE style, produced through a controlled content pipeline and reviewed before publication. Both kinds sit in the same screens, so a student moves from real exam practice to further practice without changing habit.

## 2.2 Problem Statement

| ID | Problem | Consequence for the user |
| --- | --- | --- |
| P1 | Mark schemes are examiner-facing; students see a final mark but not which credit-worthy point they missed. | Students repeat the same mistake because feedback is not diagnostic. |
| P2 | Revision material is fragmented across papers, PDFs, notes and videos. | Students lose time locating a question by topic and difficulty. |
| P3 | A question, its worked solutions, its discussion and its exam history are not connected. | Students cannot move from "I got this wrong" to "here is how others solved it" and "how often does this appear?" in one place. |
| P4 | Teachers need a reliable way to share notes, verify student solutions and take part in question discussions. | Without it, good explanations stay private and students cannot tell which shared solutions are sound. |
| P5 | Student-authored solutions vary in quality and are not tied to the mark scheme or reviewed. | Students may learn an incorrect method from an unmoderated answer. |
| P6 | General AI assistants can produce a complete answer with no honest boundary between help and assessed work. | Academic integrity is unclear and the student learns less. |
| P7 | Producing new, syllabus-aligned practice material at a consistent standard is slow and error-prone. | The bank cannot grow to cover every topic without disproportionate manual effort. |

Each problem maps to at least one objective in Section 2.6. P7 is addressed by the question pipeline specified in Section 4.3 (UC-ADM-02) and SDS §5.4.3.

## 2.3 Product Perspective

Excelerate is a **standalone, browser- and mobile-based, subject-centric examination-preparation platform**. It is not a replacement for a school's learning management system and does not deliver the CAIE syllabus; it organises practice around the syllabus's subjects and topics.

The product has four human roles — **Student**, **Teacher**, **Reviewer** and **Admin** — and one system boundary. A React Native mobile app and a React web app call an API gateway. The gateway authenticates each request, checks the role, and forwards it to the Node.js main backend for accounts, questions, attempts, community, progress, notifications and administration, or to the FastAPI AI backend, which uses LangChain RAG over an open-source language model, grounded by retrieval, for marking, the question pipeline and the study coach. PostgreSQL is the source of truth; Redis carries background jobs; Qdrant holds question embeddings; MinIO stores images and files. Judge0 executes pseudocode, a language-model service supports marking, the AI check and the coach, and an SMTP server sends email.

![Figure 1 — System context](diagrams/srs-fig-01-system-context-readable.png)

**Figure 1 — Context diagram.** The diagram shows the four human roles around the Excelerate platform and the three external services it calls: Judge0 for code execution, the language-model service for marking and coaching, and the email service for password reset and notifications.

## 2.4 Product Functions

| ID | Function | Summary |
| --- | --- | --- |
| F1 | Accounts and access | Registration for Students and Teachers, sign-in and sign-out, password reset, profile, four roles, and Admin-created Reviewer and Admin accounts. |
| F2 | Questions | Past paper questions organised by topic with filters, search, source lines and mark schemes; practice questions in the same screens; the question hub; the question pipeline from Draft to Published. |
| F3 | Attempts, marking and feedback | Typed, numeric and pseudocode answers marked point by point against the mark scheme, with a result that shows earned and missed points. |
| F4 | Pseudocode compiler | A Computer Science editor that translates CAIE pseudocode and runs it in a sandbox, with output and line-numbered errors. |
| F5 | Ecosystem | Community solutions and discussion, teacher notes, progress tracking, the AI study coach and notifications. |
| F6 | Administration | Source import and tagging, question and topic maintenance, similarity search, pipeline runs, user management and moderation. |

## 2.5 Project Scope

### In scope

- **Accounts and access.** Student and Teacher registration; sign-in and sign-out; password reset by email link; profile; roles; Admin-created Reviewer and Admin accounts. Subjects are a browsable catalogue, and no student is required to choose or store a subject at registration.
- **Questions.** Past paper questions organised by topic, with year, paper and difficulty filters, search, a source line and a mark scheme revealed only after submission; practice questions labelled "Practice"; one question hub with Solve, Solutions and Discussion tabs, and Stats as a Could.
- **Question pipeline.** Admin-started background runs that retrieve similar past paper questions, produce practice questions with mark schemes, reject incomplete drafts automatically, run an AI check, and pass complete drafts to a Reviewer queue for approval, edit or rejection.
- **Attempts and marking.** Typed, numeric and pseudocode answers marked against the mark scheme point by point, with earned and missed points and plain-language feedback.
- **Subject tool.** A Computer Science pseudocode compiler: editor, translation, sandbox execution, output and errors. No Physics subject tool is included in this release.
- **Ecosystem.** Community solutions with likes and comments; question discussion; teacher notes published by topic; progress by topic with weak-topic suggestions; an AI study coach; notifications; content reporting; reporting a marking outcome (Could).
- **Administration.** Import and tagging of source papers and mark schemes; question and topic maintenance; similarity search; pipeline runs; user management; moderation of reported content.

### Not in scope

| Item | Reason |
| --- | --- |
| Worked-solution walkthrough player (whiteboard, play/pause, steps) | The release concentrates on diagnostic marking and the question bank; a step player expands the content effort without changing the learning loop. |
| Physics diagram visualiser and circuit modelling tool | A committed Physics subject tool is not part of this release; the scope is the compiler for Computer Science. |
| Dry-run visualiser for Computer Science | It would duplicate the compiler's output console without adding a distinct learning outcome. |
| Classrooms: classes, class codes, per-class progress, class insight, student detail, sharing to a class | Deferred to a later release; this release supports teaching through notes, verified solutions and question discussions. |
| Marking photographed or handwritten working, including "scan and check", OCR and PDF/photo answers | Handwriting recognition cannot meet the accuracy target reliably across devices; typed, numeric and pseudocode answers are testable and fair. |
| O Level and other subjects | The syllabus and mark-scheme model is validated for 9618 and 9702 first; other subjects are added through data and settings after validation. |
| Payments, subscriptions and advertising | The product is an academic project with no commercial model in this release. |
| Video lessons and live classes | They require production and scheduling that fall outside the question-centred scope. |
| Proctoring | It is an institutional service, not part of the student learning loop. |
| School management-system integration | It is an institutional concern and is not needed for question practice. |

## 2.6 Project Objectives

| ID | Objective | Linked problem |
| --- | --- | --- |
| O1 | Make every mark-scheme point visible after an attempt, so a student can see exactly what was earned and missed. | P1 |
| O2 | Organise past paper and practice questions by topic, with filters, search and a source line, so a student reaches the right question quickly. | P2 |
| O3 | Connect a question to its mark scheme, solutions, discussion and exam history in one hub. | P3 |
| O4 | Give students evidence of weakness per topic and direct them to practice. | P1, P2 |
| O5 | Give Teachers a place to share notes, verify student solutions and take part in question discussions, and give Reviewers a controlled route to publish only sound questions. | P4, P5, P7 |
| O6 | Provide subject-specific help — a real pseudocode compiler and an AI study coach with explicit boundaries — without completing assessed work. | P6 |

## 2.7 Stakeholders

| Stakeholder | Interest / role | Key concerns |
| --- | --- | --- |
| Student (AS/A Level) | Primary user; practises questions, reads solutions, tracks progress, asks the coach. | Clear feedback, mobile use, honest help, no time wasted. |
| Teacher | Shares notes by topic, verifies student solutions and takes part in question discussions. | Low effort, control over what is published, useful material for students. |
| Reviewer | Checks AI-checked practice questions and decides Approve, Edit or Reject. | Consistent quality, traceable decisions, an efficient queue. |
| Admin | Manages users, imports content, runs the pipeline, maintains topics and moderates reports. | Reliable tools, clear run status, safe content operations. |
| Cambridge University Press & Assessment | Owner of the CAIE syllabi, past papers and mark schemes. | Accurate source lines and no claim of ownership over past paper content. |
| Supervisor / co-supervisor | Academic guidance and approval. | Rigour, scope control, originality, ethical conduct. |
| Evaluation committee / jury | Assesses the final year project. | Working demonstration, complete documentation, feasibility. |
| FAST School of Computing | Institutional owner of the project. | Academic standards, plagiarism compliance, data protection. |
| Future maintainer | Extends the product after submission. | Readable services, documented interfaces, reproducible deployment. |

## 2.8 User Classes and Characteristics

| User class | Description | Technical skill | Main functions used |
| --- | --- | --- | --- |
| Student | 16–19-year-old CAIE AS/A Level learner preparing for 9618 or 9702. | Medium; comfortable with mobile apps, web apps and typing answers. | F2, F3, F4, F5. |
| Teacher | Subject teacher who shares notes, verifies student solutions and takes part in question discussions. | Medium; uses school portals and documents. | F1, F2, F5. |
| Reviewer | Experienced teacher or content moderator who reviews practice questions. | Medium–high; understands mark schemes and question quality. | F2, F6. |
| Admin | Content and operations manager for the platform. | High; comfortable with content tools, user management and job status. | F1, F2, F6. |
| Supervisor / evaluator | Academic reviewer, not a daily user. | High domain knowledge, low product familiarity. | Demonstration routes and documentation. |
| Maintainer / developer | Extends or repairs the system. | High. | SDS, service interfaces, deployment configuration. |

## 2.9 Operating Environment

- **Mobile app:** React Native on Android 10 and later and iOS 15 and later. Minimum practical screen width 360 dp.
- **Web app:** React with TypeScript, running in the latest two versions of Chrome, Edge, Firefox and Safari. Minimum viewport 360 CSS pixels; the layout scales to desktop.
- **Server:** Linux host running Docker containers through Docker Compose. Node.js main backend, FastAPI AI backend with LangChain RAG over an open-source language model, PostgreSQL, Redis, Qdrant and MinIO. A reverse proxy terminates TLS and sets security headers.
- **External services:** Judge0 for sandboxed execution; a language-model service reached by the AI backend; an SMTP server for transactional email.
- **Network:** HTTPS is required for all client and service traffic. The clients are online-first; an unsent answer is preserved locally and re-offered after a lost connection.

## 2.10 Design and Implementation Constraints

1. **Free and open-source technology only.** Every library, service and runtime in the delivered system must carry an open-source licence compatible with the project. No paid API or proprietary component is required at run time.
2. **Two clients, one API.** The mobile app and the web app use the same API and the same roles; neither client holds business rules that the other lacks.
3. **Four roles.** Student, Teacher, Reviewer and Admin. Reviewer and Admin accounts are created only by an Admin.
4. **No user-authored questions.** Students and Teachers cannot create questions. Practice questions are produced only by the background pipeline, and only a Reviewer or Admin changes a question's status.
5. **Typed answers only.** Answers are typed text, a numeric value or pseudocode. Image and PDF attachments are allowed only on community posts and teacher notes.
6. **AI labelling and boundaries.** Every AI-assisted feature is labelled, and the study coach never writes a complete answer for submission.
7. **Content rights.** Past paper content remains the property of its original owner; every past paper question shows its source line, and the platform is non-commercial and educational. The product states that it is not affiliated with or endorsed by CAIE.
8. **One topic per question.** A question belongs to exactly one topic, and every topic belongs to exactly one subject.
9. **Deployment.** The complete stack starts with one Docker Compose command on one Linux host.
10. **Open-source AI stack.** The AI backend uses FastAPI with LangChain RAG over an open-source language model, grounded by retrieval.

## 2.11 Assumptions and Dependencies

### Assumptions

- A1: Students have a smartphone or a computer with a current browser and an intermittent internet connection.
- A2: Students can type their working; photographed or handwritten working is not part of this release.
- A3: The 9618 and 9702 syllabus structure remains stable for the project period.
- A4: A mark scheme can be represented as an ordered list of short statements, each carrying one or more marks.
- A5: Past paper questions and mark schemes carry a source line and remain the property of their original owner.
- A6: Reviewers are available to decide on practice questions within a reasonable waiting time.
- A7: Open-source language models and embedding models of sufficient quality are available to the team.
- A8: Judge0's resource limits are sufficient for the pseudocode programs used in 9618.

### Dependencies

- D1: CAIE 9618 and 9702 syllabi, past papers and mark schemes, used as source material with source lines shown.
- D2: Judge0 sandbox service.
- D3: An open-source language-model service for marking, the AI check and the coach, accessed through the AI backend's LangChain retrieval-augmented generation.
- D4: An SMTP server for password reset and notification email.
- D5: PostgreSQL, Redis, Qdrant and MinIO, all open source.
- D6: A Linux host with Docker and Docker Compose for deployment.
- D7: Android and iOS build tooling and store or distribution access for the mobile app during evaluation.

## 2.12 Business Rules

| ID | Rule | Source |
| --- | --- | --- |
| BR-01 | A user has exactly one role: Student, Teacher, Reviewer or Admin. Role determines navigation and allowed actions. | Product model |
| BR-02 | Subjects are browsable catalogue areas, not enrolments. A student is never required to choose or store a subject. | Approved revision |
| BR-03 | Only Published questions are visible to Students and Teachers. Draft, AI-checked and Rejected questions are visible only to Reviewers and Admins. | Content-quality policy |
| BR-04 | The number of marks in a question's mark scheme must equal the question's total marks. | Marking policy |
| BR-05 | A solution has at most one like per user; the highest-liked solution carries the "Top solution" badge. | Community policy |
| BR-06 | Attempts are private to the student who made them, except for aggregate counts that contain no identity. | Learning policy |
| BR-07 | The study coach explains method and mark schemes; it does not produce a complete answer for submission. | Academic-integrity policy |
| BR-08 | Practice questions are created only by the background question pipeline; no student or teacher can create a question. | Content policy |
| BR-09 | Only a Reviewer or Admin changes a question's status, and every change is recorded in the audit trail. | Content policy |
| BR-10 | Each question has exactly one topic, and each topic belongs to exactly one subject. | Data policy |
| BR-11 | A user may edit or delete only their own posts, comments and notes; moderators may hide or remove content under BR-09 and the moderation policy. | Community policy |

## 2.13 Legal, Ethical and Regulatory Requirements

- **Copyright and content ownership.** Cambridge University Press & Assessment owns the CAIE syllabi, past papers, mark schemes and figures. Every past paper question shows its source line, the platform is non-commercial and educational, and past paper content is not claimed as the platform's own. Excelerate is not affiliated with, endorsed by or sponsored by Cambridge University Press & Assessment or CAIE.
- **Privacy and data protection.** Student names, email addresses, answers, attempts, coach conversations, community posts and notes are personal data. The system collects only what the service needs, obtains consent at registration, supports export and deletion, encrypts data in transit and at rest, and defines retention periods. The design follows the Pakistan Personal Data Protection Act 2023 and, where participants are elsewhere, the UK/EU GDPR.
- **Minors.** Many A Level students are under 18. Public profiles use display names, never full identities or email addresses. Coach conversations and attempts are visible only to the student and to authorised staff for support, and are never published.
- **Academic integrity.** Marking feedback, hints and the study coach are study aids. They must not complete assessed work, and the interface must make that boundary explicit. Teachers and Reviewers can see when a solution was posted and by whom.
- **AI labelling.** Marking assistance, the AI check and the study coach are labelled as AI-assisted. Model output is attributable, reviewable and overridable by a human.
- **Accessibility.** The web app targets WCAG 2.2 Level AA and both apps use accessible, labelled controls. See NFR-023.
- **Open-source licences.** Every dependency and service is open source. Licences are recorded in the repository and checked before release.
- **Institutional policy.** The project follows FAST-NUCES academic-integrity, plagiarism and research-ethics requirements. Usability testing requires participant consent and anonymised results.

---

# 3. External Interface Requirements

## 3.1 User Interfaces

Excelerate has two clients with one design system: a **React Native mobile app** and a **React web app**. Both use the same information architecture, the same role-based navigation and the same components; the mobile app uses a bottom tab bar, and the web app uses a side rail on wide screens and the same bottom bar on narrow screens.

| UI area | Requirement |
| --- | --- |
| Visual language | Warm neutral surfaces, one crimson brand colour for primary actions and active states, 2 px corner radius, no gradients. Colour comes from shared design tokens. |
| Navigation | Student: Home, Topics, Community, Coach, Progress. Teacher: Home, Community, My notes, Profile. Reviewer: Queue, Community, Profile. Admin: Runs, Content, Users, Reports, Profile. |
| Screen states | Every main list defines **loading**, **empty** and **error** states. Errors are plain-language, recoverable and never expose stack traces. |
| Forms | Every input has a visible label; validation messages appear next to the field; destructive or irreversible actions require confirmation. |
| Questions | The question header (breadcrumb, badges, source, stem) remains above the hub tabs; switching tabs never hides or resets the question. |
| Answers | The Solve tab offers typed text, a numeric value or pseudocode, according to the question. No photograph or PDF is accepted as an answer. |
| Feedback | Marking results show earned and missed mark-scheme points with a short comment. AI-assisted features carry the AI label. |
| Files | Community posts and teacher notes accept an image or PDF, show the file name, offer removal and show a preview where possible. |
| Accessibility | Visible focus, 44 × 44 CSS-pixel minimum touch targets, text alternatives for icons, semantic headings, `aria-live` for asynchronous results and reduced-motion support. |
| Copy | Student and Teacher screens offer no automatic answer creation and use no wording that implies it; question statuses appear only on Reviewer and Admin screens. |

The full screen inventory is specified in SDS §5.5.1.

## 3.2 Hardware Interfaces

**Not applicable.** Excelerate has no direct hardware interface: there are no sensors, actuators, serial ports or specialised peripherals. It uses standard touch, keyboard and pointer input. Minimum practical hardware is an Android 10 or iOS 15 device, or a computer capable of running a current browser, with at least 2 GB of RAM.

## 3.3 Software Interfaces

| External software / API | Version | Purpose | Data exchanged |
| --- | --- | --- | --- |
| API gateway | Latest stable, fixed at implementation | Single entry point for both clients; authenticates JWTs and enforces roles. | JSON request and response bodies over HTTPS. |
| PostgreSQL | Latest stable, fixed at implementation | Source of truth for users, questions, attempts, community, progress, notifications and administration. | SQL over the private container network. |
| Redis | Latest stable, fixed at implementation | Job queue for pipeline runs and short-lived caches. | Job identifiers, payloads and status. |
| Qdrant | Latest stable, fixed at implementation | Vector search over question embeddings. | Question ID, embedding vector and filter payload. |
| MinIO | Latest stable, fixed at implementation | Object storage for note and community attachments. | Object key, metadata and short-lived signed URL. |
| Judge0 | Latest stable, fixed at implementation | Execute translated pseudocode in an isolated sandbox. | Program source, standard input; stdout, stderr, status and resource use. |
| Language-model service | Latest stable, fixed at implementation | Marking judgments, the pipeline AI check and the study coach through LangChain RAG in the FastAPI AI backend. | Prompt context and retrieved passages; labelled response, confidence and reasons. |
| SMTP server | Latest stable, fixed at implementation | Password-reset links and notification email. | Recipient, subject and body. |

## 3.4 Communication Interfaces

- **Transport:** HTTPS with TLS 1.2 or later for every client and service call; HSTS enabled at the reverse proxy.
- **Formats:** JSON (`application/json; charset=utf-8`) for API calls; `multipart/form-data` for community and note attachments; dates in ISO 8601, timestamps in UTC, identifiers as opaque strings.
- **Timeouts and retries:** client requests time out after 15 seconds. Idempotent GET requests retry twice with exponential backoff. Writes use an idempotency key and are not retried automatically without one.
- **Notifications:** the clients fetch notifications on foreground and every 60 seconds while open; email is used only for password reset and account notices.
- **Service calls:** the main backend calls the AI backend and Judge0 over the private network with a service token; the AI backend calls the language-model service through LangChain and retrieves from Qdrant.
- **Email:** transactional only; no marketing email without consent.

---

# 4. Functional Requirements

## 4.1 Functional Hierarchy

1. **Accounts and access**
   1.1 Student and Teacher registration
   1.2 Sign in and sign out
   1.3 Password reset by email link
   1.4 Profile, export and deletion
   1.5 Four roles; Admin-created Reviewer and Admin accounts
2. **Questions**
   2.1 Past paper questions by topic, with filters, search and source lines
   2.2 Practice questions in the same screens
   2.3 Question hub: Solve, Solutions, Discussion and Stats
   2.4 Question pipeline: run, retrieval, drafts, completeness, AI check, review queue
   2.5 Reviewer decisions and audit
3. **Attempts, marking and feedback**
   3.1 Answer modes: typed text, numeric value, pseudocode
   3.2 Hybrid point-by-point marking
   3.3 Result and feedback
   3.4 Retry, next question and share my solution
   3.5 Report a marking outcome as incorrect (Could)
4. **Subject tools**
   4.1 Computer Science pseudocode compiler: editor, translation, sandbox run, output and errors
   4.2 Supported-construct help and program input
5. **Ecosystem**
   5.1 Community solutions, likes, comments and feed filters
   5.2 Question discussion
   5.3 Teacher notes and verified solutions
   5.4 Progress by topic, weak topics and suggestions
   5.5 AI study coach
   5.6 Notifications
   5.7 Content reporting
6. **Administration**
   6.1 Source import and tagging
   6.2 Question, topic and similarity management
   6.3 Pipeline runs
   6.4 User management
   6.5 Moderation of reported content

## 4.2 Use Case Diagram

![Figure 2 — Use case overview](diagrams/srs-fig-02-use-case-overview.png)

**Figure 2 — Use case diagram.** The diagram shows the four actors, the twenty-five use cases of Section 4.3 inside the Excelerate boundary, and the external services Judge0, the language-model service and the email service as secondary actors. Solve and submit a question includes View result and feedback.

## 4.3 Use Case Descriptions

### UC-STU-01 — Register account

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-01 |
| Use case name | Register account |
| Actor(s) | Visitor (Student or Teacher) |
| Priority | Must |
| Description | A visitor creates a Student or Teacher account and enters the role-appropriate home screen. |
| Trigger | The visitor selects "Create account". |
| Pre-conditions | The visitor has the app or web app and a valid email address. |
| Post-conditions | The account exists with exactly one role, the visitor is signed in, and no subject is stored on the account. |
| Related requirements | FR-001, FR-005 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the registration screen. | Shows the display-name, email and password fields and the Student or Teacher choice. |
| 2 | Enters valid details, accepts the privacy notice and submits. | Validates the fields, creates the account, signs the user in and opens the home screen for the chosen role. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The email is already registered. | Shows an inline error and offers sign-in or password reset. |
| 2b | The password does not meet the rules. | Lists the unmet rule next to the field and keeps the entered values. |
| 2c | The privacy notice is not accepted. | Blocks registration and explains why consent is required. |
| 2d | The account service is unavailable. | Shows a retryable error and creates no partial account. |

### UC-STU-02 — Log in and log out

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-02 |
| Use case name | Log in and log out |
| Actor(s) | Student, Teacher, Reviewer, Admin |
| Priority | Must |
| Description | A registered user signs in, receives a role-appropriate session, and can sign out. |
| Trigger | The user opens the sign-in screen or selects "Sign out". |
| Pre-conditions | For sign-in, the user has an active account. |
| Post-conditions | The user has an authenticated session or, after sign-out, no session. |
| Related requirements | FR-002, FR-003 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Enters email and password and submits. | Verifies the credentials and issues a short-lived JWT and a refresh token. |
| 2 | — | Opens the home screen for the account's role and hides every control of another role. |
| 3 | Selects "Sign out". | Revokes the session and returns to the sign-in screen. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | The credentials are invalid. | Shows a generic error and does not reveal whether the email exists. |
| 1b | The account is deactivated. | Explains that the account is not active and offers support contact. |
| 2a | The session expires during use. | Saves unsent work where possible and asks the user to sign in again. |
| 2b | A role-restricted route is requested. | Returns a forbidden response and keeps the user on an allowed screen. |

### UC-STU-03 — Reset password

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-03 |
| Use case name | Reset password |
| Actor(s) | Student, Teacher, Reviewer, Admin; email service (secondary) |
| Priority | Should |
| Description | A user who has forgotten a password requests a single-use reset link by email and sets a new password. |
| Trigger | The user selects "Forgot password". |
| Pre-conditions | The user has an active account and access to its email address. |
| Post-conditions | The password is replaced, the reset token is consumed, and existing sessions may be revoked. |
| Related requirements | FR-004 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Enters the account email and submits. | Sends a reset link to that address if an account exists. |
| 2 | Opens the link and enters and confirms a new password. | Validates the token and the password rules, stores the new hash and marks the token used. |
| 3 | — | Signs the user in or returns to sign-in with a confirmation. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | No account matches the email. | Shows the same neutral confirmation and sends nothing. |
| 2a | The link has expired after 60 minutes or was used. | Explains that the link is no longer valid and offers a new request. |
| 2b | The new password fails the rules. | Lists the unmet rule and keeps the fields. |

### UC-STU-04 — Browse past paper questions

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-04 |
| Use case name | Browse past paper questions |
| Actor(s) | Student, Teacher |
| Priority | Must |
| Description | A user browses subjects and topics, filters past paper questions by year, paper and difficulty, searches their text and opens a question hub. |
| Trigger | The user opens Topics or a subject card. |
| Pre-conditions | Published past paper questions exist for the topic. |
| Post-conditions | The user sees a filtered question list and can open a Published question. |
| Related requirements | FR-010, FR-011, FR-012, FR-014, FR-066 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Topics. | Lists every subject as a catalogue area and every topic within it, with no enrolment step. |
| 2 | Chooses Physics, then Kinematics. | Shows the topic page with past paper questions and filters. |
| 3 | Applies year, paper and difficulty filters or enters a search term. | Returns matching Published past paper questions with their source lines. |
| 4 | Opens a question. | Opens the question hub with the header and Solve tab. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The topic has no Published questions. | Shows the empty state and a link to another topic. |
| 3a | No question matches the filters. | Shows "No questions match" and keeps the filters available. |
| 3b | A request would return a Draft, AI-checked or Rejected question. | The system omits it and exposes no status or content. |

### UC-STU-05 — Browse practice questions

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-05 |
| Use case name | Browse practice questions |
| Actor(s) | Student, Teacher |
| Priority | Must |
| Description | A user browses Published practice questions in the same topic screens, each labelled "Practice", and opens a question hub. |
| Trigger | The user selects the Practice filter or a practice question. |
| Pre-conditions | Published practice questions exist. |
| Post-conditions | The user sees practice questions and can open one. |
| Related requirements | FR-013 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens a topic and selects Practice. | Lists Published practice questions, each tagged "Practice". |
| 2 | Applies the available filters or search. | Returns matching practice questions. |
| 3 | Opens a question. | Opens the same question hub used for past paper questions. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | No Published practice questions exist for the topic. | Shows the empty state and offers past paper questions instead. |
| 3a | The question was withdrawn after the list was loaded. | Shows "This question is no longer available" and returns to the list. |

### UC-STU-06 — Solve and submit a question

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-06 |
| Use case name | Solve and submit a question |
| Actor(s) | Student |
| Priority | Must |
| Description | The student reads a question, writes a typed, numeric or pseudocode answer, submits it and receives a marked result. |
| Trigger | The student opens a question and selects an answer mode. |
| Pre-conditions | The question is Published and the student is signed in. |
| Post-conditions | A new attempt is stored, marked, and shown through UC-STU-07. |
| Related requirements | FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the Solve tab. | Shows the question header, the answer area for the question type, and Save for later. |
| 2 | Types an answer, a numeric value or pseudocode. | Preserves the answer locally and server-side when submitted. |
| 3 | Selects Submit. | Validates that the answer is not empty, creates one attempt with a UTC timestamp and calls marking. |
| 4 | — | Shows the result through UC-STU-07. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 3a | The answer is empty. | Blocks submission and explains what is missing. |
| 3b | A retry repeats the same submission request. | Returns the original attempt instead of creating a duplicate. |
| 3c | The marking service is unavailable. | Saves the attempt, explains that marking is delayed and offers a later retry. |
| 3d | The student closes the app before submitting. | Restores the unsent answer on return. |

### UC-STU-07 — View result and feedback

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-07 |
| Use case name | View result and feedback |
| Actor(s) | Student; language-model service (secondary) |
| Priority | Must |
| Description | The student sees the mark, each mark-scheme point as earned or missed, a short comment on each missed point, and the next actions. |
| Trigger | A submission completes marking, or the student opens a past attempt. |
| Pre-conditions | An attempt exists for the student and question. |
| Post-conditions | The student understands which points were missed and can retry, move to the next question or share a solution. |
| Related requirements | FR-023, FR-024, FR-025, FR-026, FR-027, FR-065 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the result. | Shows awarded and total marks, every mark-scheme point with earned or missed state, and feedback. |
| 2 | Selects Retry, Next question or Share my solution. | Starts a new attempt, opens the next question or opens the solution composer. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | Marking is still running. | Shows progress and updates without a reload. |
| 1b | Marking failed. | Shows the saved answer, a plain-language message and a retry action. |
| 1c | The awarded total would exceed the question total. | Caps it at the total and records the inconsistency for review. |

### UC-STU-08 — Run pseudocode

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-08 |
| Use case name | Run pseudocode |
| Actor(s) | Student, Judge0 (secondary) |
| Priority | Must |
| Description | The student writes CAIE pseudocode in the editor, translates it, runs it in the sandbox and reads the output or a line-numbered error. |
| Trigger | The student opens the code workspace for a Computer Science question. |
| Pre-conditions | The student is signed in and the question is Published. |
| Post-conditions | The program has run or failed with a clear message; the editor keeps the source. |
| Related requirements | FR-028, FR-029, FR-030, FR-031, FR-032 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the code workspace. | Shows the question, a starting template and the editor. |
| 2 | Writes or edits pseudocode and optionally enters input values. | Keeps the source in the editor and sends it only on Run. |
| 3 | Selects Run. | Translates with the PEG.js grammar, executes in Judge0 with the stated limits and shows output or errors with pseudocode line numbers. |
| 4 | Selects Reset or opens the help screen. | Restores the template or lists the supported constructs. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 3a | The pseudocode has a syntax error. | Reports the line and a plain message without running. |
| 3b | The program exceeds time, memory or output limits. | Stops it, explains which limit was reached and shows any output produced. |
| 3c | Judge0 is unavailable. | Keeps the source and offers a retry later. |

### UC-STU-09 — Share a solution

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-09 |
| Use case name | Share a solution |
| Actor(s) | Student |
| Priority | Must |
| Description | The student posts a worked solution for a question, with optional pseudocode and an optional image or PDF, and sees it in that question's Solutions tab after previewing it. |
| Trigger | The student selects "Share a solution" from a question or the result. |
| Pre-conditions | The student is signed in and the question is Published. |
| Post-conditions | The solution is stored, attributed and visible in the question's Solutions tab. |
| Related requirements | FR-033 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Writes the method, optionally adds pseudocode and a file. | Validates the text length, file type and size, and shows a preview. |
| 2 | Selects Post. | Stores the solution, links it to the question and author, and shows it in the Solutions tab. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | The file type or size is not allowed. | Rejects it with the allowed types and limits. |
| 2a | The post is empty. | Blocks posting and explains that a method is required. |
| 2b | The upload fails. | Keeps the text and offers a retry. |

### UC-STU-10 — Like and comment on solutions

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-10 |
| Use case name | Like and comment on solutions |
| Actor(s) | Student, Teacher, Reviewer, Admin (read-only for non-students) |
| Priority | Should |
| Description | Users read the community feed and a solution, and students like or unlike it and add comments or replies. |
| Trigger | The user opens Community or a solution. |
| Pre-conditions | The user is signed in; the solution exists and is visible. |
| Post-conditions | The like or comment is stored, counts update, and the Top solution badge reflects the ranking. |
| Related requirements | FR-034, FR-035 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Community and filters by subject, topic, question type or year, or searches. | Shows matching solutions with likes, comment counts and badges. |
| 2 | Opens a solution and selects Like. | Records one like for that user and solution and updates the count. |
| 3 | Writes a comment or reply and posts it. | Stores it, shows it in chronological order and notifies the author where appropriate. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The user has already liked the solution. | Removes the like instead of adding a second one. |
| 2b | A staff account selects Like or Comment. | Hides the actions and shows the feed read-only. |
| 3a | The comment is empty or too long. | Blocks it and explains the limit. |

### UC-STU-11 — Take part in discussion

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-11 |
| Use case name | Take part in discussion |
| Actor(s) | Student, Teacher, Reviewer, Admin |
| Priority | Should |
| Description | A user reads and adds to the single question-level discussion thread, which is separate from solution comments. |
| Trigger | The user opens the Discussion tab of a question. |
| Pre-conditions | The user is signed in and the question is Published. |
| Post-conditions | The post is stored against the question and shown chronologically. |
| Related requirements | FR-037 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Discussion. | Shows the thread and an empty state when there are no posts. |
| 2 | Writes a post and submits it. | Validates, stores and displays it in order. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The post is empty. | Blocks it and keeps the draft. |
| 2b | The post is reported by another user. | Keeps it visible until a moderator decides, and notifies the moderator queue. |

### UC-STU-12 — View progress and weak topics

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-12 |
| Use case name | View progress and weak topics |
| Actor(s) | Student |
| Priority | Must |
| Description | The student sees marks per topic, the full attempt history, up to three weak topics and a practice suggestion for each. |
| Trigger | The student opens Progress. |
| Pre-conditions | The student has at least one attempt. |
| Post-conditions | The student understands which topics are weakest and can open a suggested question. |
| Related requirements | FR-039, FR-040 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Progress. | Shows marks per topic, attempt history and, where data exists, a progress-over-time chart. |
| 2 | Selects a weak topic or a suggestion. | Opens the filtered practice list for that topic. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | The student has no attempts. | Explains that progress starts with the first attempt and offers a starter topic. |
| 1b | A topic has too few attempts to rank. | Excludes it from the weak list and says so. |

### UC-STU-13 — Ask the study coach

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-13 |
| Use case name | Ask the study coach |
| Actor(s) | Student, language-model service (secondary) |
| Priority | Should |
| Description | The student chats with the AI study coach, optionally attaching a question or one of their attempts, and receives explanations, hints and revision suggestions. |
| Trigger | The student opens Coach and sends a message. |
| Pre-conditions | The student is signed in. |
| Post-conditions | The message and reply are stored in that student's coach history, and the reply is labelled as AI. |
| Related requirements | FR-041, FR-042, FR-043, FR-044 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Coach and sends a message, optionally with a question or attempt attached. | Loads the student's progress summary and retrieves relevant question and mark-scheme passages. |
| 2 | — | Answers with an explanation, hint or revision suggestion, labelled as AI, and stores the exchange. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | The request would produce a complete answer for submission. | Declines that part, explains the boundary and offers a method-level hint instead. |
| 1b | The student asks about an unrelated topic. | Redirects to study help and stays within the guardrails. |
| 2a | The language-model service is unavailable. | Says so plainly, keeps the message and offers a retry. |

### UC-STU-14 — Manage profile

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-14 |
| Use case name | Manage profile |
| Actor(s) | Student, Teacher, Reviewer, Admin |
| Priority | Should |
| Description | A user views and edits display name and email, requests an export of their own data, or requests deletion of the account. |
| Trigger | The user opens Profile. |
| Pre-conditions | The user is signed in. |
| Post-conditions | Changes are saved or the export or deletion request is recorded. |
| Related requirements | FR-006, FR-007 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Profile. | Shows display name, email, role and join date. |
| 2 | Edits display name or email and saves. | Validates and saves the change. |
| 3 | Requests an export or deletion. | Starts the request, confirms the effect and records it. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The new email is already used. | Rejects it with an inline error. |
| 3a | The user has published content. | Explains what will be removed or anonymised before deletion proceeds. |

### UC-STU-15 — View teacher notes

| Field | Value |
| --- | --- |
| Use case ID | UC-STU-15 |
| Use case name | View teacher notes |
| Actor(s) | Student |
| Priority | Must |
| Description | The student browses teacher notes grouped by topic, sees a New badge for unseen notes, and downloads an attachment. |
| Trigger | The student opens Notes or a note notification. |
| Pre-conditions | Published teacher notes exist for the chosen subject. |
| Post-conditions | The note is shown and its unseen badge clears. |
| Related requirements | FR-048 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Notes and filters by subject or topic. | Lists notes grouped by topic with titles, authors and New badges. |
| 2 | Opens a note. | Shows the body and offers the attachment as a short-lived download. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | No notes exist. | Shows the empty state and a link back to topics. |
| 2a | The attachment has been removed. | Shows the body and explains that the file is unavailable. |

### UC-ALL-01 — View notifications

| Field | Value |
| --- | --- |
| Use case ID | UC-ALL-01 |
| Use case name | View notifications |
| Actor(s) | Student, Teacher, Reviewer, Admin |
| Priority | Should |
| Description | A signed-in user sees role-appropriate notifications with read and unread state, and opens the related screen. |
| Trigger | The user opens Notifications or the unread indicator. |
| Pre-conditions | The user is signed in. |
| Post-conditions | The selected notification is marked read and its target screen opens. |
| Related requirements | FR-045 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Notifications. | Lists notifications for the user's role, newest first, with unread state. |
| 2 | Opens an item. | Marks it read and opens the related question, solution, note or review. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | There are no notifications. | Shows the empty state. |
| 2a | The target has been removed. | Marks the item read and explains that the content is no longer available. |

### UC-ALL-02 — Report content

| Field | Value |
| --- | --- |
| Use case ID | UC-ALL-02 |
| Use case name | Report content |
| Actor(s) | Student, Teacher, Reviewer, Admin |
| Priority | Should |
| Description | A signed-in user reports a solution, comment, discussion post or note with a reason, and the report enters the moderation queue. |
| Trigger | The user selects "Report" on a piece of content. |
| Pre-conditions | The content exists and the user can see it. |
| Post-conditions | A report record exists with the reporter, target, reason and time. |
| Related requirements | FR-038 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Selects Report and a reason. | Confirms that the report will be reviewed and stores it. |
| 2 | — | Adds the report to the Admin moderation queue. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | The user reports the same target twice. | Prevents the duplicate and explains that a report is already open. |
| 1b | The report form is submitted without a reason. | Blocks it and asks for a reason. |

### UC-TEA-01 — Publish a teacher note

| Field | Value |
| --- | --- |
| Use case ID | UC-TEA-01 |
| Use case name | Publish a teacher note |
| Actor(s) | Teacher |
| Priority | Must |
| Description | A teacher publishes, edits or deletes a note with a title, body, subject, topic and optional image or PDF. |
| Trigger | The teacher opens My notes and selects "New note". |
| Pre-conditions | The teacher is signed in and the subject and topic exist. |
| Post-conditions | The note is published to students, updated, or removed. |
| Related requirements | FR-046, FR-047 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Writes a title and body, chooses subject and topic, and optionally attaches a file. | Validates the fields and shows a preview. |
| 2 | Selects Publish. | Stores the note, notifies students watching the topic and lists it under My notes. |
| 3 | Selects Edit or Delete on an existing note. | Saves the change or removes the note after confirmation. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The title or body is empty. | Blocks publishing and explains what is missing. |
| 2b | The file type or size is not allowed. | Rejects it and states the limits. |

### UC-TEA-02 — Verify a solution

| Field | Value |
| --- | --- |
| Use case ID | UC-TEA-02 |
| Use case name | Verify a solution |
| Actor(s) | Teacher |
| Priority | Could |
| Description | A teacher marks a shared solution as verified, and students see the label. |
| Trigger | The teacher opens a solution in the community. |
| Pre-conditions | The teacher is signed in and the solution is visible. |
| Post-conditions | The solution carries or loses the verified label. |
| Related requirements | FR-036 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens a solution and selects Verify. | Records the teacher, the time and the label, and shows the label to students. |
| 2 | Selects Remove verification. | Removes the label. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | The solution is later removed by moderation. | Removes the verified label with the content. |

### UC-REV-01 — Review a practice question

| Field | Value |
| --- | --- |
| Use case ID | UC-REV-01 |
| Use case name | Review a practice question |
| Actor(s) | Reviewer, Admin |
| Priority | Must |
| Description | A Reviewer works through the queue of AI-checked questions, opens one beside the question, mark scheme, AI check reasons and most similar past paper, and approves, edits or rejects it with a comment. |
| Trigger | The Reviewer opens Queue or an item in it. |
| Pre-conditions | At least one question has status AI-checked. |
| Post-conditions | The question is Published, remains AI-checked after an edit, or is Rejected; the decision and every status change are recorded. |
| Related requirements | FR-049, FR-050, FR-051, FR-052 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens Queue and filters by subject or topic. | Lists AI-checked questions with difficulty, AI check result and waiting time. |
| 2 | Opens a question. | Shows the question, mark scheme, AI check reasons and the most similar past paper side by side. |
| 3 | Chooses Approve, Edit or Reject and writes a comment. | Applies the decision: Approve publishes, Edit saves changes and keeps the question in review, Reject records a reason and hides the question. |
| 4 | — | Writes each status change to the audit record and updates the queue. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 3a | The mark-scheme total does not equal the question marks. | Blocks approval and explains the mismatch. |
| 3b | Reject is chosen without a comment. | Blocks it and asks for a reason. |
| 3c | The question is edited. | Keeps it AI-checked, records the edit and asks for a fresh decision. |
| 3d | Another Reviewer decided first. | Shows the current status and prevents a second decision on the stale view. |

### UC-ADM-01 — Import and tag source content

| Field | Value |
| --- | --- |
| Use case ID | UC-ADM-01 |
| Use case name | Import and tag source content |
| Actor(s) | Admin |
| Priority | Must |
| Description | An Admin imports a source paper and its mark scheme and tags it with subject, topic, year and paper. |
| Trigger | The Admin opens Content and selects "Import". |
| Pre-conditions | The Admin is signed in and the subject and topic exist. |
| Post-conditions | A source document and its tagged questions exist in the bank. |
| Related requirements | FR-060 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Selects a source file and enters subject, topic, year and paper. | Validates the file type and size and reads the page structure. |
| 2 | Maps questions to the mark scheme and confirms the tags. | Stores the source document, questions and mark-scheme points with the tags. |
| 3 | — | Makes the tagged past paper questions available to the catalogue. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | The file type is not allowed. | Rejects it and states the limits. |
| 2a | A question has no mark scheme. | Flags it for completion and keeps it out of the catalogue. |
| 2b | The mark-scheme total differs from the question marks. | Flags the mismatch and requires correction. |

### UC-ADM-02 — Run the question pipeline

| Field | Value |
| --- | --- |
| Use case ID | UC-ADM-02 |
| Use case name | Run the question pipeline |
| Actor(s) | Admin, language-model service and Qdrant (secondary) |
| Priority | Must |
| Description | An Admin starts a background run that retrieves similar past paper questions, produces practice questions with mark schemes, rejects incomplete drafts, runs an AI check and queues complete drafts for review. |
| Trigger | The Admin selects "New run" and chooses subject, topic, difficulty and count. |
| Pre-conditions | The subject, topic and source content exist; the AI and queue services are available. |
| Post-conditions | A pipeline run exists with a final status and counts; each produced question is Draft, Rejected or AI-checked. |
| Related requirements | FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Chooses subject, topic, difficulty and number of questions and starts the run. | Validates the request, creates a queued run and returns immediately. |
| 2 | — | A background worker retrieves similar past papers from Qdrant and produces each practice question with its own mark scheme as a Draft linked to the run and sources. |
| 3 | — | Automatically rejects incomplete drafts with a reason, and sends complete drafts for the AI check. |
| 4 | — | Stores each check result as Pass or Flagged with reasons and sets complete drafts to AI-checked; never publishes or rejects by itself. |
| 5 | Watches the run. | Shows status and counts for drafts, rejected questions and AI-checked questions. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | A required field is missing. | Blocks the run and explains what is missing. |
| 2a | Retrieval returns too few similar questions. | Continues with the available context and records the shortfall on the run. |
| 2b | A job fails. | Retries up to three times, then marks the run failed with a reason. |
| 3a | A draft has no mark scheme or its total differs. | Rejects it automatically and records the reason. |
| 4a | The AI check service is unavailable. | Leaves the affected drafts in Draft, records the reason and allows a rerun. |

### UC-ADM-03 — Manage users

| Field | Value |
| --- | --- |
| Use case ID | UC-ADM-03 |
| Use case name | Manage users |
| Actor(s) | Admin |
| Priority | Must |
| Description | An Admin creates Reviewer and Admin accounts, lists users, filters by role and status, and deactivates an account. |
| Trigger | The Admin opens Users. |
| Pre-conditions | The Admin is signed in. |
| Post-conditions | The staff account exists or the selected account is inactive; the action is audited. |
| Related requirements | FR-008, FR-009 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Selects "New staff account", enters details and chooses Reviewer or Admin. | Creates the account and sends a first-sign-in email. |
| 2 | Filters the user list by role or status. | Shows matching users with role, status and join date. |
| 3 | Selects Deactivate on an account. | Confirms, deactivates the account, revokes its sessions and records the action. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | The email is already used. | Shows an inline error. |
| 1b | A public registration attempts a staff role. | Rejects it and offers Student or Teacher only. |
| 3a | The Admin deactivates their own account. | Blocks it and explains the lockout risk. |

### UC-ADM-04 — Moderate reported content

| Field | Value |
| --- | --- |
| Use case ID | UC-ADM-04 |
| Use case name | Moderate reported content |
| Actor(s) | Admin |
| Priority | Should |
| Description | An Admin works through reports, views the reported content, and hides or removes it or warns or suspends the author. |
| Trigger | The Admin opens Reports. |
| Pre-conditions | At least one open report exists. |
| Post-conditions | The report is closed with an action and a note; the content and author state reflect the decision. |
| Related requirements | FR-064 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Opens the report and reads the content and reason. | Shows the reporter, target, reason and history. |
| 2 | Chooses Hide, Remove, Warn or Suspend and adds a note. | Applies the action, notifies the author and closes the report. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 2a | The report is a duplicate of an open one. | Links it to the open report and prevents double action. |
| 2b | The action is Suspend. | Requires a duration and reason before it is applied. |

### UC-ADM-05 — Maintain topics and question bank

| Field | Value |
| --- | --- |
| Use case ID | UC-ADM-05 |
| Use case name | Maintain topics and question bank |
| Actor(s) | Admin |
| Priority | Must |
| Description | An Admin adds, renames, reorders and retires topics, adds or corrects question metadata, and searches the bank by similarity. |
| Trigger | The Admin opens Content. |
| Pre-conditions | The Admin is signed in. |
| Post-conditions | The topic list and question metadata are current; similarity results are shown for the chosen question. |
| Related requirements | FR-061, FR-062, FR-063 |

**Main scenario**

| Step | Actor action | System response |
| --- | --- | --- |
| 1 | Adds or renames a topic and sets its order. | Saves it within the subject and updates the catalogue. |
| 2 | Opens a question and corrects its stem, marks or topic. | Validates the marks and saves the change with an audit record. |
| 3 | Selects "Find similar" on a question. | Returns the most similar questions with their similarity score and status. |

**Alternate scenarios and exceptions**

| At step | Condition | System response |
| --- | --- | --- |
| 1a | A topic is retired while questions remain. | Requires those questions to be moved first. |
| 2a | The corrected mark-scheme total differs from the marks. | Blocks the save and explains the mismatch. |
| 3a | The question has no embedding yet. | Queues an embedding update and explains that results will appear shortly. |

## 4.4 Functional Requirements List

### Table 1: Functional requirements

| ID | Requirement | Priority | Use case | Source |
| --- | --- | --- | --- | --- |
| FR-001 | The system shall allow a visitor to register as a Student or a Teacher with a display name, email address and password, without choosing a subject. | Must | UC-STU-01 | Proposal |
| FR-002 | The system shall allow a registered user to sign in and sign out, and shall show a clear error for invalid credentials. | Must | UC-STU-02 | Proposal |
| FR-003 | The system shall give each account exactly one role and shall restrict navigation and actions to that role. | Must | UC-STU-02 | Proposal |
| FR-004 | The system shall let a user reset a forgotten password through a single-use link sent by email that expires after 60 minutes. | Should | UC-STU-03 | Proposal |
| FR-005 | The system shall enforce the stated password rules at registration and password reset and shall keep the entered values after a validation error. | Must | UC-STU-01 | Review |
| FR-006 | The system shall let a signed-in user view and edit their display name and email address. | Should | UC-STU-14 | Proposal |
| FR-007 | The system shall let a user request an export of their own data and the deletion of their account. | Should | UC-STU-14 | Review |
| FR-008 | The system shall allow only an Admin to create Reviewer and Admin accounts, and shall not offer these roles at public registration. | Must | UC-ADM-03 | Team |
| FR-009 | The system shall let an Admin list users, filter them by role and status, and deactivate an account. | Must | UC-ADM-03 | Team |
| FR-010 | The system shall present every subject as a browsable catalogue area and shall never require a student to choose or store a subject. | Must | UC-STU-04 | Proposal |
| FR-011 | The system shall list past paper questions by topic and shall filter them by year, paper and difficulty. | Must | UC-STU-04 | Proposal |
| FR-012 | The system shall show a source line on every past paper question in the form of syllabus paper and year. | Must | UC-STU-04 | Proposal |
| FR-013 | The system shall list practice questions in the same screens and label each one "Practice". | Must | UC-STU-05 | Team |
| FR-014 | The system shall show only Published questions to Students and Teachers, shall never expose Draft, AI-checked or Rejected questions on their screens, and shall not reveal how a practice question was produced. | Must | UC-STU-04 | Team |
| FR-015 | The system shall display one question header above the Solve, Solutions, Discussion and Stats tabs and shall keep the header visible when tabs change, with a direct route for each tab. | Must | UC-STU-06 | Proposal |
| FR-016 | The system shall provide a Stats tab showing appearances, years seen, papers, marks and difficulty for a question. | Could | UC-STU-06 | Review |
| FR-017 | The system shall let a student save a question for later and shall show the saved state on that question. | Could | UC-STU-06 | Review |
| FR-018 | The system shall hide a question's mark scheme until the student submits an answer or explicitly reveals it. | Should | UC-STU-06 | Team |
| FR-019 | The system shall accept typed text, a numeric value or pseudocode as an answer and shall not accept a photograph, PDF or other file as an answer. | Must | UC-STU-06 | Team |
| FR-020 | The system shall block an empty submission and explain what is missing. | Must | UC-STU-06 | Review |
| FR-021 | The system shall create a new attempt on each submission with the answer and a UTC timestamp, and shall not create a duplicate attempt when a request is retried. | Must | UC-STU-06 | Team |
| FR-022 | The system shall let a student submit pseudocode for marking as the answer to a Computer Science question. | Should | UC-STU-06 | Team |
| FR-023 | The system shall mark an attempt against the question's mark scheme point by point using rule and keyword checks together with a language-model judgment, and shall never award more than the question total. | Must | UC-STU-07 | Team |
| FR-024 | The system shall check a numeric answer for value within the question's tolerance, the expected unit and the expected number of significant figures. | Must | UC-STU-07 | Team |
| FR-025 | The system shall show the awarded and total marks, each mark-scheme point as earned or missed, and a short plain-language comment for each missed point. | Should | UC-STU-07 | Proposal |
| FR-026 | The system shall save an answer when the marking service is unavailable, tell the student in plain language that marking is delayed, and allow a later retry. | Must | UC-STU-07 | Team |
| FR-027 | The system shall offer Retry, Next question and Share my solution from the result. | Could | UC-STU-07 | Review |
| FR-028 | The system shall provide a pseudocode editor with the question, a starting template, Translate, Run and Reset actions, and an output and error console. | Must | UC-STU-08 | Proposal |
| FR-029 | The system shall translate CAIE pseudocode with a PEG.js grammar into a program that the Judge0 sandbox can execute. | Must | UC-STU-08 | Team |
| FR-030 | The system shall run each program with a 5-second time limit, 128 MB memory limit and 64 KB output limit, and shall report errors with the pseudocode line number. | Must | UC-STU-08 | Team |
| FR-031 | The system shall provide a help screen that lists the pseudocode constructs the compiler supports. | Must | UC-STU-08 | Team |
| FR-032 | The system shall let a student enter input values before running a program. | Should | UC-STU-08 | Team |
| FR-033 | The system shall let a student share a solution for a question with text, optional pseudocode and an optional image or PDF, preview it, and see it in that question's Solutions tab. | Must | UC-STU-09 | Proposal |
| FR-034 | The system shall provide a community feed with search and filters for subject, topic, question type and year, showing likes and comment counts. | Should | UC-STU-10 | Proposal |
| FR-035 | The system shall let a student like or unlike a solution, at most once per student per solution, and add a comment or reply in chronological order. | Should | UC-STU-10 | Proposal |
| FR-036 | The system shall let a Teacher mark a shared solution as verified, and shall show that label to students. | Could | UC-TEA-02 | Review |
| FR-037 | The system shall provide one question-level discussion thread, separate from solution comments. | Should | UC-STU-11 | Proposal |
| FR-038 | The system shall let any signed-in user report a solution, comment, discussion post or note with a reason. | Should | UC-ALL-02 | Review |
| FR-039 | The system shall show marks per topic, the full attempt history, up to three weak topics and a practice suggestion for each. | Must | UC-STU-12 | Proposal |
| FR-040 | The system shall show a student's mark progress over time. | Could | UC-STU-12 | Review |
| FR-041 | The system shall provide a study-coach chat and shall store the conversation history for that student. | Should | UC-STU-13 | Proposal |
| FR-042 | The system shall let a student attach a question or one of their attempts as context for a coach message. | Should | UC-STU-13 | Proposal |
| FR-043 | The system shall use the coach to explain mark schemes, give hints and suggest revision from the student's own progress data. | Should | UC-STU-13 | Proposal |
| FR-044 | The system shall label the coach as an AI study coach and shall never produce a complete answer that the student can submit. | Should | UC-STU-13 | Review |
| FR-045 | The system shall list role-specific notifications with read and unread state, and each item shall open its related screen. | Should | UC-ALL-01 | Review |
| FR-046 | The system shall let a Teacher publish a note with a title, body, subject, topic and optional image or PDF attachment. | Must | UC-TEA-01 | Proposal |
| FR-047 | The system shall let a Teacher edit or delete a note they published. | Should | UC-TEA-01 | Review |
| FR-048 | The system shall let a student view and download teacher notes grouped by topic, with a New badge for unseen notes. | Must | UC-STU-15 | Proposal |
| FR-049 | The system shall show a Reviewer the queue of AI-checked questions with subject, topic, difficulty, AI check result and waiting time, filterable by subject and topic. | Must | UC-REV-01 | Team |
| FR-050 | The system shall show a review detail with the question, mark scheme, AI check reasons and the most similar past paper side by side. | Must | UC-REV-01 | Team |
| FR-051 | The system shall let a Reviewer approve, edit or reject an AI-checked question with a comment, shall publish it on approve, and shall keep rejected questions on record and hidden from students. | Must | UC-REV-01 | Team |
| FR-052 | The system shall record every question status change with the actor, action, UTC timestamp and comment in an audit record. | Must | UC-REV-01 | Team |
| FR-053 | The system shall let an Admin start a pipeline run by choosing a subject, topic, difficulty and number of questions. | Must | UC-ADM-02 | Team |
| FR-054 | The system shall run the pipeline as a background job through the Redis queue, never during a student request and never slowing student screens. | Must | UC-ADM-02 | Team |
| FR-055 | The system shall retrieve similar past paper questions from Qdrant for each pipeline run. | Must | UC-ADM-02 | Team |
| FR-056 | The system shall create each practice question with its own mark scheme, store it as Draft, and link it to the run and to the past papers used. | Must | UC-ADM-02 | Team |
| FR-057 | The system shall automatically reject an incomplete draft with a recorded reason when it has no mark scheme or its mark-scheme total does not equal its marks. | Must | UC-ADM-02 | Team |
| FR-058 | The system shall run an AI check on each complete draft for topic fit, difficulty fit, mark-scheme consistency and similarity to existing questions, and shall set it to Pass or Flagged with reasons and status AI-checked without publishing or rejecting it. | Must | UC-ADM-02 | Team |
| FR-059 | The system shall retry a failed pipeline job up to three times and shall show an Admin the status and counts of each run. | Must | UC-ADM-02 | Team |
| FR-060 | The system shall let an Admin import source papers and mark schemes with subject, topic, year and paper tags. | Must | UC-ADM-01 | Team |
| FR-061 | The system shall let an Admin add or correct a question and assign exactly one topic. | Must | UC-ADM-05 | Team |
| FR-062 | The system shall let an Admin add, rename, reorder and retire topics within a subject. | Must | UC-ADM-05 | Team |
| FR-063 | The system shall let an Admin search the question bank by similarity to a given question. | Should | UC-ADM-05 | Team |
| FR-064 | The system shall let an Admin view reported content and hide or remove it, and warn or suspend the author. | Should | UC-ADM-04 | Review |
| FR-065 | The system shall let a student report a marking outcome they believe is wrong, with a reason, for staff review. | Could | UC-STU-07 | Review |
| FR-066 | The system shall let a user search question text and see matching Published past paper and practice questions. | Should | UC-STU-04 | Review |

---

# 5. Non-Functional Requirements

Each requirement below is measurable. Numeric thresholds are **initial targets, to be confirmed with the supervisor** and are recorded in Appendix A. They apply to the delivered system and are verified before acceptance.

## 5.1 Performance Requirements

### Table 2: Performance requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-001 | The system shall render every list and page within 3 seconds at the 95th percentile with 200 simultaneous users. | k6 load test at 200 virtual users over 10 minutes; record p95 per page. | Must |
| NFR-002 | The system shall return question search results within 2 seconds at the 95th percentile. | k6 search scenario at 200 virtual users; record p95. | Must |
| NFR-003 | The system shall show a marking result within 10 seconds at the 95th percentile. | k6 attempt scenario; measure submission to result; record p95. | Must |
| NFR-004 | The system shall show pseudocode output within 8 seconds at the 95th percentile. | Load test 100 concurrent runs of a bounded program; record p95. | Must |
| NFR-005 | The system shall deliver the study coach's first reply within 10 seconds at the 95th percentile. | Load test coach conversations at 50 concurrent users; record p95. | Should |
| NFR-006 | The system shall deliver a notification within 5 seconds at the 95th percentile. | Timestamp event and notification retrieval in an integration test; record p95. | Should |
| NFR-007 | The system shall keep pipeline runs from breaking the other performance targets while a run is active. | Repeat the load tests with a pipeline run in progress; compare p95. | Must |

## 5.2 Safety Requirements

### Table 3: Safety requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-008 | The system shall isolate executed pseudocode so that no program can access the host, network, files or other users' data. | Run 10 hostile programs (file access, network, fork, memory exhaustion, infinite loop, output flood); inspect Judge0 sandbox result and host logs. | Must |
| NFR-009 | The system shall expose zero unreviewed practice questions on every student-facing endpoint. | Automated test calls every student endpoint and asserts that all returned question IDs have status Published. | Must |
| NFR-010 | The system shall label every AI-assisted feature and shall keep the study coach within its no-complete-answer guardrail. | Copy audit; adversarial prompts in the coach test set; manual review of every AI-labelled screen. | Must |
| NFR-011 | The system shall back up the database daily, retain seven days of backups, and pass one restore test before release. | Restore the previous day's backup into a clean environment; compare row counts and checksums. | Must |
| NFR-012 | The system shall preserve an unsent answer across an app close or a lost connection and shall offer it back on return. | Manual: type an answer, force-close the app, reconnect, reopen; compare the draft. | Must |

## 5.3 Security Requirements

### Table 4: Security requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-013 | The system shall store passwords only as Argon2id or bcrypt hashes and shall never log a credential. | Code review of AuthService; inspect database and logs after login tests. | Must |
| NFR-014 | The system shall enforce role-based authorisation on every endpoint and object, not only in the interface. | API test matrix: every endpoint with each role and with no token; expect 401 or 403 for every disallowed call. | Must |
| NFR-015 | The system shall serve all traffic over HTTPS with TLS 1.2 or later and shall enable HSTS. | TLS scan and response-header inspection. | Must |
| NFR-016 | The system shall validate input at the boundary, use parameterised queries, encode output and set a Content Security Policy. | Fuzz validation tests, SQL-injection and XSS payload tests, CSP header check. | Must |
| NFR-017 | The system shall keep an append-only audit record of question status changes, moderation actions and staff account changes. | Perform each action, query the audit table, and verify the actor cannot edit or delete its rows. | Must |
| NFR-018 | The system shall collect only the personal data needed, obtain consent at registration, support export and deletion, and never publish a student's email or full name. | Data inventory, registration inspection, privacy checklist, export and deletion tests. | Must |

## 5.4 Reliability and Availability

### Table 5: Reliability requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-019 | The system shall be available for at least 95% of the evaluation period, excluding announced maintenance. | Uptime monitor across the evaluation window. | Must |
| NFR-020 | The system shall degrade gracefully when the AI or sandbox service is down: the rest stays usable, the failed action shows a plain-language message, and the answer is saved. | Stop each dependency in turn; exercise attempt, coach and run flows; verify messages and data retention. | Must |
| NFR-021 | The system shall retry failed jobs up to three times and shall make retries idempotent so that no attempt or job result is duplicated or lost. | Inject failures into the queue and the attempt endpoint; count rows after retries. | Must |

## 5.5 Usability Requirements

### Table 6: Usability requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-022 | The system shall present the web app without page-level horizontal scrolling from 360 to 1440 CSS pixels and the mobile app at a minimum width of 360 dp. | Playwright at 360, 430, 768, 1024 and 1440 px; mobile device matrix. | Must |
| NFR-023 | The system shall meet WCAG 2.2 Level AA in the web app and use touch targets of at least 44 x 44 CSS pixels in both apps. | axe-core scan plus manual keyboard and screen-reader checks on the core flows. | Must |
| NFR-024 | The system shall let a student reach the first question in three taps or fewer, and at least 80% of test participants shall complete the core tasks unaided. | Moderated usability test with 8 participants; task log. | Should |
| NFR-025 | The system shall use one shared design system of tokens and components across web and mobile. | Design review; component inventory; no raw colour values in feature screens. | Must |

## 5.6 Maintainability, Portability and Scalability

### Table 7: Maintainability requirements

| ID | Requirement | Measure / how verified | Priority |
| --- | --- | --- | --- |
| NFR-026 | The system shall separate client, main backend and AI backend services and publish an OpenAPI document for the main backend. | Inspect the repository layout and the published OpenAPI document; call every documented endpoint. | Must |
| NFR-027 | The system shall run continuous integration with at least 60% line coverage of the backend services. | CI report from Jest and pytest coverage. | Should |
| NFR-028 | The system shall support Android 10 and later, iOS 15 and later, and the latest two versions of Chrome, Edge, Firefox and Safari. | Device and browser smoke matrix. | Must |
| NFR-029 | The system shall support 200 simultaneous users with 5,000 questions and 20,000 attempts in the database. | k6 load test with the stated data volume. | Should |
| NFR-030 | The system shall add a new subject through data and settings without a code change. | Add a test subject by configuration; verify it appears in the catalogue and question filters. | Should |
| NFR-031 | The system shall start with one Docker Compose command on one Linux host. | Clean-host deployment from a tagged release; record start time and health checks. | Must |
| NFR-032 | The system shall agree with examiner marks within one mark on at least 80% of a held-out set of examiner-marked answers (target to be confirmed by Shahzad). | Run the held-out set; report exact agreement, within-one-mark agreement and per-question confusion. | Should |

---

# 6. Data Requirements

The detailed relational design, keys and column types are in SDS §5.1. This section states the data the system stores or processes.

| Data entity | Description | Key attributes |
| --- | --- | --- |
| User | A Student, Teacher, Reviewer or Admin with exactly one role. | user ID, email, password hash, display name, role, status, consent date. |
| Subject | A CAIE syllabus area offered by the catalogue. | subject ID, code (9618/9702), name, description, active flag. |
| Topic | A syllabus topic within one subject. | topic ID, subject ID, name, description, order. |
| Source document | An imported source paper or mark scheme. | source ID, subject, topic, year, paper, file reference, checksum. |
| Question | A past paper or practice question with a mark scheme. | question ID, subject, topic, kind, source line, year, paper, marks, difficulty, stem, status, pipeline run. |
| Mark-scheme point | One credit-worthy statement for a question. | point ID, question ID, order, text, marks. |
| Question appearance | A past-paper appearance of a question. | question ID, year, paper, session, variant. |
| Pipeline run | One background run that produces practice questions. | run ID, admin, subject, topic, difficulty, requested count, status, counts, timestamps. |
| Pipeline source link | The past papers a produced question used. | question ID, source question ID, similarity score. |
| AI check result | The outcome of the automated check on a draft. | check ID, question ID, result, reasons, model version, created time. |
| Review record | A Reviewer or Admin decision and the audit trail of status changes. | review ID, question ID, actor, decision, comment, previous and new status, UTC time. |
| Attempt | One submission by one student for one question. | attempt ID, user, question, answer text, answer mode, awarded, total, feedback, status, UTC time. |
| Attempt point | Whether one mark-scheme point was awarded in an attempt. | attempt ID, point ID, awarded flag, feedback. |
| Solution | A shared worked solution for a question. | solution ID, question, author, body, code, verified flag, counts, created time. |
| Solution comment | A comment or reply on a solution. | comment ID, solution, author, parent comment, body, created time. |
| Solution like | One user's like of one solution. | solution ID, user ID, created time. |
| Question discussion | A question-level discussion post. | post ID, question, author, body, created time. |
| Teacher note | A note published by a teacher for a subject and topic. | note ID, teacher, subject, topic, title, body, attachment, published time. |
| Notification | A user-specific message with a target route. | notification ID, user, type, message, target, read flag, created time. |
| Attachment | Metadata for an image or PDF stored in MinIO. | attachment ID, owner, target type and ID, original name, MIME type, size, object key. |
| Report | A user report about a piece of content. | report ID, reporter, target type and ID, reason, status, action, moderator, timestamps. |
| Coach conversation | One student's study-coach conversation. | conversation ID, student, started time, last message time. |
| Coach message | One message in a coach conversation. | message ID, conversation, role, body, context question or attempt, created time. |

**Data retention, backup and privacy.** Attempts, solutions and notes are kept for the life of the account unless deletion is requested. Audit records are retained for at least 12 months. Uploaded files are private by default and served through short-lived signed URLs. The database is backed up daily with seven days of retention (NFR-011). A student's attempts and coach history are visible only to that student and to authorised staff for support; they are never published or used in aggregate statistics that identify a student.

---

# 7. User Documentation

| Deliverable | Audience | Contents |
| --- | --- | --- |
| Quick-start guide (one page) | Students, teachers | Install or open the app, sign in, browse a subject, attempt a question and find help. |
| Student guide | Students | Question hub tabs, answer modes, results, solutions, discussion, notes, progress, coach and compiler. |
| Teacher guide | Teachers | Publishing and editing notes, verifying solutions, community conduct. |
| Reviewer guide | Reviewers | Queue filters, AI check reasons, the similar past paper view, and Approve, Edit and Reject. |
| Admin guide | Admins | Source import and tagging, topics, pipeline runs, user management and moderation. |
| Maintainer guide | Future developers | Service layout, OpenAPI documents, deployment, database migrations and test commands. |
| In-product help | All users | Field hints, empty-state guidance, compiler construct list and the AI labels. |

---

# 8. Acceptance Criteria

The system is accepted when the conditions below are met and the evidence is recorded. Each condition is exercised against the delivered mobile app, web app and services.

| Req. ID | Acceptance criterion | Verification method |
| --- | --- | --- |
| FR-001–FR-005 | Given a visitor, when they register as a Student without choosing a subject and later reset a password, then an account with one role exists and the reset link works once and expires. | API tests and manual flow. |
| FR-010–FR-014, FR-066 | Given a student, when they browse a topic and filter past paper and practice questions, then only Published questions appear, practice items are labelled "Practice" and each past paper question shows its source line. | Endpoint enumeration test plus UI test. |
| FR-015–FR-022 | Given a Published question, when the student submits a typed, numeric or pseudocode answer, then one attempt is created, an empty answer is blocked, and a repeated request creates no duplicate. | API tests with idempotency keys. |
| FR-023–FR-027, FR-065 | Given an attempt, when marking completes, then every mark-scheme point is earned or missed, the total never exceeds the question marks, and the result offers the documented actions. | Marking test set and UI test. |
| FR-028–FR-032 | Given a program, when the student runs valid, invalid and hostile pseudocode, then output, a line-numbered error and a limit message appear, and no host access occurs. | Compiler tests with 10 hostile programs. |
| FR-033–FR-037 | Given a question with solutions, when a student posts, likes and comments, then the counts, ranking, verified label and thread update. | API and UI tests. |
| FR-038–FR-045 | Given a student with attempts, when they open Progress, ask the coach and open notifications, then weak topics, AI-labelled guidance and deep links behave as specified. | Scenario tests and prompt guardrail tests. |
| FR-046–FR-048 | Given a teacher, when they publish a note with a file, then students see it by topic, can download the file and the New badge clears. | End-to-end test. |
| FR-049–FR-052 | Given AI-checked questions, when a Reviewer approves, edits or rejects with a comment, then only approvals publish, mismatched mark-scheme totals block approval, and every change is audited. | Reviewer workflow tests. |
| FR-053–FR-059 | Given an Admin run, when the pipeline executes, then it returns immediately, questions are Draft, incomplete drafts are Rejected with a reason, complete drafts become AI-checked, and failures retry three times. | Pipeline integration tests with injected failures. |
| FR-060–FR-064 | Given an Admin, when they import, tag, correct, search by similarity and moderate content, then the bank and audit reflect each action. | Admin API tests. |
| NFR-008, NFR-009 | Given the sandbox and every student endpoint, when tested, then no hostile program escapes and no unreviewed question is returned. | Security test and endpoint enumeration. |
| NFR-013–NFR-018 | Given a deployment, when the security suite runs, then hashes, role checks, TLS, validation, audit and privacy controls pass. | ZAP scan, API matrix and privacy checklist. |
| NFR-001–NFR-007, NFR-032 | Given the stated load and the held-out marking set, when measured, then the performance targets and the 80% within-one-mark target are met or the exception is accepted. | k6 reports and marking evaluation. |
| NFR-022–NFR-024 | Given the core flows, when audited at 360 px and with a keyboard, then no critical accessibility violation is found and the task-success target is met. | axe scan, keyboard pass and usability test. |

---

# 9. Requirements Traceability Matrix

Status values: **Planned** = to be implemented and tested. Every row carries a use case, a design reference to a component and section defined in the SDS, and a test case.

| Req. ID | Use case | Design reference (SDS section) | Test case ID | Status | Priority |
| --- | --- | --- | --- | --- | --- |
| FR-001 | UC-STU-01 | §5.2, §5.5.1, §5.6 AuthService, RegisterForm | TC-001 | Planned | Must |
| FR-002 | UC-STU-02 | §5.2, §5.6 AuthService, JWTGuard | TC-002 | Planned | Must |
| FR-003 | UC-STU-02 | §5.6 JWTGuard, APIGateway | TC-003 | Planned | Must |
| FR-004 | UC-STU-03 | §5.2, §5.6 AuthService, EmailService | TC-004 | Planned | Should |
| FR-005 | UC-STU-01 | §5.2, §5.6 AuthService, RegisterForm | TC-005 | Planned | Must |
| FR-006 | UC-STU-14 | §5.2, §5.5.1 ProfileService | TC-006 | Planned | Should |
| FR-007 | UC-STU-14 | §5.2, §5.6 ProfileService | TC-007 | Planned | Should |
| FR-008 | UC-ADM-03 | §5.2, §5.6 UserAdminService | TC-008 | Planned | Must |
| FR-009 | UC-ADM-03 | §5.2, §5.5.2 UserAdminService | TC-009 | Planned | Must |
| FR-010 | UC-STU-04 | §5.2, §5.5.1 CatalogueService | TC-010 | Planned | Must |
| FR-011 | UC-STU-04 | §5.2, §5.5.1 QuestionService | TC-011 | Planned | Must |
| FR-012 | UC-STU-04 | §5.1.2, §5.5.1 QuestionService | TC-012 | Planned | Must |
| FR-013 | UC-STU-05 | §5.2, §5.5.1 QuestionService | TC-013 | Planned | Must |
| FR-014 | UC-STU-04 | §5.1.2, §5.6 QuestionService | TC-014 | Planned | Must |
| FR-015 | UC-STU-06 | §5.5.1 SolvePanel, QuestionService | TC-015 | Planned | Must |
| FR-016 | UC-STU-06 | §5.1.2, §5.5.1 QuestionService | TC-016 | Planned | Could |
| FR-017 | UC-STU-06 | §5.2, §5.5.1 QuestionService | TC-017 | Planned | Could |
| FR-018 | UC-STU-06 | §5.2, §5.5.1 QuestionService | TC-018 | Planned | Should |
| FR-019 | UC-STU-06 | §5.2, §5.5.1 SolvePanel, AttemptService | TC-019 | Planned | Must |
| FR-020 | UC-STU-06 | §5.2, §5.5.1 AttemptService, SolvePanel | TC-020 | Planned | Must |
| FR-021 | UC-STU-06 | §5.1.2, §5.3.2, §5.6 AttemptService | TC-021 | Planned | Must |
| FR-022 | UC-STU-06 | §5.4.2, §5.3.2 AttemptService, CompilerService | TC-022 | Planned | Should |
| FR-023 | UC-STU-07 | §5.4.1, §5.3.2 MarkingEngine, MarkingClient | TC-023 | Planned | Must |
| FR-024 | UC-STU-07 | §5.4.1 NumericChecker | TC-024 | Planned | Must |
| FR-025 | UC-STU-07 | §5.4.1, §5.5.1 MarkingEngine, ResultPanel | TC-025 | Planned | Should |
| FR-026 | UC-STU-07 | §5.4.1, §5.6 AttemptService, MarkingClient | TC-026 | Planned | Must |
| FR-027 | UC-STU-07 | §5.5.1 ResultPanel | TC-027 | Planned | Could |
| FR-028 | UC-STU-08 | §5.5.1, §5.4.2 EditorPanel, CompilerService | TC-028 | Planned | Must |
| FR-029 | UC-STU-08 | §5.4.2 CompilerService, Judge0Client | TC-029 | Planned | Must |
| FR-030 | UC-STU-08 | §5.4.2, §5.6 Judge0Client, CompilerService | TC-030 | Planned | Must |
| FR-031 | UC-STU-08 | §5.5.1 EditorPanel | TC-031 | Planned | Must |
| FR-032 | UC-STU-08 | §5.4.2, §5.5.1 EditorPanel, Judge0Client | TC-032 | Planned | Should |
| FR-033 | UC-STU-09 | §5.1.2, §5.3.2 SolutionService, FileService | TC-033 | Planned | Must |
| FR-034 | UC-STU-10 | §5.2, §5.5.1 CommunityFeed, SolutionService | TC-034 | Planned | Should |
| FR-035 | UC-STU-10 | §5.1.2, §5.3.2 SolutionService, CommentService | TC-035 | Planned | Should |
| FR-036 | UC-TEA-02 | §5.2, §5.5.1 SolutionService | TC-036 | Planned | Could |
| FR-037 | UC-STU-11 | §5.1.2, §5.5.1 DiscussionService | TC-037 | Planned | Should |
| FR-038 | UC-ALL-02 | §5.1.2, §5.5.2 ReportService | TC-038 | Planned | Should |
| FR-039 | UC-STU-12 | §5.1.2, §5.5.1 ProgressService | TC-039 | Planned | Must |
| FR-040 | UC-STU-12 | §5.2, §5.5.1 ProgressService | TC-040 | Planned | Could |
| FR-041 | UC-STU-13 | §5.4.4 CoachClient, CoachEngine | TC-041 | Planned | Should |
| FR-042 | UC-STU-13 | §5.4.4 CoachClient, CoachEngine | TC-042 | Planned | Should |
| FR-043 | UC-STU-13 | §5.4.4 CoachEngine, RetrievalService | TC-043 | Planned | Should |
| FR-044 | UC-STU-13 | §5.4.4, §5.6 CoachEngine | TC-044 | Planned | Should |
| FR-045 | UC-ALL-01 | §5.1.2, §5.3.2 NotificationService | TC-045 | Planned | Should |
| FR-046 | UC-TEA-01 | §5.1.2, §5.5.1 TeacherNoteService, FileService | TC-046 | Planned | Must |
| FR-047 | UC-TEA-01 | §5.2, §5.6 TeacherNoteService | TC-047 | Planned | Should |
| FR-048 | UC-STU-15 | §5.1.2, §5.5.1 TeacherNoteService | TC-048 | Planned | Must |
| FR-049 | UC-REV-01 | §5.1.2, §5.5.1 ReviewerService | TC-049 | Planned | Must |
| FR-050 | UC-REV-01 | §5.2, §5.5.1 ReviewerService, SearchService | TC-050 | Planned | Must |
| FR-051 | UC-REV-01 | §5.4.3, §5.3.3 ReviewerService, QuestionService | TC-051 | Planned | Must |
| FR-052 | UC-REV-01 | §5.6, §5.3.3 AuditService | TC-052 | Planned | Must |
| FR-053 | UC-ADM-02 | §5.4.3, §5.5.2 PipelineService | TC-053 | Planned | Must |
| FR-054 | UC-ADM-02 | §5.4.3, §3.1 PipelineService, RedisQueue | TC-054 | Planned | Must |
| FR-055 | UC-ADM-02 | §5.4.3 EmbeddingService, QdrantIndex | TC-055 | Planned | Must |
| FR-056 | UC-ADM-02 | §5.4.3, §5.1.2 PipelineWorker, QuestionService | TC-056 | Planned | Must |
| FR-057 | UC-ADM-02 | §5.4.3, §5.3.3 PipelineWorker | TC-057 | Planned | Must |
| FR-058 | UC-ADM-02 | §5.4.3, §5.3.3 AIQuestionChecker | TC-058 | Planned | Must |
| FR-059 | UC-ADM-02 | §5.4.3, §5.6 PipelineService | TC-059 | Planned | Must |
| FR-060 | UC-ADM-01 | §5.1.2, §5.5.2 ContentAdminService, FileService | TC-060 | Planned | Must |
| FR-061 | UC-ADM-05 | §5.1.2, §5.5.1 ContentAdminService | TC-061 | Planned | Must |
| FR-062 | UC-ADM-05 | §5.1.2, §5.5.2 ContentAdminService | TC-062 | Planned | Must |
| FR-063 | UC-ADM-05 | §5.4.3, §5.5.2 SearchService | TC-063 | Planned | Should |
| FR-064 | UC-ADM-04 | §5.1.2, §5.6 ModerationService, ReportService | TC-064 | Planned | Should |
| FR-065 | UC-STU-07 | §5.2, §5.6 AttemptService, ReportService | TC-065 | Planned | Could |
| FR-066 | UC-STU-04 | §5.2, §5.4.3 QuestionService, SearchService | TC-066 | Planned | Should |
| NFR-001 | UC-STU-04 | §3.3, §5.6 APIGateway, PostgreSQL | TC-NFR-001 | Planned | Must |
| NFR-002 | UC-STU-04 | §3.3, §5.4.3 SearchService, QdrantIndex | TC-NFR-002 | Planned | Must |
| NFR-003 | UC-STU-07 | §5.4.1 MarkingEngine, MarkingClient | TC-NFR-003 | Planned | Must |
| NFR-004 | UC-STU-08 | §5.4.2 CompilerService, Judge0Client | TC-NFR-004 | Planned | Must |
| NFR-005 | UC-STU-13 | §5.4.4 CoachEngine | TC-NFR-005 | Planned | Should |
| NFR-006 | UC-ALL-01 | §3.3 NotificationService | TC-NFR-006 | Planned | Should |
| NFR-007 | UC-ADM-02 | §5.4.3, §3.3 PipelineService, RedisQueue | TC-NFR-007 | Planned | Must |
| NFR-008 | UC-STU-08 | §5.4.2, §5.6 Judge0Client | TC-NFR-008 | Planned | Must |
| NFR-009 | UC-STU-05 | §5.6, §5.3.3 QuestionService, ReviewerService | TC-NFR-009 | Planned | Must |
| NFR-010 | UC-STU-13 | §5.4.4, §5.6 CoachEngine | TC-NFR-010 | Planned | Must |
| NFR-011 | UC-ADM-01 | §3.3 PostgreSQL | TC-NFR-011 | Planned | Must |
| NFR-012 | UC-STU-06 | §5.5.1, §5.6 SolvePanel, AttemptService | TC-NFR-012 | Planned | Must |
| NFR-013 | UC-STU-02 | §5.6 AuthService | TC-NFR-013 | Planned | Must |
| NFR-014 | UC-STU-02 | §5.6 JWTGuard, APIGateway | TC-NFR-014 | Planned | Must |
| NFR-015 | UC-STU-02 | §3.3, §5.6 APIGateway | TC-NFR-015 | Planned | Must |
| NFR-016 | UC-STU-01 | §5.6 APIGateway | TC-NFR-016 | Planned | Must |
| NFR-017 | UC-REV-01 | §5.6 AuditService | TC-NFR-017 | Planned | Must |
| NFR-018 | UC-STU-14 | §5.6 ProfileService | TC-NFR-018 | Planned | Must |
| NFR-019 | UC-STU-04 | §3.3 APIGateway | TC-NFR-019 | Planned | Must |
| NFR-020 | UC-STU-07 | §5.4.1, §5.6 MarkingClient, Judge0Client | TC-NFR-020 | Planned | Must |
| NFR-021 | UC-ADM-02 | §5.4.3, §5.6 PipelineService, AttemptService | TC-NFR-021 | Planned | Must |
| NFR-022 | UC-STU-06 | §5.5.1 WebApp, MobileApp | TC-NFR-022 | Planned | Must |
| NFR-023 | UC-STU-06 | §5.5.1 WebApp, MobileApp | TC-NFR-023 | Planned | Must |
| NFR-024 | UC-STU-04 | §5.5.1, §7 WebApp, MobileApp | TC-NFR-024 | Planned | Should |
| NFR-025 | UC-STU-04 | §5.5.1 WebApp, MobileApp | TC-NFR-025 | Planned | Must |
| NFR-026 | UC-STU-02 | §3.1, §5.5.2 APIGateway | TC-NFR-026 | Planned | Must |
| NFR-027 | UC-STU-06 | §7.1 APIGateway | TC-NFR-027 | Planned | Should |
| NFR-028 | UC-STU-02 | §3.4 WebApp, MobileApp | TC-NFR-028 | Planned | Must |
| NFR-029 | UC-STU-04 | §3.3 PostgreSQL | TC-NFR-029 | Planned | Should |
| NFR-030 | UC-ADM-05 | §5.1.2 ContentAdminService | TC-NFR-030 | Planned | Should |
| NFR-031 | UC-STU-02 | §3.3 APIGateway | TC-NFR-031 | Planned | Must |
| NFR-032 | UC-STU-07 | §5.4.1 MarkingEngine | TC-NFR-032 | Planned | Should |

---

# References

[1] Save My Exams, revision notes and past paper practice for CAIE A Level. [Online]. Web address and access date to be added.

[2] Medly AI, AI-assisted study and revision platform. [Online]. Web address and access date to be added.

[3] Alevels.ai, AI-assisted A Level revision platform. [Online]. Web address and access date to be added.

[4] Revision Village, revision platform for CAIE qualifications. [Online]. Web address and access date to be added.

[5] IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*, IEEE, 1998.

[6] IEEE Std 1016-2009, *IEEE Standard for Information Technology — Systems Design — Software Design Descriptions*, IEEE, 2009.

[7] W3C, "Web Content Accessibility Guidelines (WCAG) 2.2," W3C Recommendation, October 2023. [Online]. Available: https://www.w3.org/TR/WCAG22/

[8] OWASP Foundation, "OWASP Top 10:2021," 2021. [Online]. Available: https://owasp.org/Top10/

[9] Cambridge Assessment International Education, "Cambridge International AS & A Level Computer Science (9618)," syllabus page. [Online]. Available: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/

[10] Cambridge Assessment International Education, "Cambridge International AS & A Level Physics (9702)," syllabus page. [Online]. Available: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/

[11] Excelerate interactive prototype, used to validate screen structure and flow before this specification. [Online]. Web address and access date to be added.

---

# Appendices

## Appendix A — Open Issues and TBD List

| Issue # | Open issue / TBD | Owner | Due date |
| --- | --- | --- | --- |
| 1 | Confirm the official project code with the department. | Shareeq Rashid | Before final submission |
| 2 | Confirm the submission date. | Shareeq Rashid | Before final submission |
| 3 | Confirm whether a co-supervisor will be appointed. | Supervisor | Before final submission |
| 4 | Confirm the marking accuracy target (currently 80% within one mark) and the held-out evaluation set with Shahzad. | Shahzad Hussain | Before marking evaluation |
| 5 | Confirm the supported 9618 pseudocode construct list against the current syllabus. | Arham Alvi | Before compiler testing |
| 6 | Add the web addresses and access dates for references [1]–[4] and [11]. | Shareeq Rashid | Before final submission |
| 7 | Confirm who will act as Reviewers during evaluation and how many questions each can review. | Project team and supervisor | Before evaluation |
| 8 | Confirm whether a basic Physics diagram viewer will be added later; it is not in this release. | Supervisor | After review |
| 9 | Confirm the final priority of the study coach (Should or Could) for the release. | Supervisor | Before implementation planning |
| 10 | Confirm every numeric NFR target in Section 5 with the supervisor; all are initial targets. | Project team and supervisor | Before acceptance testing |
| 11 | Draw Figures 1 and 2 from the descriptions in Appendix C. | Shareeq Rashid | Before design review |
| 12 | Draw the SDS figures and wireframes listed in SDS Appendix A. | Project team | Before design review |

## Appendix B — Features not in this release

| Feature | Why it is out |
| --- | --- |
| Worked-solution walkthrough player with play, pause and step controls | It expands the authored-content effort without changing the diagnostic loop; not part of this release. |
| Physics diagram visualiser and circuit modelling tool | No Physics subject tool is committed in this release. |
| Computer Science dry-run visualiser | It would duplicate the compiler's output console. |
| Classes, class codes, class progress, class insight, student detail and class sharing | Deferred to a later release; this release supports teaching through notes, verified solutions and question discussions. |
| Marking photographed or handwritten working, including OCR and "scan and check" | Handwriting recognition cannot meet the accuracy target reliably across devices. |
| O Level and other subjects | The model is validated for 9618 and 9702 first; other subjects are added later through data and settings. |
| Payments and advertising | They fall outside the academic, non-commercial scope. |
| Video lessons and live classes | They need production and scheduling outside the question-centred scope. |
| Proctoring | It is an institutional service, not part of the student learning loop. |
| School management-system integration | It is an institutional concern and is not needed for question practice. |

## Appendix C — Figure Production Checklist

The body gives each figure's number, caption and purpose. This checklist gives the drawing instructions. Every figure carries its number and caption in the SRS.

| Figure | Type | Must contain | Recommended layout | SRS section |
| --- | --- | --- | --- | --- |
| 1 | Context diagram | Central rounded rectangle "Excelerate Platform". External entities Student (left), Teacher (right), Reviewer (top right), Admin (bottom right). External services Judge0, language-model service and email service (right, dashed). Flows: credentials and profile edits in; role home, question bank, mark-scheme feedback, solutions, progress, notifications, review queue, pipeline status out. Label every arrow with the data, not implementation detail. | Platform centre; four actors around it; services in a right-hand column; no storage container. | §2.3 |
| 2 | UML use case diagram | Actors Student, Teacher, Reviewer, Admin; secondary actors Judge0, language-model service, email service. Boundary labelled Excelerate. All twenty-five use cases from §4.3: UC-STU-01 to UC-STU-15, UC-ALL-01 and UC-ALL-02, UC-TEA-01 and UC-TEA-02, UC-REV-01, UC-ADM-01 to UC-ADM-05. UC-STU-06 includes UC-STU-07; UC-STU-03 extends UC-STU-02. Association lines without arrowheads; include and extend as dashed arrows. | Student use cases in two columns; teacher, reviewer and admin use cases on the right; services as secondary actors at the bottom; key for association, include, extend. | §4.2 |




