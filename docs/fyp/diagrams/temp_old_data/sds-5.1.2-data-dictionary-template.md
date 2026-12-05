## 5.1.2 Data Dictionary


### Entity overview

| Entity name | Alias | Where used / how used | Content description |
| --- | --- | --- | --- |
| app_user | User account | Auth, profile, role checks, ownership checks | One registered Student, Teacher, Reviewer or Admin. |
| subject | Subject | Catalogue, topic filters | A CAIE syllabus area: 9618 or 9702. |
| topic | Topic | Catalogue, question filters, notes, pipeline | A syllabus topic within one subject. |
| source_document | Source paper | Admin import, pipeline retrieval | An imported past paper or mark-scheme file with its tags. |
| question | Question | Catalogue, question hub, attempts, pipeline, review | A past paper or practice question with marks and status. |
| mark_scheme_point | Mark-scheme point | Marking, result, review | One credit-worthy statement carrying marks. |
| question_appearance | Past appearance | Question statistics | One year, paper, session and variant appearance of a past paper question. |
| pipeline_run | Pipeline run | Admin starts; worker executes | One background run that produces practice questions. |
| pipeline_source | Source used | Pipeline review | A past paper question used to produce one practice question. |
| ai_check_result | AI check | Pipeline sends; Reviewer reads | Automated quality result and reasons for one draft. |
| review_record | Review / audit record | Reviewer and Admin decisions; audit | One question status change with actor, decision and comment. |
| attempt | Attempt | Solve, result, progress | One student's submission and its mark. |
| attempt_point | Attempt point | Marking, result | Whether one mark-scheme point was awarded in an attempt. |
| solution | Solution | Community | A student-authored worked solution. |
| solution_comment | Comment | Community | A comment or reply on a solution. |
| solution_like | Like | Community | One user's like of one solution. |
| question_discussion | Discussion post | Community | One question-level discussion message. |
| teacher_note | Teacher note | Notes | A note published by a teacher for a subject and topic. |
| attachment | Attachment | Notes, community | Metadata for a private image or PDF stored in MinIO. |
| report | Report | Moderation | A user report about one piece of content. |
| coach_conversation | Coach conversation | Study coach | One student's conversation with the AI study coach. |
| coach_message | Coach message | Study coach | One message and its attached question or attempt. |
| notification | Notification | All roles | One user-facing alert with a target screen. |

### Column dictionary

| Entity | Column | Description | Type | Length | Nullable | Default | Key |
| --- | --- | --- | --- | --- | --- | --- | --- |
| app_user | user_id | Opaque identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| app_user | email | Login identifier; never published | CITEXT | — | NO | — | UQ |
| app_user | password_hash | Argon2id or bcrypt hash; never logged | TEXT | — | NO | — | — |
| app_user | display_name | Public name in community and notes | VARCHAR | 60 | NO | — | — |
| app_user | role | student, teacher, reviewer or admin | ENUM | — | NO | — | — |
| app_user | status | active or deactivated | ENUM | — | NO | active | — |
| app_user | consent_at | Privacy-notice acceptance time | TIMESTAMPTZ | — | YES | NULL | — |
| app_user | created_at, updated_at | UTC timestamps | TIMESTAMPTZ | — | NO | now() | — |
| subject | subject_id | Subject identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| subject | code | 9618 or 9702 | VARCHAR | 8 | NO | — | UQ |
| subject | name, description | Catalogue display | VARCHAR | — | NO | — | — |
| subject | active | Retired subjects remain for history | BOOLEAN | — | NO | true | — |
| topic | topic_id | Topic identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| topic | subject_id | Owning subject | UUID | 36 | NO | — | FK |
| topic | name, description | Topic display | VARCHAR | — | NO | — | — |
| topic | order_index | Display order within the subject | SMALLINT | — | NO | — | — |
| topic | active | Retired topics remain for history | BOOLEAN | — | NO | true | — |
| source_document | source_id | Source document identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| source_document | subject_id, topic_id | Import tags | UUID | 36 | NO | — | FK |
| source_document | year, paper | Source paper year and number | SMALLINT | — | YES | — | — |
| source_document | file_kind | paper or mark_scheme | ENUM | — | NO | — | — |
| source_document | object_key, checksum | MinIO key and SHA-256 | TEXT | — | NO | — | — |
| source_document | imported_by, imported_at | Admin and import time | UUID / TIMESTAMPTZ | — | NO | — | FK |
| question | question_id | Question identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| question | subject_id, topic_id | Exactly one topic (BR-10) | UUID | 36 | NO | — | FK |
| question | kind | past_paper or practice | ENUM | — | NO | — | — |
| question | status | draft, ai_checked, published or rejected (BR-03) | ENUM | — | NO | draft | — |
| question | source_line | Required for past paper: "9702 Paper 4, 2023" | VARCHAR | 120 | YES | — | — |
| question | year, paper | Past paper only | SMALLINT | — | YES | — | — |
| question | difficulty | easy, medium or hard | ENUM | — | NO | — | — |
| question | marks | Must equal the mark-scheme total (BR-04) | SMALLINT | — | NO | — | — |
| question | stem | Question text | TEXT | — | NO | — | — |
| question | pipeline_run_id | Set for practice questions | UUID | 36 | YES | NULL | FK |
| question | created_at, updated_at, published_at | UTC timestamps | TIMESTAMPTZ | — | NO | now() | — |
| mark_scheme_point | point_id | Mark-scheme point identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| mark_scheme_point | question_id | Owning question | UUID | 36 | NO | — | FK |
| mark_scheme_point | position | Unique within the question | SMALLINT | — | NO | — | — |
| mark_scheme_point | text | One credit-worthy statement | TEXT | — | NO | — | — |
| mark_scheme_point | marks | Marks for this point | SMALLINT | — | NO | 1 | — |
| question_appearance | appearance_id | Appearance identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| question_appearance | question_id | Owning question | UUID | 36 | NO | — | FK |
| question_appearance | year, paper, session, variant | Past paper appearance | SMALLINT / VARCHAR | — | NO | — | — |
| pipeline_run | run_id | Run identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| pipeline_run | admin_id | Admin who started the run | UUID | 36 | NO | — | FK |
| pipeline_run | subject_id, topic_id | Run scope | UUID | 36 | NO | — | FK |
| pipeline_run | difficulty | Requested difficulty | ENUM | — | NO | — | — |
| pipeline_run | requested_count | Questions requested | SMALLINT | — | NO | — | — |
| pipeline_run | status | queued, running, completed or failed | ENUM | — | NO | queued | — |
| pipeline_run | produced_count, rejected_count, checked_count | Run counts | SMALLINT | — | NO | 0 | — |
| pipeline_run | error | Failure reason | TEXT | — | YES | NULL | — |
| pipeline_run | started_at, finished_at | UTC timestamps | TIMESTAMPTZ | — | YES | NULL | — |
| pipeline_source | question_id | Produced question | UUID | 36 | NO | — | FK |
| pipeline_source | source_question_id | Past paper used | UUID | 36 | NO | — | FK |
| pipeline_source | similarity | Retrieval score | NUMERIC | 4,3 | NO | — | — |
| ai_check_result | check_id | Check identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| ai_check_result | question_id | Checked draft | UUID | 36 | NO | — | FK |
| ai_check_result | result | pass or flagged | ENUM | — | NO | — | — |
| ai_check_result | reasons | Topic, difficulty, consistency and similarity findings | JSONB | — | NO | — | — |
| ai_check_result | model_version | Reproducibility | VARCHAR | 60 | NO | — | — |
| ai_check_result | created_at | UTC timestamp | TIMESTAMPTZ | — | NO | now() | — |
| review_record | record_id | Review record identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| review_record | question_id | Question changed | UUID | 36 | NO | — | FK |
| review_record | actor_id | Reviewer, Admin or pipeline system account | UUID | 36 | NO | — | FK |
| review_record | decision | approve, edit, reject or auto_reject | ENUM | — | NO | — | — |
| review_record | previous_status, new_status | Status before and after | ENUM | — | NO | — | — |
| review_record | comment | Required for reject | TEXT | — | YES | NULL | — |
| review_record | created_at | Append-only UTC timestamp | TIMESTAMPTZ | — | NO | now() | — |
| attempt | attempt_id | Attempt identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| attempt | user_id | Owner; private (BR-06) | UUID | 36 | NO | — | FK |
| attempt | question_id | Question attempted | UUID | 36 | NO | — | FK |
| attempt | answer_text | Typed text, numeric value or pseudocode | TEXT | — | NO | — | — |
| attempt | answer_mode | text, numeric or pseudocode | ENUM | — | NO | — | — |
| attempt | awarded, total | awarded ≤ total ≤ question marks | SMALLINT | — | NO | — | — |
| attempt | feedback | Per-point flags and short comments | JSONB | — | NO | — | — |
| attempt | status | marking, marked or failed | ENUM | — | NO | — | — |
| attempt | idempotency_key | Prevents duplicate submission | VARCHAR | 80 | NO | — | UQ |
| attempt | created_at | UTC timestamp | TIMESTAMPTZ | — | NO | now() | — |
| attempt_point | attempt_id, point_id | Composite key | UUID | 36 | NO | — | PK, FK |
| attempt_point | awarded | Whether the point was awarded | BOOLEAN | — | NO | false | — |
| attempt_point | feedback | Short plain-language comment | TEXT | — | YES | NULL | — |
| solution | solution_id | Solution identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| solution | question_id, author_id | Question and author | UUID | 36 | NO | — | FK |
| solution | body | Solution text | TEXT | — | NO | — | — |
| solution | code | Optional pseudocode | TEXT | — | YES | NULL | — |
| solution | verified_by, verified_at | Teacher verification | UUID / TIMESTAMPTZ | — | YES | NULL | FK |
| solution | like_count, comment_count | Denormalised counters | INTEGER | — | NO | 0 | — |
| solution | hidden | Set by moderation | BOOLEAN | — | NO | false | — |
| solution | created_at | UTC timestamp | TIMESTAMPTZ | — | NO | now() | — |
| solution_comment | comment_id | Comment identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| solution_comment | solution_id, author_id | Solution and author | UUID | 36 | NO | — | FK |
| solution_comment | parent_comment_id | Reply thread | UUID | 36 | YES | NULL | FK |
| solution_comment | body | Comment text | TEXT | — | NO | — | — |
| solution_like | solution_id, user_id | Composite key; one like per user (BR-05) | UUID | 36 | NO | — | PK |
| question_discussion | post_id | Discussion post identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| question_discussion | question_id, author_id | Question and author | UUID | 36 | NO | — | FK |
| question_discussion | body | Post text | TEXT | — | NO | — | — |
| teacher_note | note_id | Note identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| teacher_note | author_id, subject_id, topic_id | Author and topic | UUID | 36 | NO | — | FK |
| teacher_note | title, body | Note content | VARCHAR / TEXT | — | NO | — | — |
| teacher_note | attachment_id | Optional attachment | UUID | 36 | YES | NULL | FK |
| teacher_note | published_at, updated_at, deleted_at | Lifecycle; soft delete | TIMESTAMPTZ | — | YES | NULL | — |
| attachment | attachment_id | Attachment identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| attachment | owner_id | Uploader | UUID | 36 | NO | — | FK |
| attachment | target_type, target_id | solution or teacher_note | ENUM / UUID | — | NO | — | — |
| attachment | original_name, mime_type, size_bytes, object_key | File metadata and MinIO key | VARCHAR / INTEGER | — | NO | — | — |
| report | report_id | Report identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| report | reporter_id | Reporter | UUID | 36 | NO | — | FK |
| report | target_type, target_id | Solution, comment, discussion or note | ENUM / UUID | — | NO | — | — |
| report | reason | Report reason | TEXT | — | NO | — | — |
| report | status | open, actioned or dismissed | ENUM | — | NO | open | — |
| report | action, moderator_id, note | Decision details | ENUM / UUID / TEXT | — | YES | NULL | — |
| coach_conversation | conversation_id | Conversation identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| coach_conversation | user_id | One conversation per student | UUID | 36 | NO | — | FK |
| coach_conversation | started_at, last_message_at | UTC timestamps | TIMESTAMPTZ | — | NO | now() | — |
| coach_message | message_id | Message identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| coach_message | conversation_id | Owning conversation | UUID | 36 | NO | — | FK |
| coach_message | role | user or coach | ENUM | — | NO | — | — |
| coach_message | body | Message text | TEXT | — | NO | — | — |
| coach_message | question_id, attempt_id | Attached context | UUID | 36 | YES | NULL | FK |
| coach_message | created_at | UTC timestamp | TIMESTAMPTZ | — | NO | now() | — |
| notification | notification_id | Notification identifier | UUID | 36 | NO | gen_random_uuid() | PK |
| notification | user_id | Recipient | UUID | 36 | NO | — | FK |
| notification | type | Result, comment, note, review, report or account | VARCHAR | 40 | NO | — | — |
| notification | message | Notification text | VARCHAR | 240 | NO | — | — |
| notification | target_route | Client route or deep link | VARCHAR | 200 | NO | — | — |
| notification | read_at | Unread when null | TIMESTAMPTZ | — | YES | NULL | — |
| notification | created_at | UTC timestamp | TIMESTAMPTZ | — | NO | now() | — |

### Vector index

Qdrant holds one collection, `questions`. Each point stores the question embedding as the vector and the payload `question_id`, `subject_id`, `topic_id`, `difficulty`, `kind` and `status`. PostgreSQL is the source of truth: embeddings are recomputed when a question is published or edited, and the collection can be rebuilt from PostgreSQL. Student searches filter on `status = published`; Reviewer and Admin similarity searches may include other statuses.

### Retention and integrity

Attempts, solutions and notes live for the life of the account. Audit records are kept for at least 12 months. Deleted accounts anonymise their public posts and remove personal data. Attachments are deleted from MinIO when their target is deleted or within 30 days of an account deletion. A nightly dump retains seven days (NFR-011). Foreign keys use `ON DELETE RESTRICT` for content referenced by attempts, and `ON DELETE CASCADE` for comments, likes, attempt points and coach messages.
