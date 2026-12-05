# Figure 1 — Component architecture (updated component table)

Use this table in place of the old per-service table. The rows match the grouped components in the revised Figure 1.

| Component | Responsibility | Interfaces |
| --- | --- | --- |
| WebApp | React and TypeScript web client for all four roles. | HTTPS/JSON to the API gateway. |
| MobileApp | React Native client for Android and iOS. | HTTPS/JSON to the API gateway. |
| API gateway | Terminate TLS, verify the JWT, check the role, apply rate limits and route the request. | JWT guard; forwards to the main or AI backend. |
| Accounts & Profiles | Combines AuthService, ProfileService and UserAdminService. Registration, sign-in/out, refresh and password reset; profile read/edit, export and deletion; staff account creation, listing and deactivation. | /auth/*, /me, /admin/users; app_user; EmailService. |
| Catalogue & Questions | Combines CatalogueService, QuestionService and SearchService. Subjects and topics; question list, detail, mark-scheme reveal, stats and save-for-later; text and similarity search. | /subjects, /topics, /questions; PostgreSQL; Qdrant. |
| Attempts & Progress | Combines AttemptService, MarkingClient and ProgressService. Validate, create and store attempts; call marking; retry; topic marks, weak topics and attempt history. | /attempts, /me/progress; AI marking; PostgreSQL. |
| Community & Discussion | Combines SolutionService, CommentService and DiscussionService. List, post and verify solutions; likes; comments and replies; question-level discussion. | /solutions/*, /questions/{id}/discussion; PostgreSQL; NotificationService. |
| Notes & Notifications | Combines TeacherNoteService, FileService and NotificationService. Publish, edit, delete and list notes; private attachments with signed URLs; notifications and read state. | /notes, /notifications, /files; MinIO; PostgreSQL. |
| Reviews & Moderation | Combines ReviewerService, AuditService, ReportService and ModerationService. Queue, detail and decisions; append-only audit; content reports; hide, remove, warn and suspend. | /review/*, /reports, /admin/reports/*; PostgreSQL; AuditService. |
| Content & Pipeline | Combines ContentAdminService and PipelineService. Import and tag sources; maintain question and topic metadata; enqueue runs and expose run status and counts. | /admin/sources, /admin/questions, /admin/topics, /admin/pipeline-runs; PostgreSQL; Redis. |
| Coach & RAG client | Build the coach context, call the AI coach, enforce the UI contract and expose conversation history. | /coach; AI backend; ProgressService. |
| Email | Send password-reset and account email. | SMTP server. |
| Marking & AI Check | Combines MarkingEngine, NumericChecker and AIQuestionChecker. Hybrid point-by-point marking with rules, keywords and model judgment; value, unit and significant-figure checks; pipeline quality checks. | FastAPI /mark and /pipeline/check; language-model service; Qdrant. |
| Pipeline Worker | Combines PipelineWorker and EmbeddingService. Consume a queued run, retrieve similar past papers, produce drafts and mark schemes, apply completeness rules, run the AI check and update embeddings. | RedisQueue; Qdrant; language-model service; PostgreSQL. |
| Coach & Retrieval | Combines CoachEngine and RetrievalService. RAG coach with guardrails, conversation history and passage retrieval over questions, mark schemes and notes. | FastAPI /coach; Qdrant; EmbeddingService; student progress. |
| PostgreSQL | Source of truth for all entities in §5.1. | SQL over the private network. |
| Redis | Job queue and short-lived caches. | Redis protocol. |
| Qdrant | Collection questions with embeddings and filter payload. | Qdrant API. |
| MinIO | Private object storage for attachments. | S3-compatible API. |
| Judge0 | Execute translated pseudocode in an isolated sandbox. | HTTPS from CompilerService. |
| LLM service | Marking judgments, the pipeline AI check and the study coach. | HTTPS from the AI backend. |
| SMTP server | Deliver password-reset and account email. | SMTP from Email. |
