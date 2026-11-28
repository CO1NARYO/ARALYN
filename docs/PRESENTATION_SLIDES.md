# ARALYN – Project Presentation Slides (SIA 1)

## Slide 1: Title Slide
- **Title:** ARALYN – A Web-Based Learning Management System
- **Subtitle:** Project No. 2 | Systems Integration and Architecture 1 (SIA 1)
- **Visual:** ARALYN circular sunrise-over-book logo
- **Presenter Notes:** Introduce the team and the goal of building a fully integrated, cloud-backed LMS for students.

## Slide 2: Problem Statement
- Learning materials, quizzes, and assignment submissions are often scattered across chat apps, email, and static folders.
- Students lack a single portal to track lesson completion, quiz scores, and submission history.
- **Presenter Notes:** Explain why centralizing learning resources and progress tracking solves real student pain points.

## Slide 3: Project Objectives
- Centralize courses, lessons, PDFs, and PowerPoint decks.
- Provide auto-graded Multiple-Choice, True/False, and Identification activities.
- Enable secure assignment file uploads with validation.
- Track real-time student progress backed by PostgreSQL and RLS.

## Slide 4: Proposed Solution – ARALYN LMS
- A responsive web application built with **React + TypeScript** and **Supabase**.
- Designed for desktop, tablet, and mobile devices with 13 integrated pages.

## Slide 5: System Features
- Student Authentication & Profile Management
- Student Dashboard with Live Progress Metrics
- Courses, Modules, Text Lessons & PDF/PPTX Materials
- Server-Graded Quizzes (Multiple Choice, True/False, Identification)
- Private Assignment File Submissions & History
- Academic Results & Progress Tracker

## Slide 6: Technology Stack
- **Frontend:** React, TypeScript, Vite, React Router, Lucide Icons, Responsive CSS
- **Backend & Database:** Supabase Auth, PostgreSQL, Row Level Security (RLS), PL/pgSQL RPC
- **Cloud Storage:** Supabase Storage (`learning-materials`, `assignment-submissions`)
- **Hosting:** Vercel (Frontend) + Supabase Cloud (Backend)

## Slide 7: System Architecture
- **Visual:** 3-Tier Architecture Diagram (React Frontend ↔ Supabase Auth / PostgreSQL + RLS / Storage)
- **Presenter Notes:** Highlight how the frontend never accesses answer keys or other students' private files.

## Slide 8: Database Design & ERD
- **13 Normalized Tables:** `profiles`, `courses`, `enrollments`, `modules`, `lessons`, `learning_materials`, `lesson_progress`, `quizzes`, `quiz_questions`, `quiz_attempts`, `quiz_answers`, `assignments`, `assignment_submissions`.
- **Security:** Column-level `REVOKE SELECT` on `quiz_questions.correct_answer` + `submit_quiz_attempt()` server-side grading.

## Slide 9: Live System Demonstration
- Walkthrough: Register/Login → Dashboard → Course & Lesson Completion → PDF/PPTX Material → Quiz Submission → Assignment Upload → Progress Page.

## Slide 10: Testing & Results
- Verified TypeScript compilation (`tsc --noEmit`) and production Vite build (`vite build`).
- Verified RLS isolation, server-side quiz normalization, and file type/size validation.

## Slide 11: Conclusion
- ARALYN demonstrates end-to-end systems integration across UI, authentication, relational database, and cloud storage, ready for online deployment.
