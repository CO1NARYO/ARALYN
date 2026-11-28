-- ============================================================================
-- ARALYN LMS - Demo Academic Seed Data (SIA 1 & Related Courses)
-- Run this in Supabase SQL Editor after applying migrations 001, 002, and 003.
-- Clearly labeled demo/sample course content for initial academic deployment.
-- ============================================================================

-- Courses
INSERT INTO public.courses (id, code, title, description, instructor_name, is_published)
VALUES
  (
    '11111111-1111-1111-1111-111111111101',
    'SIA 101',
    'Systems Integration and Architecture 1',
    'Core principles of enterprise system integration, API design, middleware, database connectivity, and cloud-backed web architectures.',
    'Prof. Elena Santos',
    TRUE
  ),
  (
    '11111111-1111-1111-1111-111111111102',
    'WEB 201',
    'Modern Web Application Development',
    'Building responsive, component-driven web applications using React, TypeScript, state management, and RESTful backend integration.',
    'Prof. Marco Reyes',
    TRUE
  ),
  (
    '11111111-1111-1111-1111-111111111103',
    'DBMS 102',
    'Database Management & Security',
    'Relational database modeling, SQL normalization, indexing, stored procedures, and Row Level Security (RLS) in PostgreSQL.',
    'Prof. Clarisse Lim',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- Modules
INSERT INTO public.modules (id, course_id, title, description, sort_order, is_published)
VALUES
  (
    '22222222-2222-2222-2222-222222222101',
    '11111111-1111-1111-1111-111111111101',
    'Module 1: Foundations of Systems Integration',
    'Understanding integration patterns, point-to-point vs. hub-and-spoke, and service-oriented architectures.',
    1,
    TRUE
  ),
  (
    '22222222-2222-2222-2222-222222222102',
    '11111111-1111-1111-1111-111111111101',
    'Module 2: APIs, Auth, and Cloud Storage Integration',
    'Connecting frontend clients to PostgreSQL, authentication providers, and cloud object storage securely.',
    2,
    TRUE
  ),
  (
    '22222222-2222-2222-2222-222222222201',
    '11111111-1111-1111-1111-111111111102',
    'Module 1: React + TypeScript Architecture',
    'Component composition, strict typing, routing, and clean separation between UI and service layers.',
    1,
    TRUE
  ),
  (
    '22222222-2222-2222-2222-222222222301',
    '11111111-1111-1111-1111-111111111103',
    'Module 1: Relational Modeling & Row Level Security',
    'Entity-Relationship modeling, foreign keys, and enforcing least-privilege access in Postgres.',
    1,
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- Lessons
INSERT INTO public.lessons (id, module_id, title, summary, content, estimated_minutes, sort_order, is_published)
VALUES
  (
    '33333333-3333-3333-3333-333333333101',
    '22222222-2222-2222-2222-222222222101',
    'Lesson 1.1: What is Systems Integration?',
    'An overview of how independent software subsystems communicate to form a unified information system.',
    E'# What is Systems Integration?\n\nSystems integration is the process of connecting distinct computing systems, databases, and software applications—physically or functionally—so they act as a coordinated whole.\n\n## Why Integration Matters\n- **Eliminates Data Silos:** Student records, grades, and uploaded files stay synchronized.\n- **Improves Reliability:** Centralized authentication and validation prevent inconsistent states.\n- **Enables Scalability:** Modular services (Frontend, Auth, Database, Storage) can evolve independently.\n\n## Common Integration Styles\n1. **Shared Database:** Multiple modules read/write a normalized PostgreSQL schema.\n2. **REST / RPC APIs:** Frontend apps invoke structured endpoints and database functions.\n3. **Event-Driven Triggers:** Database triggers automatically provision user profiles when auth accounts are created.',
    20,
    1,
    TRUE
  ),
  (
    '33333333-3333-3333-3333-333333333102',
    '22222222-2222-2222-2222-222222222101',
    'Lesson 1.2: Three-Tier & BaaS Architecture',
    'Comparing traditional custom backends with Backend-as-a-Service platforms like Supabase.',
    E'# Three-Tier & BaaS Architecture\n\nModern web applications typically separate concerns into three layers:\n\n1. **Presentation Tier (React + TypeScript):** Renders UI, validates user input, and manages client-side routing.\n2. **Application & Auth Tier (Supabase Auth & RPCs):** Verifies JWT tokens, enforces business rules, and grades quizzes server-side.\n3. **Data & Storage Tier (PostgreSQL + Object Storage):** Persists relational records with Row Level Security (RLS) and stores binary files like PDFs and PowerPoint decks.\n\n## Key Takeaway\nNever trust the client with sensitive operations such as grading or authorization checks—always enforce them in the database or server layer.',
    25,
    2,
    TRUE
  ),
  (
    '33333333-3333-3333-3333-333333333103',
    '22222222-2222-2222-2222-222222222102',
    'Lesson 2.1: Securing Cloud Storage & File Uploads',
    'Best practices for validating file types, enforcing size limits, and scoping bucket access.',
    E'# Securing Cloud Storage & File Uploads\n\nWhen students submit assignments or download course slides, file storage must be tightly paired with database metadata.\n\n## Validation Checklist\n- **Extension & MIME Check:** Only allow expected formats (e.g., `.pdf`, `.docx`, `.pptx`, `.zip`).\n- **File Size Limits:** Enforce both client-side feedback and bucket-level `file_size_limit`.\n- **Path Isolation:** Store student submissions under `<student_uuid>/<assignment_uuid>/<filename>` and enforce RLS policies so students can only read their own files.',
    20,
    1,
    TRUE
  ),
  (
    '33333333-3333-3333-3333-333333333201',
    '22222222-2222-2222-2222-222222222201',
    'Lesson 1.1: Component-Driven UI with React & TypeScript',
    'Structuring reusable components, typed service clients, and protected routes.',
    E'# Component-Driven UI with React & TypeScript\n\nTypeScript interfaces ensure that data fetched from PostgreSQL matches what your React components expect.\n\n## Clean Folder Structure\n- `src/lib/`: Supabase client configuration.\n- `src/services/`: Data access functions for courses, quizzes, and assignments.\n- `src/components/`: Reusable UI primitives (Cards, Badges, Layout, ProtectedRoute).\n- `src/pages/`: Route-level views for each LMS module.',
    20,
    1,
    TRUE
  ),
  (
    '33333333-3333-3333-3333-333333333301',
    '22222222-2222-2222-2222-222222222301',
    'Lesson 1.1: PostgreSQL Row Level Security (RLS)',
    'How RLS policies protect student records at the database engine level.',
    E'# PostgreSQL Row Level Security (RLS)\n\nRow Level Security lets PostgreSQL filter rows per authenticated user using `auth.uid()`.\n\n## Essential Rules\n- Enable RLS on every table in the `public` schema.\n- Pair `TO authenticated` with an ownership predicate like `(select auth.uid()) = student_id`.\n- Revoke direct `SELECT` on sensitive columns such as `quiz_questions.correct_answer`.',
    25,
    1,
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- Learning Materials (Sample metadata; upload matching files to 'learning-materials' bucket in Supabase)
INSERT INTO public.learning_materials (id, course_id, lesson_id, title, description, material_type, file_name, file_path, file_size_bytes, mime_type, is_published)
VALUES
  (
    '44444444-4444-4444-4444-444444444101',
    '11111111-1111-1111-1111-111111111101',
    '33333333-3333-3333-3333-333333333101',
    'SIA 101 – Systems Integration Overview (PDF)',
    'Lecture handout covering enterprise integration patterns, APIs, and data synchronization.',
    'pdf',
    'SIA101_Module1_Integration_Overview.pdf',
    'sia101/SIA101_Module1_Integration_Overview.pdf',
    1245184,
    'application/pdf',
    TRUE
  ),
  (
    '44444444-4444-4444-4444-444444444102',
    '11111111-1111-1111-1111-111111111101',
    '33333333-3333-3333-3333-333333333102',
    'SIA 101 – Three-Tier & Cloud Architecture Slides',
    'PowerPoint presentation slides explaining frontend, backend, database, and storage integration.',
    'pptx',
    'SIA101_Module1_Architecture_Slides.pptx',
    'sia101/SIA101_Module1_Architecture_Slides.pptx',
    2480128,
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    TRUE
  ),
  (
    '44444444-4444-4444-4444-444444444201',
    '11111111-1111-1111-1111-111111111102',
    '33333333-3333-3333-3333-333333333201',
    'WEB 201 – React & TypeScript Patterns (PDF)',
    'Reference guide on hooks, context, routing, and TypeScript interfaces.',
    'pdf',
    'WEB201_React_TypeScript_Guide.pdf',
    'web201/WEB201_React_TypeScript_Guide.pdf',
    985000,
    'application/pdf',
    TRUE
  ),
  (
    '44444444-4444-4444-4444-444444444301',
    '11111111-1111-1111-1111-111111111103',
    '33333333-3333-3333-3333-333333333301',
    'DBMS 102 – PostgreSQL RLS & Security Deck',
    'Downloadable PowerPoint deck on Row Level Security, policies, and SQL functions.',
    'pptx',
    'DBMS102_PostgreSQL_RLS_Deck.pptx',
    'dbms102/DBMS102_PostgreSQL_RLS_Deck.pptx',
    1850000,
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- Quizzes (Covering Multiple Choice, True or False, and Identification)
INSERT INTO public.quizzes (id, course_id, module_id, title, description, instructions, activity_type, passing_score, max_attempts, is_published)
VALUES
  (
    '55555555-5555-5555-5555-555555555101',
    '11111111-1111-1111-1111-111111111101',
    '22222222-2222-2222-2222-222222222101',
    'Activity 1: Systems Integration Concepts (Multiple Choice)',
    'Test your understanding of integration patterns and three-tier architecture.',
    'Select the single best answer for each multiple-choice question. You have 1 graded attempt.',
    'multiple_choice',
    60,
    1,
    TRUE
  ),
  (
    '55555555-5555-5555-5555-555555555102',
    '11111111-1111-1111-1111-111111111101',
    '22222222-2222-2222-2222-222222222102',
    'Activity 2: Cloud Security & Storage (True or False)',
    'Evaluate key statements about Supabase Auth, RLS, and file storage security.',
    'Choose True or False for each statement. Results are evaluated automatically upon submission.',
    'true_false',
    60,
    1,
    TRUE
  ),
  (
    '55555555-5555-5555-5555-555555555103',
    '11111111-1111-1111-1111-111111111103',
    '22222222-2222-2222-2222-222222222301',
    'Activity 3: Database & Integration Terminology (Identification)',
    'Identify the exact technical term described by each prompt.',
    'Type the correct term in the input box. Extra spaces and capitalization are ignored automatically.',
    'identification',
    60,
    2,
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- Quiz Questions
INSERT INTO public.quiz_questions (id, quiz_id, question_type, question_text, options, correct_answer, points, explanation, sort_order)
VALUES
  -- Activity 1: Multiple Choice
  (
    '66666666-6666-6666-6666-666666666101',
    '55555555-5555-5555-5555-555555555101',
    'multiple_choice',
    'Which architectural tier is responsible for rendering the user interface and validating form inputs in the browser?',
    '["Presentation Tier", "Data Storage Tier", "Network Link Tier", "Kernel Tier"]'::jsonb,
    'Presentation Tier',
    1,
    'The Presentation Tier (React + TypeScript) handles UI rendering and initial client-side validation.',
    1
  ),
  (
    '66666666-6666-6666-6666-666666666102',
    '55555555-5555-5555-5555-555555555101',
    'multiple_choice',
    'Why should quiz grading be executed via a server-side database function rather than in React frontend code?',
    '["To make the CSS load faster", "To prevent students from inspecting answer keys or tampering with scores", "Because TypeScript cannot compare strings", "To avoid using PostgreSQL tables"]'::jsonb,
    'To prevent students from inspecting answer keys or tampering with scores',
    1,
    'Server-side grading keeps answer keys hidden and prevents client-side score manipulation.',
    2
  ),
  (
    '66666666-6666-6666-6666-666666666103',
    '55555555-5555-5555-5555-555555555101',
    'multiple_choice',
    'In PostgreSQL, which feature restricts which rows a specific authenticated user can read or modify?',
    '["Row Level Security (RLS)", "Cascading Style Sheets", "Static File Bundling", "DNS Prefetching"]'::jsonb,
    'Row Level Security (RLS)',
    1,
    'RLS policies enforce per-row authorization directly inside the PostgreSQL engine.',
    3
  ),

  -- Activity 2: True or False
  (
    '66666666-6666-6666-6666-666666666201',
    '55555555-5555-5555-5555-555555555102',
    'true_false',
    'The Supabase service_role key should be included in the React frontend .env file so students can upload files.',
    '["True", "False"]'::jsonb,
    'False',
    1,
    'Never expose the service_role key in frontend code; it bypasses all RLS protections.',
    1
  ),
  (
    '66666666-6666-6666-6666-666666666202',
    '55555555-5555-5555-5555-555555555102',
    'true_false',
    'Scoping storage object paths by the authenticated user ID helps prevent students from accessing each other''s private assignment submissions.',
    '["True", "False"]'::jsonb,
    'True',
    1,
    'Prefixing paths with auth.uid() allows storage RLS policies to isolate each student''s files.',
    2
  ),
  (
    '66666666-6666-6666-6666-666666666203',
    '55555555-5555-5555-5555-555555555102',
    'true_false',
    'Enabling RLS without creating any policies still allows all authenticated users to read every row.',
    '["True", "False"]'::jsonb,
    'False',
    1,
    'When RLS is enabled on a table, default access is deny-all unless an explicit policy permits it.',
    3
  ),

  -- Activity 3: Identification
  (
    '66666666-6666-6666-6666-666666666301',
    '55555555-5555-5555-5555-555555555103',
    'identification',
    'What SQL constraint ensures that a column value in one table must match a primary key in a referenced table?',
    '[]'::jsonb,
    'Foreign Key',
    1,
    'A Foreign Key enforces referential integrity between two relational tables.',
    1
  ),
  (
    '66666666-6666-6666-6666-666666666302',
    '55555555-5555-5555-5555-555555555103',
    'identification',
    'What is the name of the PostgreSQL function in Supabase that returns the UUID of the currently authenticated user?',
    '[]'::jsonb,
    'auth.uid()',
    1,
    'auth.uid() extracts the authenticated user''s UUID from the JWT claims.',
    2
  ),
  (
    '66666666-6666-6666-6666-666666666303',
    '55555555-5555-5555-5555-555555555103',
    'identification',
    'What open-source relational database powers Supabase''s data tier?',
    '[]'::jsonb,
    'PostgreSQL',
    1,
    'Supabase is built on top of PostgreSQL.',
    3
  )
ON CONFLICT (id) DO NOTHING;

-- Assignments
INSERT INTO public.assignments (id, course_id, module_id, title, instructions, due_date, allowed_extensions, max_file_size_mb, max_score, is_published)
VALUES
  (
    '77777777-7777-7777-7777-777777777101',
    '11111111-1111-1111-1111-111111111101',
    '22222222-2222-2222-2222-222222222101',
    'Lab 1: System Architecture Diagram & Integration Report',
    'Prepare a 2-page PDF or Word document illustrating the 3-tier architecture of your proposed web application, including frontend, authentication, database, and storage flows.',
    NOW() + INTERVAL '14 days',
    ARRAY['pdf', 'doc', 'docx'],
    10,
    100,
    TRUE
  ),
  (
    '77777777-7777-7777-7777-777777777102',
    '11111111-1111-1111-1111-111111111101',
    '22222222-2222-2222-2222-222222222102',
    'Project Milestone: LMS Presentation Deck',
    'Upload your group''s PowerPoint presentation (.ppt or .pptx) summarizing the problem statement, ERD, and live system integration.',
    NOW() + INTERVAL '21 days',
    ARRAY['ppt', 'pptx', 'pdf'],
    20,
    100,
    TRUE
  ),
  (
    '77777777-7777-7777-7777-777777777301',
    '11111111-1111-1111-1111-111111111103',
    '22222222-2222-2222-2222-222222222301',
    'Lab 2: Normalized ERD & RLS Policy Script',
    'Submit your SQL or PDF documentation showing normalized tables and Row Level Security policies for a multi-user system.',
    NOW() + INTERVAL '10 days',
    ARRAY['pdf', 'zip', 'txt'],
    10,
    100,
    TRUE
  )
ON CONFLICT (id) DO NOTHING;
