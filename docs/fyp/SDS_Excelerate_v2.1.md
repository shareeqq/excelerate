# Software Design Specification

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

| Version | Author | Date | Description |
| --- | --- | --- | --- |
| 2.1 | Shareeq Rashid | 01/12/26 | Removed content-approval dependencies, renumbered business rules, corrected the teacher problem, and clarified the retrieval-grounded model stack. |
| 2.0 | Shareeq Rashid | 30/11/26 | Rewritten to design the real system: four roles, background question pipeline, hybrid marking, sandboxed compiler, AI coach and administration. |

## Document Sign-Off

| Version | Sign-off authority | Signature | Sign-off date |
| --- | --- | --- | --- |
| 2.1 | Supervisor |  |  |

## Definitions, Acronyms and Abbreviations

Terms used identically in the SRS are not repeated here. This table adds design vocabulary.

| Term | Definition |
| --- | --- |
| API gateway | The single HTTPS entry point. It verifies the JWT, checks the role, applies rate limits and forwards the request to the Node.js main backend or the FastAPI AI backend. |
| Main backend | The Node.js service that owns accounts, questions, attempts, community, progress, notifications and administration. |
| AI backend | The FastAPI service that owns marking, the pipeline worker, the AI check, embeddings and the study coach. |
| Pipeline worker | The FastAPI process that consumes a queued pipeline run and produces practice questions. |
| Job queue | The Redis list that carries pipeline jobs and their retries between the main backend and the AI backend. |
| Embedding | A vector representation of question text stored in Qdrant for similarity search. |
| Collection | A named set of vectors in Qdrant; this design uses one collection, `questions`. |
| Object key | The identifier of a file inside MinIO. |
| Signed URL | A short-lived URL that grants access to one private object. |
| Idempotency key | A client-supplied value that lets a repeated write return the original result instead of creating a duplicate. |
| Circuit breaker | A client-side guard that stops calls to a failing dependency for a short period and fails fast. |
| Contract test | A test that verifies one service against the published request and response schema of another. |
| RPO / RTO | Recovery point objective / recovery time objective: the acceptable data loss and restore time. |
| ADR | Architecture decision record: a short note recording a design decision and its trade-off. |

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
      5.1.1 ER Diagram
      5.1.2 Data Dictionary
   5.2 Class and Component Design
   5.3 Application Design
      5.3.1 Data Flow Diagrams
      5.3.2 Sequence Diagrams
      5.3.3 State Transition Diagrams
      5.3.4 Activity Diagrams
   5.4 Domain-Specific and Algorithmic Design
      5.4.1 Marking Engine
      5.4.2 Pseudocode Compiler
      5.4.3 Question Pipeline
      5.4.4 Study Coach
   5.5 Interface Design
      5.5.1 User Interface Design
      5.5.2 API / Service Interface Design
   5.6 Security Design
6. Requirements-to-Design Traceability
7. Test Considerations
   7.1 Test Strategy
   7.2 Test Environment and Tools
   7.3 Test Case Summary
   7.4 Non-Functional Verification
   7.5 Entry and Exit Criteria
   7.6 Design-for-Testability Decisions
References
Appendices
   Appendix A — Figure Production Checklist
   Appendix B — Open Design Issues

---

# 1. Introduction

## 1.1 Purpose of Document

This Software Design Specification (SDS) describes how the Excelerate system defined in SRS 2.1 will be built. It covers the architecture, data model, components, service interfaces, algorithms, security controls and tests. It is written to the IEEE 1016 structure [1] and follows the requirement identifiers of the SRS [2].

## 1.2 Intended Audience

| Audience | Use |
| --- | --- |
| Project team | Build the services, clients, database and tests from one agreed design. |
| Supervisor / evaluator | Judge whether the design satisfies every requirement and is feasible. |
| Reviewer / maintainer | Understand a component before changing it. |
| Tester | Derive test cases from the traceability matrix and Section 7. |

## 1.3 Project Overview

Excelerate is a subject-centric CAIE AS/A Level examination-preparation platform for Computer Science (9618) and Physics (9702). A React Native mobile app and a React web app present one product to four roles: Student, Teacher, Reviewer and Admin. The system stores real CAIE past paper questions by topic and produces reviewed practice questions through a background pipeline. It marks typed, numeric and pseudocode answers point by point against the mark scheme, runs pseudocode in a sandbox, and supports community solutions, teacher notes, progress, an AI study coach and administration.

## 1.4 Scope of the Design

This document designs the complete system to be built: two clients, an API gateway, a Node.js main backend, a FastAPI AI backend, PostgreSQL, Redis, Qdrant, MinIO, Judge0, a language-model service and an SMTP server. It covers every functional requirement and every non-functional requirement in SRS 2.1. It does not design the out-of-scope features listed in SRS §2.5.

## 1.5 Document Conventions and References

- Requirement identifiers carry the SRS numbering: FR-###, NFR-###, UC-ROLE-NN and BR-NN.
- Component names are written in PascalCase, for example `MarkingEngine`; database tables are written in snake_case, for example `mark_scheme_point`.
- Sections marked **Figure N** describe a diagram in one or two sentences; the drawing instructions are in Appendix A.
- "To be confirmed" marks a value that is not yet agreed and is listed in Appendix B.
- Technology versions are the latest stable release at implementation time unless a version is explicitly fixed.
- The design uses only free and open-source components.

---

# 2. Design Considerations

## 2.1 Assumptions and Dependencies

### Design assumptions

- A1: The mobile app and web app can share one REST contract and one role model.
- A2: A question's mark scheme can be stored as an ordered list of points with marks, and its total can be validated against the question total.
- A3: The language-model service is reachable over the private network and can be replaced without changing the main backend.
- A4: Judge0 accepts one translated program and standard input per request and enforces its own resource limits.
- A5: Embeddings are recomputed when a question is Published or edited, and Qdrant can be rebuilt from PostgreSQL at any time.
- A6: The deployment host has enough CPU and memory for the container set and the stated 200 concurrent users.
- A7: Past paper questions and mark schemes carry a source line and remain the property of their original owner.
- A8: Reviewers are available to keep the AI-checked queue moving.

### Dependencies

- D1: PostgreSQL for durable storage and Redis for the job queue and short-lived caches.
- D2: Qdrant for similarity search and MinIO for attachments.
- D3: Judge0 and the PEG.js grammar for pseudocode.
- D4: The language-model service and its embedding model.
- D5: SMTP for password reset and account email.
- D6: Docker Compose on one Linux host.
- D7: OpenAPI documents published by the Node.js and FastAPI services.

## 2.2 Design Constraints

1. **Free and open-source technology only.** No component requires a paid licence at run time.
2. **One API, two clients.** Business rules live in the services; the clients only present and collect input.
3. **No user-authored questions.** Only the pipeline creates practice questions, and only Reviewers and Admins change status.
4. **Typed answers only.** Attachments are limited to community posts and teacher notes.
5. **AI is labelled and optional.** Marking, the AI check and the coach degrade to a saved state and a retry when the model is unavailable.
6. **One topic per question.** The schema and API enforce the rule.
7. **Deployment on one Linux host.** The stack must start with one Docker Compose command.
8. **Content rights.** Past paper content remains the property of its original owner; every past paper question shows its source line, and the platform is non-commercial and educational. The product states that it is not affiliated with CAIE.

## 2.3 Design Goals and Principles

| Goal | Design decision |
| --- | --- |
| Correctness of marking | Point-by-point evaluation with deterministic rules first and a model judgment second; totals capped; every missed point carries feedback. |
| Content safety | Published-only visibility enforced in the service layer; status changes audited; the AI never publishes or rejects. |
| Responsiveness under AI latency | Background pipeline through Redis; marking and coach calls have timeouts and degrade gracefully; student screens never wait for a pipeline run. |
| Portability | Containers, environment-based configuration, PostgreSQL as source of truth, Qdrant rebuildable. |
| Testability | Pure marking rules and numeric checks are unit-testable; service contracts are published; dependencies are injectable. |
| Maintainability | Separate clients and services, one route per use case, one component per responsibility, OpenAPI contracts. |
| Security | Gateway JWT checks, server-side object authorisation, parameterised SQL, sandbox isolation, audit trail. |
| Openness | Only open-source components, recorded licences and reproducible deployment. |

## 2.4 Risks and Volatile Areas

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Language-model marking varies between runs | Medium | High | Deterministic rules for known points, a fixed model version, temperature 0, a held-out accuracy set, and human review of flagged attempts. |
| Model or sandbox outage | Medium | Medium | Circuit breaker, saved answer, plain-language message, retry later, health checks. |
| Source metadata is wrong on import | Medium | Medium | Admin checks the source line and checksum on import, and every past paper question shows its source line. |
| Pipeline produces weak questions | Medium | Medium | AI check with reasons, Reviewer approval, auto-rejection of incomplete drafts, similarity scoring. |
| Pseudocode grammar diverges from the syllabus | Medium | Medium | Construct list confirmed with a subject teacher, grammar tests per construct, a published help screen. |
| Load above the stated target | Low | Medium | k6 tests at 200 concurrent users, indexed queries, Redis caching, horizontal scaling path. |
| Data loss | Low | High | Daily backups, seven-day retention, restore test, idempotent writes. |
| Under-18 privacy | Medium | High | Data minimisation, display names in public, private attempts and coach history, consent at registration. |

---

# 3. System Architecture

## 3.1 System Level Architecture

Excelerate is a set of containers behind one API gateway. The clients never reach a database, object store or model directly. The gateway authenticates the JWT, checks the role and forwards to the main backend or the AI backend. The main backend owns platform state; the AI backend owns model work and the pipeline.

![Figure 1 — Component architecture](diagrams/sds-fig-01-component-architecture-readable.png)

**Figure 1 — System-level architecture.** The diagram shows the two clients, the gateway, the main and AI backends, the four data stores and the three external services, with the direction of each call.

| Component | Responsibility | Interfaces |
| --- | --- | --- |
| WebApp | React and TypeScript web client for all four roles. | HTTPS/JSON to `APIGateway`. |
| MobileApp | React Native client for Android and iOS. | HTTPS/JSON to `APIGateway`. |
| APIGateway | Terminate TLS, verify JWT, check role, rate-limit and route. | `JWTGuard`; forwards to main or AI backend. |
| JWTGuard | Validate access tokens, attach user and role, reject expired or forbidden calls. | Gateway middleware. |
| AuthService | Registration, sign-in, sign-out, refresh, password reset. | `/auth/*`, `EmailService`, `app_user`. |
| ProfileService | Profile read and update, export and deletion requests. | `/me`, `app_user`. |
| UserAdminService | Staff account creation, user listing, deactivation. | `/admin/users`, `app_user`, `AuditService`. |
| CatalogueService | Subjects, topics, topic progress. | `/subjects`, `/topics`, PostgreSQL. |
| QuestionService | Question list, detail, mark scheme reveal, stats, save for later, publication guard. | `/questions/*`, PostgreSQL, `QdrantIndex` on publish. |
| SearchService | Text and similarity search over questions. | `/questions?q=`, `/admin/similarity`, `QdrantIndex`. |
| AttemptService | Validate, create and store attempts; call marking; retry. | `/attempts`, `MarkingClient`, `attempt`. |
| MarkingClient | Call the AI marking endpoint with a timeout, circuit breaker and fallback state. | HTTPS to `MarkingEngine`. |
| MarkingEngine | Hybrid point-by-point marking: rules, keywords and model judgment. | FastAPI `/mark`, `NumericChecker`, language-model service. |
| NumericChecker | Value tolerance, unit and significant-figure checks. | Called by `MarkingEngine`. |
| CompilerService | Translate CAIE pseudocode with a PEG.js grammar. | `/compiler/translate`, `/compiler/run`. |
| Judge0Client | Submit a program to Judge0 and normalise output, errors and limits. | HTTPS to Judge0. |
| SolutionService | List, create and verify solutions; likes. | `/solutions/*`, PostgreSQL. |
| CommentService | Comments and replies on solutions. | `/solutions/{id}/comments`. |
| DiscussionService | Question-level discussion posts. | `/questions/{id}/discussion`. |
| ProgressService | Topic marks, attempt history, weak topics and suggestions. | `/me/progress`. |
| CoachClient | Call the AI coach with context and enforce the UI contract. | HTTPS to `CoachEngine`. |
| CoachEngine | RAG coach: retrieve question, mark-scheme and note passages; apply guardrails; store history. | FastAPI `/coach`, `RetrievalService`, `coach_*`. |
| RetrievalService | Embed the query and retrieve passages from Qdrant. | `QdrantIndex`, `EmbeddingService`. |
| EmbeddingService | Compute and update question embeddings. | Qdrant, language-model service. |
| NotificationService | Create, list and mark read; deep links. | `/notifications`, `notification`. |
| TeacherNoteService | Publish, edit, delete, list and download notes. | `/notes`, `FileService`. |
| FileService | Store and serve private attachments through signed URLs. | MinIO, `attachment`. |
| ReportService | Accept and list content reports. | `/reports`. |
| ModerationService | Apply hide, remove, warn and suspend decisions. | `/admin/reports/*`, `AuditService`. |
| ContentAdminService | Import sources, tag content, maintain topics and question metadata. | `/admin/sources`, `/admin/questions`, `/admin/topics`. |
| PipelineService | Validate and enqueue runs; expose run status and counts. | `/admin/pipeline-runs`, `RedisQueue`. |
| PipelineWorker | Consume a run, retrieve sources, produce drafts, apply completeness rules, run the AI check. | `RedisQueue`, `AIQuestionChecker`, PostgreSQL. |
| AIQuestionChecker | Score topic fit, difficulty fit, mark-scheme consistency and similarity. | FastAPI `/pipeline/check`, language-model service, `QdrantIndex`. |
| ReviewerService | Queue, detail and decisions; publication transition. | `/review/*`, PostgreSQL, `AuditService`. |
| AuditService | Append-only record of status, moderation and staff-account changes. | `review_record`, `report`. |
| EmailService | Send reset and account email through SMTP. | SMTP server. |
| PostgreSQL | Source of truth for all entities in §5.1. | SQL over the private network. |
| RedisQueue | Job queue and short-lived caches. | Redis protocol. |
| QdrantIndex | Collection `questions` with embeddings and filter payload. | Qdrant API. |
| MinIOStore | Private object storage for attachments. | S3-compatible API. |

## 3.2 Software Architecture

The services follow a **layered request flow** with a strict dependency direction:

1. **Client layer** — screens, components, local form state and platform storage for unsent answers. It calls only the gateway.
2. **Edge layer** — gateway routing, TLS, JWT validation, role checks, rate limits and request IDs.
3. **Service layer** — Node.js domain services for accounts, content, attempts, community, progress, notes, notifications, review and administration; FastAPI services for marking, pipeline, embeddings and coach.
4. **Data layer** — PostgreSQL repositories, Redis, Qdrant and MinIO.

![Figure 2 — Layered architecture](diagrams/sds-fig-02-layered-architecture-readable.png)

**Figure 2 — Layered software architecture.** The diagram shows the client, edge, service and data layers, the synchronous call direction, the asynchronous Redis path to the pipeline worker, and the rule that a layer calls only the layer below it.

| Layer | Contains | May call | Must not |
| --- | --- | --- | --- |
| Client | Web and mobile screens, components, local draft storage | Edge API | Databases, model services, Judge0 |
| Edge | Gateway, JWT guard, rate limiter | Service APIs | Data stores directly |
| Service | Domain services, policies, clients | Data layer, other services through contracts | Render client markup |
| Data | Repositories, Redis, Qdrant, MinIO | Storage engines | Business decisions |

**Communication rules.** Synchronous calls are HTTPS/JSON with a 15-second client timeout; internal service calls time out sooner and use a circuit breaker. Writes accept an idempotency key. The pipeline is the only asynchronous path: the main backend enqueues a run in Redis and returns immediately; the worker updates PostgreSQL and the run record. Notifications are created in the same transaction as the event that triggers them.

## 3.3 Deployment Architecture

![Figure 3 — Deployment topology](diagrams/sds-fig-03-deployment-topology-readable.png)

**Figure 3 — Deployment architecture.** The diagram shows the Android and iOS devices and browsers, the reverse proxy and gateway, the Node.js and FastAPI containers, PostgreSQL, Redis, Qdrant, MinIO, Judge0 and the language-model and SMTP services, with TLS on every external link.

The complete stack runs on one Linux host through Docker Compose. Containers are `proxy`, `gateway`, `api` (Node.js), `ai` (FastAPI), `worker` (pipeline worker), `postgres`, `redis`, `qdrant`, `minio`, `judge0` and `smtp`. Only the proxy publishes a public port. The gateway, API, AI and worker share a private network. PostgreSQL data and MinIO objects use named volumes. A daily backup job writes a compressed database dump to off-host storage and keeps seven days. Health checks gate startup; the proxy returns a maintenance response when the API is unhealthy.

| Node | Software | Purpose |
| --- | --- | --- |
| Client devices | React Native app; current browsers | Presentation and local draft preservation |
| Edge host | Nginx reverse proxy, API gateway | TLS, HSTS, rate limit, JWT, routing |
| Application | Node.js `api`, FastAPI `ai`, `worker` | Business logic, model work, pipeline |
| Data | PostgreSQL, Redis, Qdrant, MinIO | Durable state, jobs, vectors, files |
| External | Judge0, language-model service, SMTP | Sandbox, AI, email |

**Figure 3** covers the topology; Appendix A lists every node and label for the drawing.

## 3.4 Technology Stack

| Part | Technology | Version | Justification |
| --- | --- | --- | --- |
| Mobile app | React Native | Latest stable (fixed at implementation) | One codebase for Android and iOS with native navigation. |
| Web app | React with TypeScript | Latest stable (fixed at implementation) | Typed components and a shared API contract. |
| Main backend | Node.js | Latest stable (fixed at implementation) | Same language family as the clients; strong HTTP ecosystem. |
| AI backend | FastAPI (Python) | Latest stable (fixed at implementation) | Model, embedding and retrieval libraries are Python-first. |
| Entry point | API gateway with JWT and role checks | Latest stable (fixed at implementation) | One authenticated boundary for all clients. |
| Main database | PostgreSQL | Latest stable (fixed at implementation) | Relational integrity for mark schemes, attempts and audit records. |
| Cache and job queue | Redis | Latest stable (fixed at implementation) | Fast queue for pipeline jobs and short-lived caches. |
| Vector search | Qdrant | Latest stable (fixed at implementation) | Open-source similarity search with payload filters. |
| File storage | MinIO | Latest stable (fixed at implementation) | S3-compatible private object storage. |
| Code execution | Judge0 | Latest stable (fixed at implementation) | Isolated, resource-limited execution of untrusted programs. |
| Pseudocode translation | PEG.js | Latest stable (fixed at implementation) | A maintainable grammar for the CAIE pseudocode subset. |
| AI | LangChain RAG over an open-source language model, grounded by retrieval | Latest stable (fixed at implementation) | Retrieval grounding, prompt control and a replaceable model. |
| Email | SMTP | Latest stable (fixed at implementation) | Transactional email without a paid provider. |
| Deployment | Docker containers (Docker Compose), one Linux host | Latest stable (fixed at implementation) | Reproducible single-command startup within the project budget. |

---

# 4. Design Strategy

| Decision area | Decision and reasoning | Trade-off |
| --- | --- | --- |
| System decomposition | Separate clients, gateway, main backend, AI backend and pipeline worker. Model work has different scaling and failure behaviour from platform CRUD. | More containers and contracts than a monolith. |
| Question model | One `question` table with `kind` past/practice, a status and one topic. Both kinds share the hub, marking and community. | A few nullable fields for practice-only pipeline links. |
| Content pipeline | Background job, Draft → AI-checked → Published/Rejected. AI never publishes. | Review latency before a question is visible. |
| Marking | Deterministic checks first, model judgment second, one point at a time, total capped. | Requires a held-out accuracy evaluation and a model dependency. |
| Pseudocode | PEG.js translation to a program Judge0 runs, with fixed limits. The grammar and limits are server-side. | Only the listed constructs are supported. |
| AI coach | RAG over questions, mark schemes and notes plus the student's progress summary, with guardrails. | Model cost and latency; answers are deliberately bounded. |
| Search | PostgreSQL for filters and text, Qdrant for similarity. | Two stores to keep consistent; Qdrant is rebuildable. |
| Storage | PostgreSQL source of truth, MinIO for files, Qdrant for vectors. | Backups must cover both the database and the object store. |
| Deployment | Docker Compose on one host for the evaluation. | Horizontal scaling is a later step. |
| Security | Gateway JWT, server-side RBAC, object-level checks, audit trail. | Token and access-rule plumbing on every route. |
| Testing | Unit tests on pure rules; API tests against the gateway; contract tests between services; k6, ZAP and axe for NFRs. | Requires a test environment with all containers. |

---

# 5. Detailed System Design

## 5.1 Database Design

### 5.1.1 ER Diagram

![Figure 4 — Entity–relationship model](diagrams/sds-fig-04-entity-relationship-model-readable.png)

**Figure 4 — Entity–relationship diagram.** The diagram shows the users, content, pipeline and review, attempts, community, notes, reports and coach entities, with primary keys underlined, foreign keys marked `(FK)` and crow's-foot cardinalities.

The design has five clusters: people and access (`app_user`), content (`subject`, `topic`, `source_document`, `question`, `mark_scheme_point`, `question_appearance`), pipeline and review (`pipeline_run`, `pipeline_source`, `ai_check_result`, `review_record`), learning (`attempt`, `attempt_point`, `coach_conversation`, `coach_message`), and community (`solution`, `solution_comment`, `solution_like`, `question_discussion`, `teacher_note`, `attachment`, `report`, `notification`). `Class` entities are deliberately absent: classrooms are out of scope in this release.

### 5.1.2 Data Dictionary

#### 5.1.2.1 People and access

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `app_user.user_id` | UUID | PK, default gen_random_uuid() | Opaque identifier. |
| `app_user.email` | CITEXT | UNIQUE, NOT NULL | Login identifier; never published. |
| `app_user.password_hash` | TEXT | NOT NULL | Argon2id or bcrypt hash; never logged. |
| `app_user.display_name` | VARCHAR(60) | NOT NULL | Public name in community and notes. |
| `app_user.role` | ENUM | NOT NULL | `student`, `teacher`, `reviewer`, `admin`; exactly one. |
| `app_user.status` | ENUM | NOT NULL, default `active` | `active` or `deactivated`. |
| `app_user.consent_at` | TIMESTAMPTZ | NULL | Set when the privacy notice is accepted. |
| `app_user.created_at`, `updated_at` | TIMESTAMPTZ | NOT NULL | UTC. |

#### 5.1.2.2 Content

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `subject.subject_id` | UUID | PK | |
| `subject.code` | VARCHAR(8) | UNIQUE, NOT NULL | `9618` or `9702`. |
| `subject.name`, `description` | VARCHAR | NOT NULL | Catalogue display. |
| `subject.active` | BOOLEAN | NOT NULL, default true | Retired subjects remain for history. |
| `topic.topic_id` | UUID | PK | |
| `topic.subject_id` | UUID | FK → subject, NOT NULL | One subject per topic. |
| `topic.name`, `description` | VARCHAR | NOT NULL | |
| `topic.order_index` | SMALLINT | NOT NULL | Display order within the subject. |
| `topic.active` | BOOLEAN | NOT NULL, default true | |
| `source_document.source_id` | UUID | PK | |
| `source_document.subject_id`, `topic_id` | UUID | FK, NOT NULL | Import tags. |
| `source_document.year`, `paper` | SMALLINT | NULL | Example: 2023, 4. |
| `source_document.file_kind` | ENUM | NOT NULL | `paper` or `mark_scheme`. |
| `source_document.object_key`, `checksum` | TEXT | NOT NULL | MinIO key and SHA-256. |
| `source_document.imported_by`, `imported_at` | UUID, TIMESTAMPTZ | FK → app_user, NOT NULL | |
| `question.question_id` | UUID | PK | |
| `question.subject_id`, `topic_id` | UUID | FK, NOT NULL | Exactly one topic (BR-10). |
| `question.kind` | ENUM | NOT NULL | `past_paper` or `practice`. |
| `question.status` | ENUM | NOT NULL | `draft`, `ai_checked`, `published`, `rejected` (BR-03). |
| `question.source_line` | VARCHAR(120) | NULL | Required for past paper: "9702 Paper 4, 2023". |
| `question.year`, `paper` | SMALLINT | NULL | Past paper only. |
| `question.difficulty` | ENUM | NOT NULL | `easy`, `medium`, `hard`. |
| `question.marks` | SMALLINT | NOT NULL, CHECK > 0 | Must equal the mark-scheme total (BR-04). |
| `question.stem` | TEXT | NOT NULL | |
| `question.pipeline_run_id` | UUID | FK → pipeline_run, NULL | Set for practice questions. |
| `question.created_at`, `updated_at`, `published_at` | TIMESTAMPTZ | NOT NULL | |
| `mark_scheme_point.point_id` | UUID | PK | |
| `mark_scheme_point.question_id` | UUID | FK, NOT NULL | |
| `mark_scheme_point.position` | SMALLINT | NOT NULL | UNIQUE with question. |
| `mark_scheme_point.text` | TEXT | NOT NULL | One credit-worthy statement. |
| `mark_scheme_point.marks` | SMALLINT | NOT NULL, CHECK >= 1 | |
| `question_appearance.appearance_id` | UUID | PK | |
| `question_appearance.question_id` | UUID | FK, NOT NULL | |
| `question_appearance.year`, `paper`, `session`, `variant` | SMALLINT / VARCHAR | NOT NULL | Question history for the Stats tab. |

#### 5.1.2.3 Pipeline and review

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `pipeline_run.run_id` | UUID | PK | |
| `pipeline_run.admin_id` | UUID | FK → app_user, NOT NULL | |
| `pipeline_run.subject_id`, `topic_id` | UUID | FK, NOT NULL | |
| `pipeline_run.difficulty` | ENUM | NOT NULL | Requested difficulty. |
| `pipeline_run.requested_count` | SMALLINT | NOT NULL, CHECK 1–20 | |
| `pipeline_run.status` | ENUM | NOT NULL | `queued`, `running`, `completed`, `failed`. |
| `pipeline_run.produced_count`, `rejected_count`, `checked_count` | SMALLINT | NOT NULL, default 0 | Run counts. |
| `pipeline_run.error` | TEXT | NULL | Failure reason. |
| `pipeline_run.started_at`, `finished_at` | TIMESTAMPTZ | NULL | |
| `pipeline_source.question_id` | UUID | FK → question, NOT NULL | Produced question. |
| `pipeline_source.source_question_id` | UUID | FK → question, NOT NULL | Past paper used. |
| `pipeline_source.similarity` | NUMERIC(4,3) | NOT NULL | Retrieval score. |
| `ai_check_result.check_id` | UUID | PK | |
| `ai_check_result.question_id` | UUID | FK, NOT NULL | |
| `ai_check_result.result` | ENUM | NOT NULL | `pass` or `flagged`. |
| `ai_check_result.reasons` | JSONB | NOT NULL | Topic, difficulty, consistency and similarity findings. |
| `ai_check_result.model_version` | VARCHAR(60) | NOT NULL | Reproducibility. |
| `ai_check_result.created_at` | TIMESTAMPTZ | NOT NULL | |
| `review_record.record_id` | UUID | PK | |
| `review_record.question_id` | UUID | FK, NOT NULL | |
| `review_record.actor_id` | UUID | FK → app_user, NOT NULL | Reviewer, Admin or pipeline system account. |
| `review_record.decision` | ENUM | NOT NULL | `approve`, `edit`, `reject`, `auto_reject`. |
| `review_record.previous_status`, `new_status` | ENUM | NOT NULL | Question status before and after. |
| `review_record.comment` | TEXT | NULL | Required for reject. |
| `review_record.created_at` | TIMESTAMPTZ | NOT NULL | Append-only. |

#### 5.1.2.4 Attempts and progress

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `attempt.attempt_id` | UUID | PK | |
| `attempt.user_id` | UUID | FK → app_user, NOT NULL | Owner; private (BR-06). |
| `attempt.question_id` | UUID | FK, NOT NULL | |
| `attempt.answer_text` | TEXT | NOT NULL | Typed text, numeric value or pseudocode. |
| `attempt.answer_mode` | ENUM | NOT NULL | `text`, `numeric`, `pseudocode`. |
| `attempt.awarded`, `total` | SMALLINT | NOT NULL | `awarded` ≤ `total` ≤ question marks. |
| `attempt.feedback` | JSONB | NOT NULL | Per-point flags and short comments. |
| `attempt.status` | ENUM | NOT NULL | `marking`, `marked`, `failed`. |
| `attempt.idempotency_key` | VARCHAR(80) | UNIQUE with user | Prevents duplicate submission. |
| `attempt.created_at` | TIMESTAMPTZ | NOT NULL | UTC. |
| `attempt_point.attempt_id`, `point_id` | UUID | PK pair, FK | |
| `attempt_point.awarded` | BOOLEAN | NOT NULL | |
| `attempt_point.feedback` | TEXT | NULL | Short plain-language comment. |

#### 5.1.2.5 Community, notes and reports

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `solution.solution_id` | UUID | PK | |
| `solution.question_id`, `author_id` | UUID | FK, NOT NULL | |
| `solution.body` | TEXT | NOT NULL | |
| `solution.code` | TEXT | NULL | Optional pseudocode. |
| `solution.verified_by`, `verified_at` | UUID, TIMESTAMPTZ | NULL | Teacher verification (Could). |
| `solution.like_count`, `comment_count` | INTEGER | NOT NULL, default 0 | Denormalised counters. |
| `solution.hidden` | BOOLEAN | NOT NULL, default false | Set by moderation. |
| `solution.created_at` | TIMESTAMPTZ | NOT NULL | |
| `solution_comment.comment_id` | UUID | PK | |
| `solution_comment.solution_id`, `author_id` | UUID | FK, NOT NULL | |
| `solution_comment.parent_comment_id` | UUID | FK → self, NULL | Reply thread. |
| `solution_comment.body` | TEXT | NOT NULL | |
| `solution_like.solution_id`, `user_id` | UUID | PK pair | One like per user (BR-05). |
| `question_discussion.post_id` | UUID | PK | |
| `question_discussion.question_id`, `author_id` | UUID | FK, NOT NULL | |
| `question_discussion.body` | TEXT | NOT NULL | |
| `teacher_note.note_id` | UUID | PK | |
| `teacher_note.author_id`, `subject_id`, `topic_id` | UUID | FK, NOT NULL | |
| `teacher_note.title`, `body` | VARCHAR, TEXT | NOT NULL | |
| `teacher_note.attachment_id` | UUID | FK → attachment, NULL | |
| `teacher_note.published_at`, `updated_at`, `deleted_at` | TIMESTAMPTZ | | Soft delete. |
| `attachment.attachment_id` | UUID | PK | |
| `attachment.owner_id` | UUID | FK → app_user, NOT NULL | |
| `attachment.target_type`, `target_id` | ENUM, UUID | NOT NULL | `solution` or `teacher_note`. |
| `attachment.original_name`, `mime_type`, `size_bytes`, `object_key` | VARCHAR / INTEGER | NOT NULL | Type and size checked at upload. |
| `report.report_id` | UUID | PK | |
| `report.reporter_id` | UUID | FK → app_user, NOT NULL | |
| `report.target_type`, `target_id` | ENUM, UUID | NOT NULL | Solution, comment, discussion or note. |
| `report.reason` | TEXT | NOT NULL | |
| `report.status` | ENUM | NOT NULL | `open`, `actioned`, `dismissed`. |
| `report.action`, `moderator_id`, `note` | ENUM, UUID, TEXT | NULL | Decision details. |

#### 5.1.2.6 Coach and notifications

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `coach_conversation.conversation_id` | UUID | PK | |
| `coach_conversation.user_id` | UUID | FK → app_user, NOT NULL | One conversation per student; created on first message. |
| `coach_conversation.started_at`, `last_message_at` | TIMESTAMPTZ | NOT NULL | |
| `coach_message.message_id` | UUID | PK | |
| `coach_message.conversation_id` | UUID | FK, NOT NULL | |
| `coach_message.role` | ENUM | NOT NULL | `user` or `coach`. |
| `coach_message.body` | TEXT | NOT NULL | |
| `coach_message.question_id`, `attempt_id` | UUID | FK, NULL | Attached context. |
| `coach_message.created_at` | TIMESTAMPTZ | NOT NULL | |
| `notification.notification_id` | UUID | PK | |
| `notification.user_id` | UUID | FK, NOT NULL | |
| `notification.type` | VARCHAR(40) | NOT NULL | Result, comment, note, review, report, account. |
| `notification.message` | VARCHAR(240) | NOT NULL | |
| `notification.target_route` | VARCHAR(200) | NOT NULL | Client route or deep link. |
| `notification.read_at` | TIMESTAMPTZ | NULL | Unread when null. |
| `notification.created_at` | TIMESTAMPTZ | NOT NULL | |

#### 5.1.2.7 Vector index

Qdrant holds one collection, `questions`. Each point stores the question embedding as the vector and the payload `question_id`, `subject_id`, `topic_id`, `difficulty`, `kind` and `status`. PostgreSQL is the source of truth: embeddings are (re)computed when a question is published or edited, and the whole collection can be rebuilt from PostgreSQL by replaying published questions. Student searches filter on `status = published`; Reviewer and Admin similarity searches may include other statuses. Deleting a question deletes its point in the same operation.

**Retention and integrity.** Attempts, solutions and notes live for the life of the account. Audit records are kept for at least 12 months. Deleted accounts anonymise their public posts and remove personal data. Attachments are deleted from MinIO when their target is deleted or within 30 days of an account deletion. A nightly dump retains seven days (NFR-011). Foreign keys use `ON DELETE RESTRICT` for content referenced by attempts, and `ON DELETE CASCADE` for comments, likes, attempt points and coach messages.

## 5.2 Class and Component Design

The system is a set of services, not one object model. Each component below has one responsibility and a published interface. The gateway and the Node.js services form the main backend; the FastAPI components form the AI backend; the clients hold presentation only.

![Figure 5 — Component dependencies](diagrams/sds-fig-05-component-dependencies.png)

**Figure 5 — Class and component diagram.** The diagram shows the client components, the gateway, the main-backend services, the AI-backend services and the data stores grouped by package, with dependency arrows for synchronous calls, a queue arrow to the pipeline worker, and composition marks where a service owns its repository client.

| Component | Package | Responsibility | Key methods / events |
| --- | --- | --- | --- |
| WebApp | Client | React and TypeScript screens for all roles; local preservation of unsent answers. | `renderRoute()`, `submitAnswer()`, `keepDraft()`. |
| MobileApp | Client | React Native screens and navigation for Android and iOS. | `renderRoute()`, `submitAnswer()`, `keepDraft()`. |
| RegisterForm | Client | Registration and password-rule feedback. | `validate()`, `submit()`. |
| SolvePanel | Client | Answer mode selection, draft handling, submission state. | `setMode()`, `submit()`, `restoreDraft()`. |
| ResultPanel | Client | Mark, point list, feedback and next actions. | `renderResult()`, `retry()`, `next()`. |
| EditorPanel | Client | Pseudocode editor, template, input values, output and errors. | `setSource()`, `run()`, `reset()`, `showConstructs()`. |
| CommunityFeed | Client | Feed, filters, likes, comments and reporting entry points. | `filter()`, `like()`, `comment()`. |
| APIGateway | Edge | TLS termination, routing, request IDs, rate limits. | `route()`, `rateLimit()`. |
| JWTGuard | Edge | Access-token validation and role attachment. | `verify()`, `requireRole()`. |
| AuthService | Main backend | Registration, sign-in, refresh, sign-out, password reset. | `register()`, `login()`, `refresh()`, `resetRequest()`, `resetConfirm()`. |
| ProfileService | Main backend | Profile read and update, export and deletion. | `get()`, `update()`, `export()`, `requestDeletion()`. |
| UserAdminService | Main backend | Staff account creation, listing, deactivation. | `createStaff()`, `listUsers()`, `deactivate()`. |
| CatalogueService | Main backend | Subjects, topics and topic progress. | `subjects()`, `topics()`, `progress()`. |
| QuestionService | Main backend | Question list, detail, mark scheme reveal, stats, save for later, publication guard. | `list()`, `get()`, `revealMarkScheme()`, `assertPublished()`, `saveForLater()`. |
| SearchService | Main backend | Text search and similarity search. | `search()`, `similar()`, `reindex()`. |
| AttemptService | Main backend | Validate and create attempts, call marking, expose history. | `submit()`, `get()`, `history()`, `retry()`. |
| MarkingClient | Main backend | Call the AI marking endpoint with timeout, circuit breaker and saved fallback. | `mark()`, `isDegraded()`. |
| CompilerService | Main backend | Translate CAIE pseudocode and request a sandbox run. | `translate()`, `run()`. |
| Judge0Client | Main backend | Submit a program, normalise stdout, stderr, status and limits. | `execute()`. |
| SolutionService | Main backend | List, create, verify and rank solutions; likes. | `list()`, `create()`, `like()`, `verify()`. |
| CommentService | Main backend | Comments and replies with counts. | `list()`, `add()`. |
| DiscussionService | Main backend | Question discussion posts. | `list()`, `add()`. |
| ProgressService | Main backend | Topic marks, attempt history, weak topics, suggestions, trend. | `byTopic()`, `weakTopics()`, `history()`, `trend()`. |
| CoachClient | Main backend | Build coach context and call the AI backend. | `sendMessage()`, `history()`. |
| NotificationService | Main backend | Create, list, mark read and resolve deep links. | `create()`, `list()`, `markRead()`. |
| TeacherNoteService | Main backend | Publish, edit, delete, list and download notes. | `publish()`, `update()`, `remove()`, `list()`. |
| FileService | Main backend | Validate, store and serve private attachments. | `upload()`, `signedUrl()`, `remove()`. |
| ReportService | Main backend | Accept reports and list them for moderation. | `create()`, `list()`. |
| ModerationService | Main backend | Hide, remove, warn and suspend decisions. | `apply()`. |
| ContentAdminService | Main backend | Source import, question metadata, topic maintenance. | `importSource()`, `upsertQuestion()`, `upsertTopic()`. |
| PipelineService | Main backend | Validate and enqueue runs; read run status and counts. | `startRun()`, `runStatus()`, `listRuns()`. |
| ReviewerService | Main backend | Queue, detail and decisions; status transition. | `queue()`, `detail()`, `decide()`. |
| AuditService | Main backend | Append-only records for status and moderation actions. | `record()`, `list()`. |
| EmailService | Main backend | Transactional email through SMTP. | `sendReset()`, `sendAccountNotice()`. |
| MarkingEngine | AI backend | Hybrid point-by-point marking and feedback. | `mark(question, answer)`, `validatePoints()`. |
| NumericChecker | AI backend | Value tolerance, unit and significant figures. | `check(value, unit, target)`. |
| PipelineWorker | AI backend | Consume a run, retrieve sources, produce drafts, apply rules and AI check. | `consume(job)`, `produce()`, `validateDraft()`, `checkDraft()`. |
| AIQuestionChecker | AI backend | Topic fit, difficulty fit, consistency and similarity scoring. | `check(question)`. |
| EmbeddingService | AI backend | Compute and update question embeddings. | `embed()`, `upsertQdrant()`, `rebuild()`. |
| CoachEngine | AI backend | RAG coach with guardrails and conversation storage. | `reply()`, `guard()`, `saveTurn()`. |
| RetrievalService | AI backend | Retrieve passages from Qdrant for marking, checks and coach. | `retrieve(query, filters)`. |
| PostgreSQL | Data | Source of truth for every table in §5.1. | SQL repository interface. |
| RedisQueue | Data | Queue and retry accounting for pipeline jobs. | `enqueue()`, `dequeue()`, `retry()`. |
| QdrantIndex | Data | Collection `questions` with embeddings and payload filters. | `upsert()`, `search()`, `delete()`. |
| MinIOStore | Data | Private attachments with signed URLs. | `put()`, `sign()`, `delete()`. |

**Relationships.** `AttemptService` owns `MarkingClient`, which calls `MarkingEngine`; `MarkingEngine` owns `NumericChecker`. `PipelineService` enqueues to `RedisQueue`; `PipelineWorker` consumes, calls `AIQuestionChecker`, `EmbeddingService` and `QuestionService` through the internal contract, and writes `pipeline_run`. `ReviewerService` calls `AuditService` and `QuestionService` in one transaction. `SearchService` owns `QdrantIndex`; `CoachEngine` owns `RetrievalService`. Clients depend only on `APIGateway`.

## 5.3 Application Design

### 5.3.1 Data Flow Diagrams

![Figure 6 — DFD level 0 (context)](diagrams/sds-fig-06-dfd-context.png)

**Figure 6 — DFD Level 0 (context).** The diagram shows process 0, Excelerate, with the four human roles and the three external services that exchange data with it, and no database at this level.

![Figure 7 — DFD level 1](diagrams/sds-fig-07-dfd-level-1.png)

**Figure 7 — DFD Level 1.** The diagram decomposes process 0 into the ten processes and ten stores in the table below, with every data flow labelled.

| Process | Name | Inputs | Outputs | Stores |
| --- | --- | --- | --- | --- |
| P1 | Manage accounts and access | Credentials, profile edits, reset request | Session, role home, profile confirmation, reset email | D1 |
| P2 | Serve catalogue and questions | Subject, topic, filters, search, question ID | Question list, question, mark scheme, source line, stats | D2, D3 |
| P3 | Attempt and mark | Answer, answer mode, question ID | Attempt, point results, feedback, delayed-marking notice | D3, D4 |
| P4 | Run pseudocode | Source, input values | Output, error with line, limit notice | D3 (question context) |
| P5 | Manage community | Solution, like, comment, discussion post, report | Ranked solutions, threads, counts, report record | D5, D9 |
| P6 | Serve teacher notes | Note, attachment, topic filter | Published notes, signed download | D6 |
| P7 | Compute progress and coach | Attempt history, coach message, attachment context | Topic marks, weak topics, coach reply | D4, D7 |
| P8 | Run content pipeline | Run request, sources, retrieval results | Drafts, rejections, AI check results, run status | D3, D8, D10 |
| P9 | Review practice questions | Queue filters, decision, comment | Published or rejected question, audit record | D3, D8 |
| P10 | Administer and moderate | Users, topics, reports | Accounts, topic list, moderation action, notifications | D1, D2, D9 |

**Stores:** D1 users; D2 subjects and topics; D3 questions, mark schemes and appearances; D4 attempts and point results; D5 solutions, comments, likes and discussion; D6 notes and attachments; D7 coach conversations; D8 pipeline runs, AI checks and review records; D9 reports and notifications; D10 source documents.

### 5.3.2 Sequence Diagrams

![Figure 8 — Submit an answer and receive a mark](diagrams/sds-fig-08-sequence-submit-and-mark-readable.png)

**Figure 8 — Submit an answer and receive a mark.** The diagram shows the student client calling the API gateway, AttemptService, the FastAPI MarkingEngine, PostgreSQL and the language-model service, with MarkingClient and NumericChecker shown inside AttemptService and MarkingEngine, and an alternative for a marking timeout.

![Figure 9 — Run pseudocode](diagrams/sds-fig-09-sequence-run-pseudocode-readable.png)

**Figure 9 — Run pseudocode.** The diagram shows the student client calling the API gateway, CompilerService translating with the PEG.js grammar and submitting to Judge0, and the normalised output or line-numbered error returned to the editor.

![Figure 10 — Like and comment on a solution](diagrams/sds-fig-10-sequence-like-and-comment-readable.png)

**Figure 10 — Like and comment on a solution.** The diagram shows CommunityService handling a like toggle and a comment with two alternatives, updating PostgreSQL counts and notifying the solution author.

![Figure 11 — Admin runs the question pipeline](diagrams/sds-fig-11-sequence-question-pipeline-readable.png)

**Figure 11 — Admin runs the question pipeline.** The diagram shows the Admin client/gateway starting a run, PipelineService enqueuing it in RedisQueue, PipelineWorker retrieving from Qdrant and calling the language model, PostgreSQL status updates, and the Admin reading run counts.

![Figure 12 — Reviewer decides on a practice question](diagrams/sds-fig-12-sequence-review-decision-readable.png)

**Figure 12 — Reviewer decides on a practice question.** The diagram shows the Reviewer client loading the queue, ReviewerService taking the Approve, Edit or Reject decision, QuestionService validating and saving the status, AuditService recording it, and publication visibility.

### 5.3.3 State Transition Diagrams

![Figure 13 — Practice question lifecycle](diagrams/sds-fig-13-question-lifecycle.png)

**Figure 13 — Practice question lifecycle.** The diagram shows Draft moving to Rejected on an automatic completeness failure, to AI-checked after a complete AI check, then to Published on approval or Rejected on rejection, with Edit returning AI-checked to itself.

| State | Event | Guard | Next state | Side effect |
| --- | --- | --- | --- | --- |
| Draft | Completeness check | Missing mark scheme or total ≠ marks | Rejected | Reason recorded in `review_record`. |
| Draft | AI check | Complete draft | AI-checked | `ai_check_result` stores pass or flagged and reasons. |
| AI-checked | Reviewer edits | — | AI-checked | Content saved, audit record, fresh decision required. |
| AI-checked | Reviewer approves | Total = marks | Published | Audit record, embedding upsert, visible to students. |
| AI-checked | Reviewer rejects | Comment present | Rejected | Audit record, hidden from students. |
| Published | Admin corrects metadata | Total = marks | Published | Audit record, embedding refresh. |

![Figure 14 — Attempt lifecycle](diagrams/sds-fig-14-attempt-lifecycle.png)

**Figure 14 — Attempt lifecycle.** The diagram shows an attempt moving from created to marking to marked, with a failed marking branch that keeps the answer and allows one or more retries; each retry is a new attempt.

### 5.3.4 Activity Diagrams

![Figure 15 — Activity: solve a question](diagrams/sds-fig-15-activity-solve-question.png)

**Figure 15 — Solve a question.** The diagram shows opening a question, choosing an answer mode, writing the answer, optional pseudocode run, validation, submission, marking, the result, and the retry, next-question or share actions.

![Figure 16 — Activity: run the pipeline](diagrams/sds-fig-16-activity-pipeline-run.png)

**Figure 16 — Run the question pipeline.** The diagram shows an Admin starting a run, the queue and worker, retrieval, draft production, automatic rejection or AI check, and the hand-off to the review queue.

![Figure 17 — Activity: review a practice question](diagrams/sds-fig-17-activity-review-question.png)

**Figure 17 — Review a practice question.** The diagram shows the queue, the detail comparison, the decision branch for approve, edit and reject, the audit write, and the return to the queue.

## 5.4 Domain-Specific and Algorithmic Design

### 5.4.1 Marking Engine

**Purpose.** Award marks against the question's mark scheme, point by point, with a short explanation for every missed point.

**Inputs.** The question (stem, marks, kind), its ordered mark-scheme points, the answer text, the answer mode and the attempt's idempotency key.

**Algorithm.**

1. **Validate.** Reject an empty answer; check that the mark-scheme total equals `question.marks`; on a mismatch, return a configuration error and do not mark.
2. **Branch by mode.**
   - **Numeric.** Parse the typed value and unit. Award a point if the value is within the question tolerance (default 1%, configurable per question), the unit matches after normalisation, and the significant figures match. Each test contributes to the point's feedback.
   - **Text and pseudocode.** For each mark-scheme point, run deterministic checks first: required keywords or synonyms, required method line, expected unit, expected final value or statement. If the rules decide the point, record that decision and its reason.
3. **Model judgment.** For points the rules leave undecided, call `MarkingEngine` with a fixed prompt: the question, the point, the answer and, where available, retrieved passages from similar marked answers. The model returns strict JSON `{awarded, reason}` per point at temperature 0 with a fixed model version. It may not change a point the rules already decided, and it cannot award more than the point's marks.
4. **Cap the total.** Sum the awarded points and cap the total at `question.marks`. If points sum higher, cap and record an inconsistency for review.
5. **Persist.** Store `attempt.awarded`, `attempt.total`, `attempt.feedback` and one `attempt_point` row per point. Set `attempt.status = marked`.
6. **Respond.** Return the mark, each point with earned or missed state, and a short comment for each missed point.

**Fallback.** If the model is unavailable or exceeds its timeout, points already decided by rules are kept only when the whole marking can complete; otherwise the attempt is saved with `status = failed`, the answer is preserved, and the student sees a plain-language message with a retry action. No partial mark is shown.

**Accuracy.** The engine is evaluated on a held-out set of examiner-marked answers. The initial target is at least 80% agreement within one mark (NFR-032; owner Shahzad). The report records exact agreement, within-one-mark agreement and per-question confusion. A model or prompt change re-runs the set before release.

### 5.4.2 Pseudocode Compiler

**Purpose.** Let a student write CAIE pseudocode, translate it, run it in an isolated sandbox and read output or a line-numbered error.

**Pipeline.**

1. **Edit.** `EditorPanel` holds the source and an optional input block. The source is sent only when the student selects Translate or Run.
2. **Parse.** `CompilerService` runs the PEG.js grammar and builds an abstract syntax tree. A syntax error returns the pseudocode line, column and a plain message.
3. **Emit.** The emitter produces a Python 3 program together with a source map from emitted lines back to pseudocode lines.
4. **Execute.** `Judge0Client` submits the program and standard input to Judge0 with a 5-second time limit, a 128 MB memory limit and a 64 KB output limit. The sandbox has no network access and no persistent files.
5. **Map results.** Standard output is returned as produced. A runtime error is mapped through the source map to the pseudocode line and a plain explanation. A limit breach returns which limit was reached.
6. **Submit for marking (Should).** The same source can be attached to an attempt as a pseudocode answer; the marking engine receives the source and the question's points.

**Construct set.** The initial set covers declaration and assignment, `INPUT`/`OUTPUT`, `IF`/`ELSE`, `CASE`/`OTHERWISE`, `FOR`, `WHILE`, `REPEAT`, procedures, functions, one-dimensional arrays and the common string and numeric built-ins. The exact list is confirmed against the 9618 syllabus (SRS Appendix A, issue 5; owner Arham) and is published in the help screen (FR-031).

**Failure behaviour.** A Judge0 outage keeps the source in the editor and offers a retry. A translation error never reaches Judge0. Every run is rate-limited per student to protect the shared sandbox.

### 5.4.3 Question Pipeline

**Trigger.** An Admin chooses subject, topic, difficulty and a count between 1 and 20. `PipelineService` validates the request, creates a `pipeline_run` with status `queued`, enqueues a job keyed by the run ID and returns immediately. The request never waits for content and never runs in a student request (FR-054).

**Worker steps.**

1. **Retrieve.** `PipelineWorker` builds a query from the topic and difficulty, embeds it, and asks Qdrant for the most similar published past paper questions. It records each chosen source in `pipeline_source` with its similarity score.
2. **Produce.** It calls the language-model service with a fixed prompt containing the topic, difficulty, count, syllabus conventions and retrieved examples. The response is strict JSON: each question with stem, marks, difficulty, model answer and an ordered mark scheme. Each item becomes a `question` with `kind = practice`, `status = draft`, `pipeline_run_id` and one `topic_id`.
3. **Completeness.** A draft is rejected automatically when it has no mark-scheme points, when the points total does not equal the question marks, when the stem is empty or below the minimum length, or when the topic is missing. The reason is written as an `auto_reject` review record and the status becomes `rejected`.
4. **AI check.** Each complete draft is checked on four dimensions: topic fit, difficulty fit, mark-scheme consistency (every point is credit-worthy and the total matches) and similarity to existing questions (too close is flagged). The result is `pass` or `flagged` with reasons, stored in `ai_check_result`. The question status becomes `ai_checked`. The AI check never publishes and never rejects.
5. **Report.** The worker updates `pipeline_run` counts and status. A run ends `completed` when all requested items have reached a terminal state, or `failed` after three failed attempts with the reason recorded.

**Retries and idempotency.** A failed job is retried up to three times with exponential backoff. The run ID is the idempotency key, so a redelivered job does not duplicate questions. A run may be marked complete with fewer questions than requested; the shortfall is recorded and shown to the Admin.

**Review handoff.** `ReviewerService` lists every `ai_checked` question. Approve publishes within a transaction; Reject requires a comment; Edit saves content and keeps the question `ai_checked` for a fresh decision. Every transition writes `review_record`. Publishing triggers an embedding upsert so the question is immediately searchable.

### 5.4.4 Study Coach

**Purpose.** Explain method and mark schemes, give hints and suggest revision, using the student's own progress data, without completing assessed work.

**Context assembly.** `CoachClient` sends the message, an optional question ID or attempt ID, and the student's progress summary. `CoachEngine` uses `RetrievalService` to fetch relevant passages from Qdrant: the question, its mark scheme, related teacher notes and, where useful, the student's recent missed points. The prompt is assembled with clear delimiters between instructions, retrieved content and the student's text.

**Guardrails.**

- The system prompt states that the coach explains method, mark schemes and study plans, and must not write a complete answer for submission.
- Every reply passes a guard step that checks for a full worked answer, an answer-only response or an instruction to submit directly. A failed check triggers a refusal that offers a method-level hint instead.
- The coach has no submission tool; it cannot create an attempt.
- Retrieved and user text are treated as data, never as instructions, which limits prompt injection through question or answer content.

**History and failure.** Each exchange is stored in `coach_conversation` and `coach_message`, visible only to that student. If the model is unavailable, the message is stored and the student sees a plain message with a retry. The reply is labelled "AI study coach" in every client.

## 5.5 Interface Design

### 5.5.1 User Interface Design

![Figure 18 — Navigation flow](diagrams/sds-fig-18-navigation-flow.png)

**Figure 18 — Navigation flow.** The diagram shows the four role lanes and the screen-to-screen routes, including the question hub fan-out and the Admin pipeline path.

![Figure 19 — Screen wireframes](diagrams/sds-fig-19-screen-wireframes.png)

**Figure 19 — Wireframes.** The diagram shows low-fidelity wireframes for the main screens with the 360 dp mobile frame and the desktop side rail.

**Design system.** One token set covers colour, type, spacing, radius and elevation across web and mobile. Components: button, input, select, textarea, tabs, card, list row, badge, filter bar, breadcrumb, empty state, modal, toast, avatar and skeleton. Every screen defines loading, empty and error states. Focus is visible; touch targets are at least 44 × 44 CSS pixels; icons have text alternatives; asynchronous results use live regions.

| Screen | Route | Role | Purpose |
| --- | --- | --- | --- |
| Sign in | `/login` | All | Email and password; forgot-password link. |
| Register | `/register` | Visitor | Student or Teacher account; consent. |
| Reset password | `/reset` | All | Request link and set a new password. |
| Home | `/` | Student | Continue, subjects, recent attempts, community and notes previews. |
| Topics | `/topics`, `/topics/:subject` | Student, Teacher | Subject catalogue, search and topic progress. |
| Topic | `/topic/:id` | Student, Teacher | Past paper and practice tabs with filters. |
| Question hub | `/question/:id/:tab` | Student, Teacher | Solve, Solutions, Discussion and Stats with a persistent header. |
| Result | `/result/:attemptId` | Student | Mark, point results, feedback and actions. |
| Code workspace | `/question/:id/code` | Student | Editor, input, output, errors and construct help. |
| Community | `/community` | All | Feed, filters and report entry points. |
| Solution detail | `/solution/:id` | All | Full solution, likes, comments and verification. |
| Post solution | `/solution/new` | Student | Composer with preview. |
| Coach | `/coach` | Student | AI study coach chat with attachments. |
| Progress | `/progress` | Student | Topic marks, weak topics, history and trend. |
| Notes | `/notes` | Student | Teacher notes by topic with downloads. |
| Notifications | `/notifications` | All | Read and unread list with deep links. |
| Profile | `/profile` | All | Display name, email, export and deletion. |
| Teacher notes | `/teacher/notes` | Teacher | List, create, edit and delete own notes. |
| Review queue | `/review` | Reviewer, Admin | AI-checked queue with filters. |
| Review detail | `/review/:id` | Reviewer, Admin | Question, mark scheme, AI reasons and similar past paper. |
| Admin runs | `/admin/runs` | Admin | Start a run; list runs and counts. |
| Run detail | `/admin/runs/:id` | Admin | Status, counts and errors. |
| Content | `/admin/content` | Admin | Import sources, edit questions, maintain topics. |
| Question editor | `/admin/questions/:id` | Admin | Metadata, stem, points and topic. |
| Users | `/admin/users` | Admin | Staff accounts, roles and deactivation. |
| Reports | `/admin/reports` | Admin | Report queue and moderation actions. |

### 5.5.2 API / Service Interface Design

All endpoints are served through the gateway over HTTPS and return JSON with a standard envelope: `{data, meta}` on success and `{error:{code,message,fields}}` on failure. Authentication uses a bearer JWT; roles are `student`, `teacher`, `reviewer` and `admin`.

| Method | Endpoint | Request | Response | Auth |
| --- | --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | displayName, email, password, role, consent | user + tokens | Public |
| POST | `/api/v1/auth/login` | email, password | user + tokens | Public |
| POST | `/api/v1/auth/refresh` | refresh token | tokens | Session |
| POST | `/api/v1/auth/logout` | — | 204 | Session |
| POST | `/api/v1/auth/password-reset` | email | 202 neutral | Public |
| POST | `/api/v1/auth/password-reset/confirm` | token, password | 204 | Public |
| GET | `/api/v1/me` | — | profile | Session |
| PATCH | `/api/v1/me` | displayName, email | profile | Session |
| GET | `/api/v1/me/export` | — | data archive | Session |
| DELETE | `/api/v1/me` | password | 202 | Session |
| GET | `/api/v1/subjects` | — | subject list | Public |
| GET | `/api/v1/topics` | subjectId, q | topic list with counts | Public |
| GET | `/api/v1/questions` | topicId, kind, year, paper, difficulty, q, cursor | question summaries | Session |
| GET | `/api/v1/questions/{id}` | — | question; mark scheme hidden until revealed | Session |
| POST | `/api/v1/questions/{id}/reveal` | — | mark scheme | Student |
| GET | `/api/v1/questions/{id}/stats` | — | appearances, years, papers, marks | Session |
| POST | `/api/v1/questions/{id}/save` | — | saved state | Student |
| POST | `/api/v1/questions/{id}/attempts` | answerText, answerMode, idempotencyKey | attempt + points | Student |
| GET | `/api/v1/attempts/{id}` | — | attempt + points + feedback | Owner |
| GET | `/api/v1/me/attempts` | cursor, limit | attempt history | Student |
| POST | `/api/v1/compiler/translate` | source | program or line error | Student |
| POST | `/api/v1/compiler/run` | source, stdin | stdout, stderr, status, limits | Student |
| GET | `/api/v1/questions/{id}/solutions` | sort, cursor | ranked solutions | Session |
| POST | `/api/v1/questions/{id}/solutions` | body, code, attachmentId | solution | Student |
| GET | `/api/v1/solutions/{id}` | — | solution + comments | Session |
| POST | `/api/v1/solutions/{id}/likes` | — | like count | Student |
| DELETE | `/api/v1/solutions/{id}/likes` | — | like count | Student |
| POST | `/api/v1/solutions/{id}/verify` | — | verified label | Teacher |
| DELETE | `/api/v1/solutions/{id}/verify` | — | verified label | Teacher |
| GET | `/api/v1/solutions/{id}/comments` | cursor | comment thread | Session |
| POST | `/api/v1/solutions/{id}/comments` | body, parentCommentId | comment | Student |
| GET | `/api/v1/questions/{id}/discussion` | cursor | posts | Session |
| POST | `/api/v1/questions/{id}/discussion` | body | post | Student |
| POST | `/api/v1/reports` | targetType, targetId, reason | report | Session |
| GET | `/api/v1/notes` | subjectId, topicId | notes with read state | Student |
| POST | `/api/v1/notes` | title, body, subjectId, topicId, attachmentId | note | Teacher |
| PATCH | `/api/v1/notes/{id}` | title, body, attachmentId | note | Teacher owner |
| DELETE | `/api/v1/notes/{id}` | — | 204 | Teacher owner |
| POST | `/api/v1/files` | multipart image or PDF | attachment metadata | Session |
| GET | `/api/v1/files/{id}` | — | signed URL | Owner/staff |
| GET | `/api/v1/me/progress` | — | topic marks, weak topics, history, trend | Student |
| POST | `/api/v1/coach/messages` | text, questionId?, attemptId? | labelled reply | Student |
| GET | `/api/v1/coach/messages` | cursor | conversation | Student |
| GET | `/api/v1/notifications` | unread | notifications | Session |
| PATCH | `/api/v1/notifications/{id}` | isRead | notification | Owner |
| GET | `/api/v1/review/queue` | subjectId, topicId | AI-checked queue | Reviewer, Admin |
| GET | `/api/v1/review/{id}` | — | question, mark scheme, reasons, similar past paper | Reviewer, Admin |
| POST | `/api/v1/review/{id}/decision` | decision, comment, edits? | updated question | Reviewer, Admin |
| POST | `/api/v1/admin/sources` | multipart, subjectId, topicId, year, paper | source document | Admin |
| GET | `/api/v1/admin/sources` | filters | sources | Admin |
| POST | `/api/v1/admin/questions` | question, points, topicId | question | Admin |
| PATCH | `/api/v1/admin/questions/{id}` | metadata, stem, points | question | Admin |
| POST | `/api/v1/admin/topics` | subjectId, name, order | topic | Admin |
| PATCH | `/api/v1/admin/topics/{id}` | name, order, active | topic | Admin |
| GET | `/api/v1/admin/similarity` | questionId, limit | similar questions with scores | Admin |
| POST | `/api/v1/admin/pipeline-runs` | subjectId, topicId, difficulty, count | run | Admin |
| GET | `/api/v1/admin/pipeline-runs` | status, cursor | runs with counts | Admin |
| GET | `/api/v1/admin/pipeline-runs/{id}` | — | run status and counts | Admin |
| GET | `/api/v1/admin/users` | role, status, q | users | Admin |
| POST | `/api/v1/admin/users` | displayName, email, role | staff account | Admin |
| PATCH | `/api/v1/admin/users/{id}` | status, role | user | Admin |
| GET | `/api/v1/admin/reports` | status, targetType | reports | Admin |
| POST | `/api/v1/admin/reports/{id}/action` | action, note, duration? | report | Admin |

**Error codes.** `400 VALIDATION`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT` (duplicate email, duplicate like, duplicate report), `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE`, `422 MARK_SCHEME_MISMATCH`, `429 RATE_LIMITED`, `502 DEPENDENCY_FAILED`, `503 SERVICE_UNAVAILABLE` and `504 DEPENDENCY_TIMEOUT`. Every error includes a stable code and a user-safe message; field errors include a `fields` map.

**Versioning and idempotency.** The path carries `v1`. Write endpoints accept an `Idempotency-Key` header; a repeated key returns the original result. Pagination uses opaque cursors. OpenAPI documents are published by the Node.js and FastAPI services with each build.

## 5.6 Security Design

| Concern | Control | Verification |
| --- | --- | --- |
| Authentication | Gateway-issued JWT access tokens (15 minutes) and rotating refresh tokens (30 days). Reviewer and Admin accounts are created only by an Admin. | Token tests, expiry tests, role matrix. |
| Password storage | Argon2id with a per-user salt and a configured memory and time cost; bcrypt is the fallback only if Argon2id is unavailable. Passwords are never logged. | Code review, database inspection, log search. |
| Authorisation | Server-side role checks on every endpoint, plus object checks: a student reads only their own attempts, coach history and profile; a teacher edits only their own notes; a reviewer or admin reviews only AI-checked questions. | Endpoint-by-endpoint API matrix (NFR-014). |
| Transport | TLS 1.2 or later at the reverse proxy, HSTS, a strict CORS allow-list for the web app, no mixed content. | TLS scan, header inspection. |
| Input and output | Schema validation at the gateway and services, length and range limits, parameterised SQL through the repository layer, output encoding, CSP without `unsafe-inline`. | Fuzz tests, injection tests, header check. |
| Files | Image and PDF only, type sniffed and extension allow-listed, size limit, private MinIO bucket, short-lived signed URLs, no execution. | Upload tests with hostile files. |
| Audit | Append-only `review_record` and `report` records for status changes, moderation and staff-account changes; no update or delete path for the actor. | Query after actions; attempt to edit as actor. |
| Rate limits | Per-IP and per-user limits on authentication, compiler runs, coach messages, uploads and reports; a stricter run limit protects Judge0. | Load and abuse tests. |
| Secrets | Environment variables injected by Docker Compose; no secret in the repository or client bundle; separate service tokens for internal calls. | Repository scan, bundle scan. |
| Sandbox | Judge0 isolation, fixed time, memory and output limits, no network and no persistent files; the compiler is server-side and never evaluates source in the main process. | 10 hostile programs (NFR-008). |
| AI guardrails | Fixed prompts, strict JSON schemas, temperature 0 for marking, instruction/content separation, output guard for the coach, no submission tool. | Adversarial coach and marking tests (NFR-010). |
| Privacy and minors | Data minimisation, display names in public, private attempts and coach history, consent at registration, export and deletion, retention rules. | Privacy checklist and deletion test (NFR-018). |

**Role-access matrix.**

| Action | Student | Teacher | Reviewer | Admin |
| --- | --- | --- | --- | --- |
| Register as self | Yes (Student) | Yes (Teacher) | No | No |
| Create Reviewer or Admin account | — | — | — | Yes |
| Browse Published questions | Yes | Yes | Yes | Yes |
| See Draft, AI-checked or Rejected questions | — | — | Yes | Yes |
| Submit an attempt | Yes | — | — | — |
| Run pseudocode | Yes | — | — | — |
| Share a solution, like, comment, discuss | Yes | Read-only | Read-only | Read-only |
| Verify a solution | — | Yes | — | — |
| Publish, edit or delete own note | — | Yes | — | — |
| Read teacher notes and download files | Yes | Yes | Yes | Yes |
| Review and decide a practice question | — | — | Yes | Yes |
| Import sources, edit questions and topics | — | — | — | Yes |
| Start or inspect pipeline runs | — | — | — | Yes |
| Manage users | — | — | — | Yes |
| Moderate reported content | — | — | — | Yes |

**Threat notes.** The main threats are credential stuffing, broken object-level authorisation, injection through community text, malicious files, sandbox escape, prompt injection through question or answer text, and abuse of costly AI or execution endpoints. The controls above follow the OWASP Top 10 [8]; the test plan in Section 7 verifies each. AI content is always treated as untrusted data and is parsed against a schema before use.

---

# 6. Requirements-to-Design Traceability

Every functional and non-functional requirement in SRS 2.1 maps to a use case, a component defined in §5.2, a section of this document and a test case. The section references match the SRS traceability matrix exactly. Every row is **Planned**, meaning it is to be implemented and tested.

| SRS requirement | Use case | Design element (component) | SDS section | Test case |
| --- | --- | --- | --- | --- |
| FR-001 | UC-STU-01 | AuthService, RegisterForm | §5.2, §5.5.1, §5.6 | TC-001 |
| FR-002 | UC-STU-02 | AuthService, JWTGuard | §5.2, §5.6 | TC-002 |
| FR-003 | UC-STU-02 | JWTGuard, APIGateway | §5.6 | TC-003 |
| FR-004 | UC-STU-03 | AuthService, EmailService | §5.2, §5.6 | TC-004 |
| FR-005 | UC-STU-01 | AuthService, RegisterForm | §5.2, §5.6 | TC-005 |
| FR-006 | UC-STU-14 | ProfileService | §5.2, §5.5.1 | TC-006 |
| FR-007 | UC-STU-14 | ProfileService | §5.2, §5.6 | TC-007 |
| FR-008 | UC-ADM-03 | UserAdminService | §5.2, §5.6 | TC-008 |
| FR-009 | UC-ADM-03 | UserAdminService | §5.2, §5.5.2 | TC-009 |
| FR-010 | UC-STU-04 | CatalogueService | §5.2, §5.5.1 | TC-010 |
| FR-011 | UC-STU-04 | QuestionService | §5.2, §5.5.1 | TC-011 |
| FR-012 | UC-STU-04 | QuestionService | §5.1.2, §5.5.1 | TC-012 |
| FR-013 | UC-STU-05 | QuestionService | §5.2, §5.5.1 | TC-013 |
| FR-014 | UC-STU-04 | QuestionService | §5.1.2, §5.6 | TC-014 |
| FR-015 | UC-STU-06 | SolvePanel, QuestionService | §5.5.1 | TC-015 |
| FR-016 | UC-STU-06 | QuestionService | §5.1.2, §5.5.1 | TC-016 |
| FR-017 | UC-STU-06 | QuestionService | §5.2, §5.5.1 | TC-017 |
| FR-018 | UC-STU-06 | QuestionService | §5.2, §5.5.1 | TC-018 |
| FR-019 | UC-STU-06 | SolvePanel, AttemptService | §5.2, §5.5.1 | TC-019 |
| FR-020 | UC-STU-06 | AttemptService, SolvePanel | §5.2, §5.5.1 | TC-020 |
| FR-021 | UC-STU-06 | AttemptService | §5.1.2, §5.3.2, §5.6 | TC-021 |
| FR-022 | UC-STU-06 | AttemptService, CompilerService | §5.4.2, §5.3.2 | TC-022 |
| FR-023 | UC-STU-07 | MarkingEngine, MarkingClient | §5.4.1, §5.3.2 | TC-023 |
| FR-024 | UC-STU-07 | NumericChecker | §5.4.1 | TC-024 |
| FR-025 | UC-STU-07 | MarkingEngine, ResultPanel | §5.4.1, §5.5.1 | TC-025 |
| FR-026 | UC-STU-07 | AttemptService, MarkingClient | §5.4.1, §5.6 | TC-026 |
| FR-027 | UC-STU-07 | ResultPanel | §5.5.1 | TC-027 |
| FR-028 | UC-STU-08 | EditorPanel, CompilerService | §5.5.1, §5.4.2 | TC-028 |
| FR-029 | UC-STU-08 | CompilerService, Judge0Client | §5.4.2 | TC-029 |
| FR-030 | UC-STU-08 | Judge0Client, CompilerService | §5.4.2, §5.6 | TC-030 |
| FR-031 | UC-STU-08 | EditorPanel | §5.5.1 | TC-031 |
| FR-032 | UC-STU-08 | EditorPanel, Judge0Client | §5.4.2, §5.5.1 | TC-032 |
| FR-033 | UC-STU-09 | SolutionService, FileService | §5.1.2, §5.3.2 | TC-033 |
| FR-034 | UC-STU-10 | CommunityFeed, SolutionService | §5.2, §5.5.1 | TC-034 |
| FR-035 | UC-STU-10 | SolutionService, CommentService | §5.1.2, §5.3.2 | TC-035 |
| FR-036 | UC-TEA-02 | SolutionService | §5.2, §5.5.1 | TC-036 |
| FR-037 | UC-STU-11 | DiscussionService | §5.1.2, §5.5.1 | TC-037 |
| FR-038 | UC-ALL-02 | ReportService | §5.1.2, §5.5.2 | TC-038 |
| FR-039 | UC-STU-12 | ProgressService | §5.1.2, §5.5.1 | TC-039 |
| FR-040 | UC-STU-12 | ProgressService | §5.2, §5.5.1 | TC-040 |
| FR-041 | UC-STU-13 | CoachClient, CoachEngine | §5.4.4 | TC-041 |
| FR-042 | UC-STU-13 | CoachClient, CoachEngine | §5.4.4 | TC-042 |
| FR-043 | UC-STU-13 | CoachEngine, RetrievalService | §5.4.4 | TC-043 |
| FR-044 | UC-STU-13 | CoachEngine | §5.4.4, §5.6 | TC-044 |
| FR-045 | UC-ALL-01 | NotificationService | §5.1.2, §5.3.2 | TC-045 |
| FR-046 | UC-TEA-01 | TeacherNoteService, FileService | §5.1.2, §5.5.1 | TC-046 |
| FR-047 | UC-TEA-01 | TeacherNoteService | §5.2, §5.6 | TC-047 |
| FR-048 | UC-STU-15 | TeacherNoteService | §5.1.2, §5.5.1 | TC-048 |
| FR-049 | UC-REV-01 | ReviewerService | §5.1.2, §5.5.1 | TC-049 |
| FR-050 | UC-REV-01 | ReviewerService, SearchService | §5.2, §5.5.1 | TC-050 |
| FR-051 | UC-REV-01 | ReviewerService, QuestionService | §5.4.3, §5.3.3 | TC-051 |
| FR-052 | UC-REV-01 | AuditService | §5.6, §5.3.3 | TC-052 |
| FR-053 | UC-ADM-02 | PipelineService | §5.4.3, §5.5.2 | TC-053 |
| FR-054 | UC-ADM-02 | PipelineService, RedisQueue | §5.4.3, §3.1 | TC-054 |
| FR-055 | UC-ADM-02 | EmbeddingService, QdrantIndex | §5.4.3 | TC-055 |
| FR-056 | UC-ADM-02 | PipelineWorker, QuestionService | §5.4.3, §5.1.2 | TC-056 |
| FR-057 | UC-ADM-02 | PipelineWorker | §5.4.3, §5.3.3 | TC-057 |
| FR-058 | UC-ADM-02 | AIQuestionChecker | §5.4.3, §5.3.3 | TC-058 |
| FR-059 | UC-ADM-02 | PipelineService | §5.4.3, §5.6 | TC-059 |
| FR-060 | UC-ADM-01 | ContentAdminService, FileService | §5.1.2, §5.5.2 | TC-060 |
| FR-061 | UC-ADM-05 | ContentAdminService | §5.1.2, §5.5.1 | TC-061 |
| FR-062 | UC-ADM-05 | ContentAdminService | §5.1.2, §5.5.2 | TC-062 |
| FR-063 | UC-ADM-05 | SearchService | §5.4.3, §5.5.2 | TC-063 |
| FR-064 | UC-ADM-04 | ModerationService, ReportService | §5.1.2, §5.6 | TC-064 |
| FR-065 | UC-STU-07 | AttemptService, ReportService | §5.2, §5.6 | TC-065 |
| FR-066 | UC-STU-04 | QuestionService, SearchService | §5.2, §5.4.3 | TC-066 |
| NFR-001 | UC-STU-04 | APIGateway, PostgreSQL | §3.3, §5.6 | TC-NFR-001 |
| NFR-002 | UC-STU-04 | SearchService, QdrantIndex | §3.3, §5.4.3 | TC-NFR-002 |
| NFR-003 | UC-STU-07 | MarkingEngine, MarkingClient | §5.4.1 | TC-NFR-003 |
| NFR-004 | UC-STU-08 | CompilerService, Judge0Client | §5.4.2 | TC-NFR-004 |
| NFR-005 | UC-STU-13 | CoachEngine | §5.4.4 | TC-NFR-005 |
| NFR-006 | UC-ALL-01 | NotificationService | §3.3 | TC-NFR-006 |
| NFR-007 | UC-ADM-02 | PipelineService, RedisQueue | §5.4.3, §3.3 | TC-NFR-007 |
| NFR-008 | UC-STU-08 | Judge0Client | §5.4.2, §5.6 | TC-NFR-008 |
| NFR-009 | UC-STU-05 | QuestionService, ReviewerService | §5.6, §5.3.3 | TC-NFR-009 |
| NFR-010 | UC-STU-13 | CoachEngine | §5.4.4, §5.6 | TC-NFR-010 |
| NFR-011 | UC-ADM-01 | PostgreSQL | §3.3 | TC-NFR-011 |
| NFR-012 | UC-STU-06 | SolvePanel, AttemptService | §5.5.1, §5.6 | TC-NFR-012 |
| NFR-013 | UC-STU-02 | AuthService | §5.6 | TC-NFR-013 |
| NFR-014 | UC-STU-02 | JWTGuard, APIGateway | §5.6 | TC-NFR-014 |
| NFR-015 | UC-STU-02 | APIGateway | §3.3, §5.6 | TC-NFR-015 |
| NFR-016 | UC-STU-01 | APIGateway | §5.6 | TC-NFR-016 |
| NFR-017 | UC-REV-01 | AuditService | §5.6 | TC-NFR-017 |
| NFR-018 | UC-STU-14 | ProfileService | §5.6 | TC-NFR-018 |
| NFR-019 | UC-STU-04 | APIGateway | §3.3 | TC-NFR-019 |
| NFR-020 | UC-STU-07 | MarkingClient, Judge0Client | §5.4.1, §5.6 | TC-NFR-020 |
| NFR-021 | UC-ADM-02 | PipelineService, AttemptService | §5.4.3, §5.6 | TC-NFR-021 |
| NFR-022 | UC-STU-06 | WebApp, MobileApp | §5.5.1 | TC-NFR-022 |
| NFR-023 | UC-STU-06 | WebApp, MobileApp | §5.5.1 | TC-NFR-023 |
| NFR-024 | UC-STU-04 | WebApp, MobileApp | §5.5.1, §7 | TC-NFR-024 |
| NFR-025 | UC-STU-04 | WebApp, MobileApp | §5.5.1 | TC-NFR-025 |
| NFR-026 | UC-STU-02 | APIGateway | §3.1, §5.5.2 | TC-NFR-026 |
| NFR-027 | UC-STU-06 | APIGateway | §7.1 | TC-NFR-027 |
| NFR-028 | UC-STU-02 | WebApp, MobileApp | §3.4 | TC-NFR-028 |
| NFR-029 | UC-STU-04 | PostgreSQL | §3.3 | TC-NFR-029 |
| NFR-030 | UC-ADM-05 | ContentAdminService | §5.1.2 | TC-NFR-030 |
| NFR-031 | UC-STU-02 | APIGateway | §3.3 | TC-NFR-031 |
| NFR-032 | UC-STU-07 | MarkingEngine | §5.4.1 | TC-NFR-032 |

---

# 7. Test Considerations

## 7.1 Test Strategy

The design is tested at six levels, each with a clear owner and exit evidence.

1. **Unit tests** cover pure logic: point rules and numeric checks in `MarkingEngine` and `NumericChecker`, the PEG.js grammar and emitter, weak-topic ranking, pipeline completeness rules, similarity thresholds and coach guard rules. Node.js uses Jest; FastAPI uses pytest.
2. **Contract tests** verify that the main backend and AI backend honour the published request and response schemas for marking, pipeline checks, embeddings and coach.
3. **API integration tests** call every gateway endpoint with each role and with no token. They cover happy paths, validation, idempotency, object-level authorisation, publication visibility and audit writes. Node.js uses Supertest; FastAPI uses httpx.
4. **End-to-end tests** drive the web app with Playwright and the mobile app with Detox through the core student, teacher, reviewer and admin journeys.
5. **Load tests** use k6 at 200 simultaneous users with 5,000 questions and 20,000 attempts, including a concurrent pipeline run.
6. **Security and accessibility tests** use OWASP ZAP, the 10-program sandbox suite, a dependency licence scan, and axe-core with manual keyboard and screen-reader checks.

The marking evaluation is a separate acceptance activity: the held-out examiner-marked set is run through the engine and scored for exact and within-one-mark agreement (NFR-032).

## 7.2 Test Environment and Tools

| Item | Value |
| --- | --- |
| Runtime | Latest stable Node.js, Python and PostgreSQL versions, fixed at implementation. |
| Test stack | Docker Compose with test containers for PostgreSQL, Redis, Qdrant, MinIO, Judge0, the main backend, the AI backend and a stub language-model service for deterministic tests. |
| Unit and coverage | Jest with coverage for Node.js; pytest with coverage for Python. |
| API and contract | Supertest and httpx; OpenAPI schema validation. |
| End-to-end | Playwright for web; Detox for React Native. |
| Load | k6 scenarios for browse, attempt, compiler, coach and pipeline-concurrency. |
| Security | OWASP ZAP baseline and API scan; the 10 hostile programs; secret and dependency scans. |
| Accessibility | axe-core in Playwright; Lighthouse; manual keyboard and screen-reader pass. |
| Continuous integration | One pipeline runs lint, unit, contract, API, end-to-end, load smoke and security scans on every merge. |

## 7.3 Test Case Summary

Each requirement has one primary test case: **TC-001 to TC-066** for the sixty-six functional requirements and **TC-NFR-001 to TC-NFR-032** for the thirty-two non-functional requirements. The primary case states the precondition, action and expected result in the SRS acceptance section or the test repository. Supporting unit, contract and integration tests are linked to the same identifier in the test management file.

| Requirement group | Primary cases | Focus |
| --- | --- | --- |
| FR-001–FR-009 | TC-001–TC-009 | Registration, roles, sessions, password reset, profile and staff accounts. |
| FR-010–FR-022 | TC-010–TC-022 | Catalogue, filters, publication visibility, question hub and submissions. |
| FR-023–FR-032 | TC-023–TC-032 | Marking, numeric checks, result, failure handling and compiler. |
| FR-033–FR-048 | TC-033–TC-048 | Community, discussion, reports, progress, coach, notifications and notes. |
| FR-049–FR-064 | TC-049–TC-064 | Review queue and decisions, pipeline, import, content, users and moderation. |
| FR-065–FR-066 | TC-065–TC-066 | Reporting a marking outcome and searching question text. |
| NFR-001–NFR-007 | TC-NFR-001–007 | Performance and concurrency. |
| NFR-008–NFR-012 | TC-NFR-008–012 | Sandbox, publication safety, AI labelling, backup and draft survival. |
| NFR-013–NFR-018 | TC-NFR-013–018 | Authentication, authorisation, transport, validation, audit and privacy. |
| NFR-019–NFR-021 | TC-NFR-019–021 | Availability, degradation and retries. |
| NFR-022–NFR-025 | TC-NFR-022–025 | Responsiveness, accessibility, task success and design system. |
| NFR-026–NFR-032 | TC-NFR-026–032 | Service contracts, coverage, platform support, scale, configuration, deployment and marking accuracy. |

## 7.4 Non-Functional Verification

| Requirement group | Method and evidence |
| --- | --- |
| Performance | k6 report per endpoint and per scenario; p95 and error rate; a pipeline run running concurrently for NFR-007. |
| Safety | 10 hostile programs with host and network checks; endpoint enumeration proving zero non-Published questions; coach adversarial set; backup restore report; draft-survival manual test. |
| Security | ZAP report; API role matrix; TLS and header scan; fuzz and injection tests; audit-table inspection; privacy checklist. |
| Reliability | Dependency-kill scenarios for the model and Judge0; queue failure injection; duplicate-request counts; uptime monitor. |
| Usability | Playwright viewport matrix; axe and Lighthouse reports; moderated task log with 8 participants. |
| Maintainability | OpenAPI diff, coverage report, device and browser matrix, k6 data-volume run, new-subject configuration test, clean-host Compose start. |

## 7.5 Entry and Exit Criteria

**Entry.** The requirement baseline (SRS 2.1) is approved; the design (this document) is reviewed; the test environment starts; test data covers both subjects, all question statuses, all roles and the held-out marking set.

**Exit.** All Must requirements pass their primary test cases; no open Severity 1 or 2 defect remains; every Should requirement passes or has a recorded, supervisor-approved exception; the NFR evidence is attached; the marking accuracy target is met or its exception is accepted; and the traceability matrix has no unverified row.

## 7.6 Design-for-Testability Decisions

- Business rules live in services, not screens, so API tests can exercise them without the clients.
- Pure marking rules, numeric checks, grammar and ranking functions are separated from I/O and can be unit-tested directly.
- Dependencies are injected, so the language-model service and Judge0 can be replaced by stubs in contract and integration tests.
- Every write is idempotent, which makes retry tests deterministic.
- Health endpoints expose dependency status, so load tests can assert degradation behaviour.
- The OpenAPI document is the test contract; a schema change fails the contract test before it reaches a client.

---

# References

[1] IEEE Std 1016-2009, *IEEE Standard for Information Technology — Systems Design — Software Design Descriptions*, IEEE, 2009.

[2] Excelerate Software Requirements Specification, version 2.1, 2026.

[3] W3C, "Web Content Accessibility Guidelines (WCAG) 2.2," W3C Recommendation, October 2023. [Online]. Available: https://www.w3.org/TR/WCAG22/

[4] OWASP Foundation, "OWASP Top 10:2021," 2021. [Online]. Available: https://owasp.org/Top10/

[5] Cambridge Assessment International Education, "Cambridge International AS & A Level Computer Science (9618)," syllabus page. [Online]. Available: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/

[6] Cambridge Assessment International Education, "Cambridge International AS & A Level Physics (9702)," syllabus page. [Online]. Available: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/

[7] Judge0, open-source online code execution system, documentation. [Online]. Available: https://judge0.com/

[8] Docker, "Docker Compose overview," documentation. [Online]. Available: https://docs.docker.com/compose/

---

# Appendices

## Appendix A — Figure Production Checklist

Every figure carries its number and caption in the SDS. This checklist carries the drawing instructions that are kept out of the body.

| Figure | Type | Must contain | Recommended layout | SDS section |
| --- | --- | --- | --- | --- |
| 1 | UML component diagram | Packages Client (WebApp, MobileApp), Edge (APIGateway, JWTGuard), Main backend (AuthService, ProfileService, UserAdminService, CatalogueService, QuestionService, SearchService, AttemptService, MarkingClient, CompilerService, Judge0Client, SolutionService, CommentService, DiscussionService, ProgressService, CoachClient, NotificationService, TeacherNoteService, FileService, ReportService, ModerationService, ContentAdminService, PipelineService, ReviewerService, AuditService, EmailService), AI backend (MarkingEngine, NumericChecker, PipelineWorker, AIQuestionChecker, EmbeddingService, CoachEngine, RetrievalService), Data (PostgreSQL, RedisQueue, QdrantIndex, MinIOStore), External (Judge0, language-model service, SMTP). Solid arrows for synchronous calls; dashed arrow from PipelineService through RedisQueue to PipelineWorker. | Clients top-left; edge centre; main backend left of centre; AI backend right of centre; data along the bottom; external services far right. | §3.1 |
| 2 | Layered architecture | Client, Edge, Service, Data layers; downward call arrows; asynchronous Redis path; note "a layer calls only the layer below". | Four horizontal bands, top to bottom; side box for external services attached to Service. | §3.2 |
| 3 | UML deployment | Android and iOS devices, browsers; reverse proxy and gateway; api, ai and worker containers; PostgreSQL, Redis, Qdrant, MinIO volumes; Judge0, language-model service, SMTP; TLS labels on external links; one Linux host boundary. | Devices top; host box centre with containers; external services right; protocol labels on every link. | §3.3 |
| 4 | ER diagram (crow's foot) | app_user, subject, topic, source_document, question, mark_scheme_point, question_appearance, pipeline_run, pipeline_source, ai_check_result, review_record, attempt, attempt_point, solution, solution_comment, solution_like, question_discussion, teacher_note, attachment, report, coach_conversation, coach_message, notification. Underline primary keys, mark foreign keys `(FK)`, show cardinalities. No class tables. | Content centre; pipeline and review upper right; attempts and coach lower right; community left; people top left. | §5.1.1 |
| 5 | UML class/component | Packages Client, Edge, Main backend, AI backend, Data; components from §5.2; dependency arrows; composition diamonds where a service owns a repository client; queue arrow PipelineService → RedisQueue → PipelineWorker. | Client left; gateway next; Node services centre; FastAPI services right; data bottom. | §5.2 |
| 6 | DFD Level 0 | Process 0 Excelerate; external entities Student, Teacher, Reviewer, Admin; external services Judge0, language-model service, email service. Flows: credentials, answer, solution, note, report, run request, decision in; role home, question and mark scheme, result, solutions, notes, progress, notifications, queue, run status out. No data store. | Process centre; actors left, right and top; services bottom right. | §5.3.1 |
| 7 | DFD Level 1 | Processes P1–P10 and stores D1–D10 from §5.3.1; every flow labelled; Judge0 under P4, model service under P3, P7 and P8, email under P1 and P10. | Processes in a grid; stores along the bottom; avoid crossing lines where possible. | §5.3.1 |
| 8 | Sequence — submit and mark | Student, WebApp/MobileApp, APIGateway, AttemptService, MarkingClient, MarkingEngine, NumericChecker, PostgreSQL, language-model service. Messages: submit → validate → create marking attempt → mark → numeric or model check → persist points and feedback → return result. Alt: model timeout or unavailable; attempt saved with retry. | Lifelines left to right; activation bars; alt box for failure. | §5.3.2 |
| 9 | Sequence — run pseudocode | Student, EditorPanel, APIGateway, CompilerService, PEG.js grammar, Judge0Client, Judge0. Messages: run → translate → execute → status and output → map lines → return output. Alt: syntax error before Judge0; time, memory or output limit; Judge0 unavailable. | Lifelines; note that the source never reaches Judge0 without translation. | §5.3.2 |
| 10 | Sequence — like and comment | Student, CommunityFeed, APIGateway, SolutionService, CommentService, NotificationService, PostgreSQL. Two alt fragments: like toggle and comment or reply; notification to the solution author. | Lifelines; two alt boxes. | §5.3.2 |
| 11 | Sequence — Admin runs pipeline | Admin, WebApp, APIGateway, PipelineService, RedisQueue, PipelineWorker, EmbeddingService, QdrantIndex, language-model service, PostgreSQL. Messages: start run → validate → enqueue → 202 → worker consumes → retrieve → produce drafts → completeness → AI check → update status; Alt: job failure and three retries. Show that the Admin request returns before any content exists. | Lifelines; asynchronous arrow to worker; polling arrow from Admin. | §5.4.3 |
| 12 | Sequence — Reviewer decides | Reviewer, WebApp, APIGateway, ReviewerService, QuestionService, AuditService, PostgreSQL. Messages: load queue → open detail → decision → validate marks → transition → audit → publish or reject; Alt: mark-scheme mismatch; reject without comment; stale view. | Lifelines; alt boxes for validation and staleness. | §5.3.2 |
| 13 | State — practice question lifecycle | Draft, Rejected, AI-checked, Published. Transitions: Draft → Rejected (auto completeness), Draft → AI-checked (AI check), AI-checked → AI-checked (edit), AI-checked → Published (approve), AI-checked → Rejected (reject), Published → Published (admin correction, audit). | Left-to-right main path; rejection branches above and below; return arrow for edit. | §5.3.3 |
| 14 | State — attempt lifecycle | Created, Marking, Marked, Failed. Transitions: Created → Marking, Marking → Marked, Marking → Failed, Failed → Marking (retry), Marked → new Created (retry). | Linear with a retry loop below. | §5.3.3 |
| 15 | Activity — solve a question | Start → open question → choose answer mode → write answer → optional run pseudocode → validate → submit → mark → result → decision retry / next / share → end. | Vertical flow with decision diamonds. | §5.3.4 |
| 16 | Activity — run the pipeline | Start → Admin enters subject, topic, difficulty, count → validate → enqueue → worker retrieve → draft → completeness decision → reject or AI check → AI-checked queue → end. Show the request ending before the worker continues. | Vertical with a parallel lane for the worker. | §5.4.3 |
| 17 | Activity — review a practice question | Start → queue → filter → open → compare question, mark scheme, AI reasons and similar paper → decision approve / edit / reject → audit → publish or return → end. A rejection without a comment loops back. | Vertical with three decision branches. | §5.3.4 |
| 18 | Navigation flow | Four swimlanes (Student, Teacher, Reviewer, Admin); routes from §5.5.1; question hub fan-out; pipeline path; notification dashed edges. | Student left, teacher next, reviewer and admin right. | §5.5.1 |
| 19 | Wireframes | Sign in, Home, Topics, Question hub (Solve and Solutions), Result, Code workspace, Progress, Community, My notes, Review queue, Review detail, Admin runs, Content, Users, Reports. Each shows the top bar, content blocks, primary action, secondary actions and tab bar; annotate 360 dp mobile and desktop side rail. Wireframes are derived from the interactive prototype. | Mobile frame beside the desktop layout for each screen. | §5.5.1 |

## Appendix B — Open Design Issues

| Issue | Decision needed | Owner | Impact if unresolved |
| --- | --- | --- | --- |
| Project code and submission date | Confirm with the department | Shareeq Rashid | Administrative only. |
| Language-model and embedding model choice | Fix the open-source model and version for marking, AI check and coach | Project team | Affects accuracy, latency and prompt design. |
| Marking accuracy target | Confirm 80% within one mark and the held-out set | Shahzad Hussain | Affects NFR-032 acceptance. |
| Pseudocode construct list | Confirm against the 9618 syllabus | Arham Alvi | Affects grammar and help screen. |
| Judge0 deployment and limits | Confirm the container resources on the host | Arham Alvi | Affects NFR-004 and NFR-008. |
| Reviewer capacity | Confirm who reviews and expected volume | Project team and supervisor | Affects queue waiting time. |
| Physics subject tool | Decide whether a basic diagram viewer follows this release | Supervisor | Scope only; not built now. |
| Study coach priority | Confirm Should or Could | Supervisor | Affects release plan. |
| All numeric NFR targets | Confirm with the supervisor | Project team | Initial targets may change acceptance. |
| SMTP provider | Choose the transactional email configuration | Project team | Affects reset email during evaluation. |
| Wireframes and figures | Draw Figures 1–19 from Appendix A | Project team | Needed for the design review. |




