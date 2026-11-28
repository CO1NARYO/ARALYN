import { supabase } from '../lib/supabase';
import type {
  Assignment,
  AssignmentSubmission,
  Course,
  Enrollment,
  LearningMaterial,
  Lesson,
  LessonProgress,
  Module,
  Quiz,
  QuizAttempt,
  QuizQuestionPublic,
  QuizSubmissionResult,
} from '../types/lms';

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function formatDate(iso: string | null): string {
  if (!iso) return 'No due date';
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ============================================================================
// Courses, Modules, Lessons & Progress
// ============================================================================

export async function fetchCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('is_published', true)
    .order('code', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Course[];
}

export async function fetchCourseById(courseId: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Course | null;
}

export async function fetchEnrollments(studentId: string): Promise<Enrollment[]> {
  const { data, error } = await supabase
    .from('enrollments')
    .select('*')
    .eq('student_id', studentId);
  if (error) throw new Error(error.message);
  return (data ?? []) as Enrollment[];
}

export async function enrollInCourse(studentId: string, courseId: string): Promise<void> {
  const { error } = await supabase
    .from('enrollments')
    .upsert({ student_id: studentId, course_id: courseId, status: 'active' }, { onConflict: 'student_id,course_id' });
  if (error) throw new Error(error.message);
}

export async function fetchModulesWithLessons(courseId?: string): Promise<{
  modules: Module[];
  lessons: Lesson[];
}> {
  let modQuery = supabase
    .from('modules')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (courseId) {
    modQuery = modQuery.eq('course_id', courseId);
  }

  const { data: modData, error: modErr } = await modQuery;
  if (modErr) throw new Error(modErr.message);
  const modules = (modData ?? []) as Module[];

  if (modules.length === 0) {
    return { modules: [], lessons: [] };
  }

  const moduleIds = modules.map((m) => m.id);
  const { data: lessonData, error: lessonErr } = await supabase
    .from('lessons')
    .select('*')
    .in('module_id', moduleIds)
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (lessonErr) throw new Error(lessonErr.message);
  return { modules, lessons: (lessonData ?? []) as Lesson[] };
}

export async function fetchLessonById(lessonId: string): Promise<Lesson | null> {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', lessonId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Lesson | null;
}

export async function fetchAllPublishedLessons(): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Lesson[];
}

export async function fetchLessonProgress(studentId: string): Promise<LessonProgress[]> {
  const { data, error } = await supabase
    .from('lesson_progress')
    .select('*')
    .eq('student_id', studentId);
  if (error) throw new Error(error.message);
  return (data ?? []) as LessonProgress[];
}

export async function setLessonCompletion(
  studentId: string,
  lessonId: string,
  isCompleted: boolean
): Promise<LessonProgress> {
  const { data, error } = await supabase
    .from('lesson_progress')
    .upsert(
      {
        student_id: studentId,
        lesson_id: lessonId,
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date().toISOString() : null,
        last_accessed_at: new Date().toISOString(),
      },
      { onConflict: 'student_id,lesson_id' }
    )
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as LessonProgress;
}

// ============================================================================
// Learning Materials & Supabase Storage
// ============================================================================

export async function fetchLearningMaterials(filters?: {
  courseId?: string;
  lessonId?: string;
}): Promise<LearningMaterial[]> {
  let query = supabase
    .from('learning_materials')
    .select('*, courses(code, title)')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (filters?.courseId) query = query.eq('course_id', filters.courseId);
  if (filters?.lessonId) query = query.eq('lesson_id', filters.lessonId);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as LearningMaterial[];
}

export async function getMaterialSignedUrl(filePath: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from('learning-materials')
    .createSignedUrl(filePath, 300);

  if (error || !data?.signedUrl) {
    throw new Error(
      error?.message ||
        'File is not uploaded in the learning-materials storage bucket yet. Please upload it in Supabase Storage.'
    );
  }
  return data.signedUrl;
}

// ============================================================================
// Quizzes & Server-Side Grading
// ============================================================================

export async function fetchQuizzes(courseId?: string): Promise<Quiz[]> {
  let query = supabase
    .from('quizzes')
    .select('*, courses(code, title)')
    .eq('is_published', true)
    .order('created_at', { ascending: true });

  if (courseId) query = query.eq('course_id', courseId);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Quiz[];
}

export async function fetchQuizById(quizId: string): Promise<Quiz | null> {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*, courses(code, title)')
    .eq('id', quizId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Quiz | null;
}

export async function fetchQuizQuestions(quizId: string): Promise<QuizQuestionPublic[]> {
  // Explicitly select only non-answer columns (DB also revokes SELECT on correct_answer & explanation)
  const { data, error } = await supabase
    .from('quiz_questions')
    .select('id, quiz_id, question_type, question_text, options, points, sort_order')
    .eq('quiz_id', quizId)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as QuizQuestionPublic[];
}

export async function fetchQuizAttempts(studentId: string, quizId?: string): Promise<QuizAttempt[]> {
  let query = supabase
    .from('quiz_attempts')
    .select('*, quizzes(title, activity_type, course_id)')
    .eq('student_id', studentId)
    .order('submitted_at', { ascending: false });

  if (quizId) query = query.eq('quiz_id', quizId);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as QuizAttempt[];
}

export async function submitQuizAttempt(
  quizId: string,
  answers: Record<string, string>
): Promise<QuizSubmissionResult> {
  const { data, error } = await supabase.rpc('submit_quiz_attempt', {
    p_quiz_id: quizId,
    p_answers: answers,
  });

  if (error) throw new Error(error.message);
  return data as QuizSubmissionResult;
}

// ============================================================================
// Assignments & Submissions
// ============================================================================

export async function fetchAssignments(courseId?: string): Promise<Assignment[]> {
  let query = supabase
    .from('assignments')
    .select('*, courses(code, title)')
    .eq('is_published', true)
    .order('due_date', { ascending: true, nullsFirst: false });

  if (courseId) query = query.eq('course_id', courseId);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Assignment[];
}

export async function fetchAssignmentById(assignmentId: string): Promise<Assignment | null> {
  const { data, error } = await supabase
    .from('assignments')
    .select('*, courses(code, title)')
    .eq('id', assignmentId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Assignment | null;
}

export async function fetchAssignmentSubmissions(
  studentId: string,
  assignmentId?: string
): Promise<AssignmentSubmission[]> {
  let query = supabase
    .from('assignment_submissions')
    .select('*, assignments(title, max_score, course_id)')
    .eq('student_id', studentId)
    .order('submitted_at', { ascending: false });

  if (assignmentId) query = query.eq('assignment_id', assignmentId);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as AssignmentSubmission[];
}

export function validateAssignmentFile(file: File, assignment: Assignment): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const allowed = assignment.allowed_extensions.map((e) => e.toLowerCase().replace(/^\./, ''));
  if (!ext || !allowed.includes(ext)) {
    return `Invalid file type (.${ext || 'unknown'}). Allowed formats: ${allowed.map((e) => `.${e}`).join(', ')}`;
  }

  const maxBytes = assignment.max_file_size_mb * 1024 * 1024;
  if (file.size <= 0) {
    return 'Selected file is empty.';
  }
  if (file.size > maxBytes) {
    return `File size (${formatBytes(file.size)}) exceeds the ${assignment.max_file_size_mb} MB limit.`;
  }

  return null;
}

export async function submitAssignmentFile(params: {
  assignment: Assignment;
  studentId: string;
  file: File;
  notes: string;
}): Promise<AssignmentSubmission> {
  const { assignment, studentId, file, notes } = params;

  const validationError = validateAssignmentFile(file, assignment);
  if (validationError) {
    throw new Error(validationError);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${studentId}/${assignment.id}/${Date.now()}_${safeName}`;

  const { error: uploadErr } = await supabase.storage
    .from('assignment-submissions')
    .upload(storagePath, file, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Upload failed: ${uploadErr.message}`);
  }

  const isLate = assignment.due_date ? new Date() > new Date(assignment.due_date) : false;

  const { data, error: insertErr } = await supabase
    .from('assignment_submissions')
    .insert({
      assignment_id: assignment.id,
      student_id: studentId,
      file_name: file.name,
      file_path: storagePath,
      file_size_bytes: file.size,
      mime_type: file.type || 'application/octet-stream',
      notes: notes.trim(),
      status: isLate ? 'late' : 'submitted',
    })
    .select('*, assignments(title, max_score, course_id)')
    .single();

  if (insertErr) {
    // Clean up orphaned storage file if DB insert fails
    await supabase.storage.from('assignment-submissions').remove([storagePath]);
    throw new Error(`Could not save submission record: ${insertErr.message}`);
  }

  return data as AssignmentSubmission;
}

export async function getSubmissionDownloadUrl(filePath: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from('assignment-submissions')
    .createSignedUrl(filePath, 300);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || 'Unable to generate download link.');
  }
  return data.signedUrl;
}
