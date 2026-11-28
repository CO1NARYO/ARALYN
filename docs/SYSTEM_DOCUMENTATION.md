# ARALYN – System Documentation (SIA 1)

## 1. Project Introduction
**ARALYN – A Web-Based Learning Management System** is an academic web application developed for **Systems Integration and Architecture 1 (SIA 1)**. It demonstrates how a modern React + TypeScript frontend integrates with Supabase Authentication, PostgreSQL (with Row Level Security), server-side RPC grading, and cloud object storage.

## 2. Project Objectives
1. Provide students with an organized, responsive, and accessible learning environment.
2. Support PDF documents, downloadable PowerPoint presentations (`.ppt`/`.pptx`), and structured text-based lessons.
3. Enable students to complete Multiple-Choice, True or False, and Identification activities with automatic server-side grading.
4. Allow students to upload and submit assignment files with file-type and file-size validation.
5. Persist student profiles, enrollments, lesson progress, quiz attempts, and assignment submissions in PostgreSQL.
6. Protect all user data and quiz answer keys using Supabase Row Level Security (RLS) and column-level privileges.

## 3. System Architecture
ARALYN follows a three-tier cloud-integrated architecture:

```mermaid
flowchart LR
    User["Student Browser (Desktop / Mobile)"] -->|"HTTPS / React Router"| FE["Frontend Tier: React + TypeScript + Vite"]
    FE -->|"Supabase Auth (JWT)"| Auth["Supabase Authentication"]
    FE -->|"PostgREST + RPC (HTTPS)"| DB["Supabase PostgreSQL + RLS"]
    FE -->|"Signed URLs / Uploads"| Storage["Supabase Storage Buckets"]
    Auth -->|"on_auth_user_created Trigger"| DB
```

- **Presentation Tier:** React 19, TypeScript, Vite, React Router, custom responsive CSS.
- **Authentication Tier:** Supabase Auth manages registration, login, JWT sessions, and protected routes.
- **Data Tier:** Supabase PostgreSQL stores 13 normalized tables with RLS policies and `submit_quiz_attempt()` server-side grading.
- **Storage Tier:** Supabase Storage isolates course materials (`learning-materials`) and student submissions (`assignment-submissions`).

## 4. System Modules
- **Module A – Authentication:** Registration with password validation, login, logout, persistent sessions, protected routes, and profile management.
- **Module B – Student Dashboard:** Live database counts for courses, completed lessons, completed/pending activities, overall progress bar, recent quiz scores, and upcoming assignments.
- **Module C – Learning Management:** Courses, modules, text-based lessons with completion tracking, PDF preview modal, and PowerPoint download.
- **Module D – Learning Activities:** Multiple-Choice, True/False, and Identification (whitespace & case normalized) graded securely in PostgreSQL via `submit_quiz_attempt`.
- **Module E – Assignment Submission:** Configurable allowed extensions and max file sizes, private per-student storage paths, and submission history.
- **Module F – Results & Progress:** Real-time calculation of overall completion, average quiz score, completed lessons, and submission records.

## 5. Known Limitations & Future Enhancements
- Course authoring UI for instructors is deferred; initial courses and materials are managed via Supabase Dashboard & SQL migrations.
- `profiles.role` and `is_published` flags are already structured so an Instructor/Admin portal can be added later without redesigning the schema.
- PowerPoint files are provided as downloads rather than browser-rendered slides.
