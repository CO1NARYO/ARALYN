-- ============================================================================
-- ARALYN LMS - Migration 004: Explicit Schema & Table Grants for Data API
-- Ensures the `authenticated` role has table-level privileges while RLS
-- enforces row-level ownership and visibility.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO authenticated;

-- Student profile (read & update own row; role locked via RLS WITH CHECK)
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

-- Published curriculum & activity tables (read-only for students)
GRANT SELECT ON public.courses TO authenticated;
GRANT SELECT ON public.modules TO authenticated;
GRANT SELECT ON public.lessons TO authenticated;
GRANT SELECT ON public.learning_materials TO authenticated;
GRANT SELECT ON public.quizzes TO authenticated;
GRANT SELECT ON public.assignments TO authenticated;

-- Column-restricted read on quiz_questions (never expose correct_answer/explanation)
REVOKE ALL ON public.quiz_questions FROM anon, authenticated;
GRANT SELECT (id, quiz_id, question_type, question_text, options, points, sort_order)
  ON public.quiz_questions TO authenticated;

-- Student progress, enrollments, attempts, and submissions
GRANT SELECT, INSERT ON public.enrollments TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.lesson_progress TO authenticated;
GRANT SELECT ON public.quiz_attempts TO authenticated;
GRANT SELECT ON public.quiz_answers TO authenticated;
GRANT SELECT, INSERT ON public.assignment_submissions TO authenticated;

-- Backfill profiles & starter enrollments for any existing auth users if missing
INSERT INTO public.profiles (id, full_name, email, program, year_level, role)
SELECT
  u.id,
  COALESCE(NULLIF(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(u.email, '@', 1)),
  u.email,
  COALESCE(NULLIF(trim(u.raw_user_meta_data ->> 'program'), ''), 'BS Information Technology'),
  3,
  'student'
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id);

INSERT INTO public.enrollments (student_id, course_id, status)
SELECT p.id, c.id, 'active'
FROM public.profiles p
CROSS JOIN public.courses c
WHERE c.is_published = TRUE
ON CONFLICT (student_id, course_id) DO NOTHING;
