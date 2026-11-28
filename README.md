<div align="center">
  <img src="public/aralyn-logo.png" alt="ARALYN Logo" width="120" />
  <h1>ARALYN</h1>
  <p>A Web-Based Learning Management System for Systems Integration and Architecture 1.</p>
  <p>
    <img src="https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React + TypeScript" />
    <img src="https://img.shields.io/badge/Build-Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Backend-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Hosting-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
</div>

**Project No. 2 – Group Topic** | **Systems Integration and Architecture 1 (SIA 1)**  
**Live Deployment:** [https://aralyn-lms.vercel.app](https://aralyn-lms.vercel.app)

---

## Overview

**ARALYN** is a full-stack, responsive Web-Based Learning Management System (LMS) designed for students under **Systems Integration and Architecture 1 (SIA 1)**. It centralizes course modules, text-based lessons, downloadable and previewable learning materials, automatically graded quizzes, assignment file submissions, and real-time academic progress tracking into a single integrated web platform.

Rather than functioning as a static UI prototype, ARALYN integrates a React + TypeScript frontend with Supabase Authentication, PostgreSQL (protected by Row Level Security), server-side PL/pgSQL grading functions, and private cloud object storage.

---

## Features

- **Student Authentication & Profile Management:** Registration with password validation, secure login/logout, persistent sessions, protected student routes, and editable profile details.
- **Student Dashboard:** Live database-driven metrics for available courses, completed lessons, completed/pending activities, overall learning progress, recent quiz results, and upcoming assignments.
- **Learning Management:** Browse published courses, explore modules, read structured text-based lessons with completion tracking, preview PDF documents inline, and download PowerPoint presentations (`.ppt` / `.pptx`).
- **Learning Activities & Auto-Graded Quizzes:** Supports **Multiple-Choice**, **True or False**, and **Identification** (with automatic whitespace and case normalization), duplicate-attempt prevention, and instant post-submission feedback.
- **Assignment Submission:** View assignment instructions and due dates, upload files with configurable extension and file-size validation, and track submission history with timestamps and private downloads.
- **Results & Progress Tracking:** Real-time calculation of overall course completion, average quiz score, completed lessons, and assignment submission records.
- **Responsive Design:** Clean, student-friendly interface optimized for desktop, tablet, and mobile devices.

---

## How It Works

1. **Account Creation & Auto-Enrollment:** A student registers on `/register`. Supabase Auth creates the user account, and a PostgreSQL trigger (`handle_new_user`) automatically creates their `profiles` record (with `role = 'student'`) and enrolls them in published starter courses.
2. **Authenticated Session & Protected Access:** Upon signing in, Supabase issues a JWT session. Protected routes verify authentication before rendering any student pages.
3. **Studying Lessons & Materials:** Students open courses and modules, read text-based lessons, and toggle lesson completion (saved in `lesson_progress`). Attached PDFs and PowerPoint decks are served securely via signed URLs from the `learning-materials` Supabase Storage bucket.
4. **Completing Auto-Graded Activities:** When a student opens a quiz, only non-answer question fields are fetched. Upon submission, the frontend invokes the `submit_quiz_attempt` PostgreSQL `SECURITY DEFINER` RPC, which evaluates answers server-side, normalizes Identification responses, stores records in `quiz_attempts` and `quiz_answers`, and returns detailed feedback.
5. **Submitting Assignments:** On an assignment page, the frontend validates file extensions and size limits before uploading the file to the private `assignment-submissions` bucket under `<student_id>/<assignment_id>/` and recording metadata in `assignment_submissions`.
6. **Monitoring Progress:** The Dashboard and Results & Progress pages aggregate actual records from `lesson_progress`, `quiz_attempts`, and `assignment_submissions` in PostgreSQL to display accurate academic progress.

---

## Technology Used

- **Frontend:** React 19, TypeScript, Vite, React Router DOM, Lucide Icons, Custom Responsive CSS
- **Backend & Authentication:** Supabase Auth (JWT sessions & PostgreSQL auth triggers)
- **Database:** Supabase PostgreSQL (13 normalized tables, foreign keys, indexes, Row Level Security, and `SECURITY DEFINER` RPCs)
- **Cloud Storage:** Supabase Storage (`learning-materials` and `assignment-submissions` private buckets)
- **Hosting & Deployment:** Vercel (Frontend) + Supabase Cloud (Backend Services)

---

## Getting Started

### Using the ARALYN LMS Web Application

1. Open **[https://aralyn-lms.vercel.app](https://aralyn-lms.vercel.app)**.
2. Click **Register here** to create a student account with your full name, student number, academic program, year level, email, and password (at least 8 characters with a letter and number).
3. Sign in to reach your **Student Dashboard**.
4. Navigate through the sidebar:
   - **Courses:** Open a course (e.g., *SIA 101*) to view modules, read lessons, and mark lessons as completed.
   - **Learning Materials:** Preview PDF handouts directly in the browser or download `.ppt`/`.pptx` slide decks.
   - **Activities & Quizzes:** Complete Multiple-Choice, True/False, and Identification quizzes and review your instant graded feedback.
   - **Assignments:** Upload allowed file types (e.g., `.pdf`, `.docx`, `.pptx`, `.zip`) within the configured size limit and view your submission history.
   - **Results & Progress:** Monitor your overall completion percentage, quiz scores, and submission records.
   - **Student Profile:** Update your student number, program, year level, or bio.

### How the Backend Works (Local & Cloud Setup)

1. **Clone & Install Dependencies:**
   ```bash
   npm install
   ```
2. **Environment Configuration:**
   Copy `.env.example` to `.env` and provide your Supabase project URL and public publishable/anon key:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   ```
3. **Database Schema, RLS & Storage Setup:**
   Execute the SQL scripts in `supabase/migrations/` and `supabase/seed.sql` inside the Supabase **SQL Editor** in order:
   - `supabase/migrations/001_initial_schema.sql` — Creates all 13 tables, constraints, indexes, and the `handle_new_user` trigger.
   - `supabase/migrations/002_rls_and_functions.sql` — Enables Row Level Security (RLS) across all tables, revokes direct `SELECT` on `quiz_questions.correct_answer`, and creates `submit_quiz_attempt()`.
   - `supabase/migrations/003_storage_buckets.sql` — Creates `learning-materials` and `assignment-submissions` buckets with path-scoped storage policies.
   - `supabase/seed.sql` — Inserts sample SIA 1 courses, modules, lessons, materials metadata, quizzes, and assignments.
4. **Run Locally or Build:**
   ```bash
   npm run dev
   npm run build
   ```

---

## Privacy and Limitations

- **Row Level Security (RLS):** Every table in the `public` schema enforces RLS so students can only view and manage their own profiles, progress, quiz attempts, and assignment submissions.
- **Protected Answer Keys:** `correct_answer` and `explanation` columns in `quiz_questions` are revoked from client `SELECT` queries; grading occurs strictly inside PostgreSQL.
- **Private File Isolation:** Uploaded assignment files are stored in a private bucket scoped by the student's `auth.uid()` folder prefix; students cannot view or download another student's submissions.
- **Credential Safety:** Only the public `VITE_SUPABASE_ANON_KEY` (publishable key) is used in frontend code; `service_role` keys are never exposed.
- **Current Limitations:**
  - Course, quiz, and assignment authoring is currently managed through the Supabase Dashboard and SQL migrations rather than a dedicated instructor UI (though the database schema already includes `role` and `is_published` fields for future expansion).
  - PowerPoint files (`.ppt`/`.pptx`) are provided for download rather than rendered directly in the browser.
  - Sample PDF/PPTX metadata entries in `seed.sql` require matching files to be uploaded to the `learning-materials` bucket in Supabase Storage.

---

## Contributor

**Cedric Navarrosa**  
Project Date: November 2026
