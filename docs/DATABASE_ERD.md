# ARALYN – Database Design & Entity Relationship Diagram (ERD)

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    profiles ||--o{ enrollments : enrolls
    courses ||--o{ enrollments : has
    courses ||--o{ modules : contains
    modules ||--o{ lessons : contains
    courses ||--o{ learning_materials : provides
    lessons ||--o{ learning_materials : attaches
    profiles ||--o{ lesson_progress : tracks
    lessons ||--o{ lesson_progress : tracked_by
    courses ||--o{ quizzes : contains
    modules ||--o{ quizzes : groups
    quizzes ||--o{ quiz_questions : has
    quizzes ||--o{ quiz_attempts : receives
    profiles ||--o{ quiz_attempts : takes
    quiz_attempts ||--o{ quiz_answers : records
    quiz_questions ||--o{ quiz_answers : answered_in
    courses ||--o{ assignments : assigns
    modules ||--o{ assignments : groups
    assignments ||--o{ assignment_submissions : receives
    profiles ||--o{ assignment_submissions : submits

    profiles {
        uuid id PK
        text student_number UK
        text full_name
        text email UK
        text program
        int year_level
        text role
        text bio
        timestamptz created_at
    }
    courses {
        uuid id PK
        text code UK
        text title
        text description
        text instructor_name
        boolean is_published
    }
    modules {
        uuid id PK
        uuid course_id FK
        text title
        int sort_order
    }
    lessons {
        uuid id PK
        uuid module_id FK
        text title
        text content
        int estimated_minutes
        int sort_order
    }
    learning_materials {
        uuid id PK
        uuid course_id FK
        uuid lesson_id FK
        text title
        text material_type
        text file_name
        text file_path
        bigint file_size_bytes
    }
    lesson_progress {
        uuid id PK
        uuid student_id FK
        uuid lesson_id FK
        boolean is_completed
        timestamptz completed_at
    }
    quizzes {
        uuid id PK
        uuid course_id FK
        uuid module_id FK
        text title
        text activity_type
        int passing_score
        int max_attempts
    }
    quiz_questions {
        uuid id PK
        uuid quiz_id FK
        text question_type
        text question_text
        jsonb options
        text correct_answer
        int points
    }
    quiz_attempts {
        uuid id PK
        uuid quiz_id FK
        uuid student_id FK
        int score
        int max_score
        numeric percentage
        boolean passed
    }
    quiz_answers {
        uuid id PK
        uuid attempt_id FK
        uuid question_id FK
        text student_answer
        boolean is_correct
        int points_earned
    }
    assignments {
        uuid id PK
        uuid course_id FK
        uuid module_id FK
        text title
        timestamptz due_date
        text[] allowed_extensions
        int max_file_size_mb
    }
    assignment_submissions {
        uuid id PK
        uuid assignment_id FK
        uuid student_id FK
        text file_name
        text file_path
        bigint file_size_bytes
        text status
        numeric score
    }
```

## 2. Security & Row Level Security (RLS) Summary

| Table | Student Read (`SELECT`) | Student Write (`INSERT` / `UPDATE`) | Protection Mechanism |
|---|---|---|---|
| `profiles` | Own row only | Update own profile (`role` locked to `'student'`) | `auth.uid() = id` |
| `courses`, `modules`, `lessons`, `learning_materials`, `quizzes`, `assignments` | Published records only | Denied | `is_published = TRUE` |
| `quiz_questions` | Safe columns only (`id`, `quiz_id`, `question_type`, `question_text`, `options`, `points`, `sort_order`) | Denied | Column-level `REVOKE SELECT` on `correct_answer` & `explanation` |
| `quiz_attempts`, `quiz_answers` | Own records only | Direct writes denied; created by `submit_quiz_attempt()` RPC | `SECURITY DEFINER` RPC grades server-side |
| `lesson_progress` | Own rows only | Insert/Update own rows | `auth.uid() = student_id` |
| `assignment_submissions` | Own rows only | Insert own rows (`score IS NULL`) | `auth.uid() = student_id` + Storage path prefix check |
