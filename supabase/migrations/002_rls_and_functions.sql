-- ============================================================================
-- ARALYN LMS - Migration 002: Row Level Security (RLS) & Server-Side Grading
-- ============================================================================

-- Enable RLS on all public tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. profiles policies
-- Students can read and update ONLY their own profile (and cannot change role).
-- ----------------------------------------------------------------------------
CREATE POLICY "Students can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "Students can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK (
    (select auth.uid()) = id
    AND role = 'student'
  );

-- ----------------------------------------------------------------------------
-- 2. courses, modules, lessons, learning_materials policies
-- Authenticated students can view published content.
-- ----------------------------------------------------------------------------
CREATE POLICY "Authenticated users can view published courses"
  ON public.courses FOR SELECT
  TO authenticated
  USING (is_published = TRUE);

CREATE POLICY "Students can view own enrollments"
  ON public.enrollments FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = student_id);

CREATE POLICY "Students can enroll themselves in published courses"
  ON public.enrollments FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = student_id
    AND EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id AND c.is_published = TRUE
    )
  );

CREATE POLICY "Authenticated users can view published modules"
  ON public.modules FOR SELECT
  TO authenticated
  USING (
    is_published = TRUE
    AND EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id AND c.is_published = TRUE
    )
  );

CREATE POLICY "Authenticated users can view published lessons"
  ON public.lessons FOR SELECT
  TO authenticated
  USING (
    is_published = TRUE
    AND EXISTS (
      SELECT 1 FROM public.modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = module_id AND m.is_published = TRUE AND c.is_published = TRUE
    )
  );

CREATE POLICY "Authenticated users can view published learning materials"
  ON public.learning_materials FOR SELECT
  TO authenticated
  USING (
    is_published = TRUE
    AND EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id AND c.is_published = TRUE
    )
  );

-- ----------------------------------------------------------------------------
-- 3. lesson_progress policies
-- Students can view, insert, and update only their own lesson progress.
-- ----------------------------------------------------------------------------
CREATE POLICY "Students can view own lesson progress"
  ON public.lesson_progress FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = student_id);

CREATE POLICY "Students can insert own lesson progress"
  ON public.lesson_progress FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = student_id);

CREATE POLICY "Students can update own lesson progress"
  ON public.lesson_progress FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = student_id)
  WITH CHECK ((select auth.uid()) = student_id);

-- ----------------------------------------------------------------------------
-- 4. quizzes & quiz_questions policies
-- CRITICAL: Revoke SELECT on correct_answer and explanation from anon/authenticated
-- so answer keys can NEVER be leaked via PostgREST/Data API queries.
-- ----------------------------------------------------------------------------
CREATE POLICY "Authenticated users can view published quizzes"
  ON public.quizzes FOR SELECT
  TO authenticated
  USING (
    is_published = TRUE
    AND EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id AND c.is_published = TRUE
    )
  );

CREATE POLICY "Authenticated users can view published quiz questions"
  ON public.quiz_questions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.quizzes q
      JOIN public.courses c ON c.id = q.course_id
      WHERE q.id = quiz_id AND q.is_published = TRUE AND c.is_published = TRUE
    )
  );

-- Column-level security: hide answer keys and explanations from direct SELECT
REVOKE SELECT ON public.quiz_questions FROM anon, authenticated;
GRANT SELECT (id, quiz_id, question_type, question_text, options, points, sort_order)
  ON public.quiz_questions TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. quiz_attempts & quiz_answers policies
-- Students can ONLY read their own attempts and answers.
-- Direct INSERT/UPDATE/DELETE is denied; grading happens strictly in submit_quiz_attempt().
-- ----------------------------------------------------------------------------
CREATE POLICY "Students can view own quiz attempts"
  ON public.quiz_attempts FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = student_id);

CREATE POLICY "Students can view own quiz answers"
  ON public.quiz_answers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.quiz_attempts qa
      WHERE qa.id = attempt_id AND qa.student_id = (select auth.uid())
    )
  );

-- ----------------------------------------------------------------------------
-- 6. assignments & assignment_submissions policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Authenticated users can view published assignments"
  ON public.assignments FOR SELECT
  TO authenticated
  USING (
    is_published = TRUE
    AND EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id AND c.is_published = TRUE
    )
  );

CREATE POLICY "Students can view own assignment submissions"
  ON public.assignment_submissions FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = student_id);

CREATE POLICY "Students can create own assignment submissions"
  ON public.assignment_submissions FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = student_id
    AND score IS NULL
    AND status IN ('submitted', 'late')
  );

-- ----------------------------------------------------------------------------
-- 7. Server-Side Quiz Grading RPC
-- Evaluates Multiple-Choice, True/False, and Identification (normalized)
-- without ever exposing correct_answer before submission.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_quiz_attempt(
  p_quiz_id UUID,
  p_answers JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_student_id UUID;
  v_quiz RECORD;
  v_attempt_count INTEGER;
  v_attempt_id UUID;
  v_question RECORD;
  v_student_raw TEXT;
  v_student_norm TEXT;
  v_correct_norm TEXT;
  v_is_correct BOOLEAN;
  v_points_earned INTEGER;
  v_total_score INTEGER := 0;
  v_max_score INTEGER := 0;
  v_percentage NUMERIC(5,2) := 0;
  v_passed BOOLEAN := FALSE;
  v_feedback JSONB := '[]'::jsonb;
BEGIN
  -- 1. Verify authenticated user
  v_student_id := auth.uid();
  IF v_student_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to submit quiz.';
  END IF;

  -- 2. Verify quiz exists and is published
  SELECT * INTO v_quiz
  FROM public.quizzes
  WHERE id = p_quiz_id AND is_published = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found or not available.';
  END IF;

  -- 3. Prevent duplicate submissions beyond max_attempts
  SELECT COUNT(*) INTO v_attempt_count
  FROM public.quiz_attempts
  WHERE quiz_id = p_quiz_id AND student_id = v_student_id;

  IF v_attempt_count >= v_quiz.max_attempts THEN
    RAISE EXCEPTION 'Maximum attempts (%) reached for this activity.', v_quiz.max_attempts;
  END IF;

  -- 4. Create attempt record first
  INSERT INTO public.quiz_attempts (quiz_id, student_id, score, max_score, percentage, passed, status)
  VALUES (p_quiz_id, v_student_id, 0, 0, 0, FALSE, 'completed')
  RETURNING id INTO v_attempt_id;

  -- 5. Grade each question server-side
  FOR v_question IN
    SELECT * FROM public.quiz_questions
    WHERE quiz_id = p_quiz_id
    ORDER BY sort_order ASC
  LOOP
    v_max_score := v_max_score + v_question.points;
    v_student_raw := COALESCE(p_answers ->> v_question.id::text, '');

    -- Normalize: trim leading/trailing spaces, collapse internal spaces, lowercase
    v_student_norm := lower(regexp_replace(trim(v_student_raw), '\s+', ' ', 'g'));
    v_correct_norm := lower(regexp_replace(trim(v_question.correct_answer), '\s+', ' ', 'g'));

    v_is_correct := (v_student_norm <> '' AND v_student_norm = v_correct_norm);
    v_points_earned := CASE WHEN v_is_correct THEN v_question.points ELSE 0 END;
    v_total_score := v_total_score + v_points_earned;

    INSERT INTO public.quiz_answers (attempt_id, question_id, student_answer, is_correct, points_earned)
    VALUES (v_attempt_id, v_question.id, trim(v_student_raw), v_is_correct, v_points_earned);

    v_feedback := v_feedback || jsonb_build_array(
      jsonb_build_object(
        'question_id', v_question.id,
        'question_text', v_question.question_text,
        'question_type', v_question.question_type,
        'student_answer', trim(v_student_raw),
        'correct_answer', v_question.correct_answer,
        'is_correct', v_is_correct,
        'points_earned', v_points_earned,
        'points_possible', v_question.points,
        'explanation', COALESCE(v_question.explanation, '')
      )
    );
  END LOOP;

  IF v_max_score > 0 THEN
    v_percentage := ROUND((v_total_score::NUMERIC / v_max_score::NUMERIC) * 100, 2);
  END IF;
  v_passed := (v_percentage >= v_quiz.passing_score);

  -- 6. Persist final graded totals
  UPDATE public.quiz_attempts
  SET
    score = v_total_score,
    max_score = v_max_score,
    percentage = v_percentage,
    passed = v_passed
  WHERE id = v_attempt_id;

  RETURN jsonb_build_object(
    'attempt_id', v_attempt_id,
    'quiz_id', p_quiz_id,
    'score', v_total_score,
    'max_score', v_max_score,
    'percentage', v_percentage,
    'passed', v_passed,
    'passing_score', v_quiz.passing_score,
    'submitted_at', NOW(),
    'feedback', v_feedback
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_quiz_attempt(UUID, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_quiz_attempt(UUID, JSONB) TO authenticated;
