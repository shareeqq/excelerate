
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

