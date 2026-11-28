export type UserRole = 'student' | 'instructor' | 'admin';

export interface Profile {
  id: string;
  student_number: string | null;
  full_name: string;
  email: string;
  program: string;
  year_level: number;
  role: UserRole;
  avatar_url: string | null;
  bio: string;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  description: string;
  instructor_name: string;
  thumbnail_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'dropped';
  enrolled_at: string;
}

export interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  summary: string;
  content: string;
  estimated_minutes: number;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface LearningMaterial {
  id: string;
  course_id: string;
  lesson_id: string | null;
  title: string;
  description: string;
  material_type: 'pdf' | 'ppt' | 'pptx' | 'document';
  file_name: string;
  file_path: string;
  file_size_bytes: number;
  mime_type: string;
  is_published: boolean;
  created_at: string;
  courses?: { code: string; title: string } | null;
}

export interface LessonProgress {
  id: string;
  student_id: string;
  lesson_id: string;
  is_completed: boolean;
  completed_at: string | null;
  last_accessed_at: string;
}

export type QuizActivityType = 'multiple_choice' | 'true_false' | 'identification' | 'mixed';
export type QuestionType = 'multiple_choice' | 'true_false' | 'identification';

export interface Quiz {
  id: string;
  course_id: string;
  module_id: string | null;
  title: string;
  description: string;
  instructions: string;
  activity_type: QuizActivityType;
  passing_score: number;
  max_attempts: number;
  is_published: boolean;
  created_at: string;
  courses?: { code: string; title: string } | null;
}

export interface QuizQuestionPublic {
  id: string;
  quiz_id: string;
  question_type: QuestionType;
  question_text: string;
  options: string[];
  points: number;
  sort_order: number;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  score: number;
  max_score: number;
  percentage: number;
  passed: boolean;
  status: 'completed';
  submitted_at: string;
  quizzes?: { title: string; activity_type: QuizActivityType; course_id: string } | null;
}

export interface QuizQuestionFeedback {
  question_id: string;
  question_text: string;
  question_type: QuestionType;
  student_answer: string;
  correct_answer: string;
  is_correct: boolean;
  points_earned: number;
  points_possible: number;
  explanation: string;
}

export interface QuizSubmissionResult {
  attempt_id: string;
  quiz_id: string;
  score: number;
  max_score: number;
  percentage: number;
  passed: boolean;
  passing_score: number;
  submitted_at: string;
  feedback: QuizQuestionFeedback[];
}

export interface Assignment {
  id: string;
  course_id: string;
  module_id: string | null;
  title: string;
  instructions: string;
  due_date: string | null;
  allowed_extensions: string[];
  max_file_size_mb: number;
  max_score: number;
  is_published: boolean;
  created_at: string;
  courses?: { code: string; title: string } | null;
}

export interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  student_id: string;
  file_name: string;
  file_path: string;
  file_size_bytes: number;
  mime_type: string;
  notes: string;
  status: 'submitted' | 'late' | 'graded' | 'returned';
  score: number | null;
  feedback: string;
  submitted_at: string;
  updated_at: string;
  assignments?: { title: string; max_score: number; course_id: string } | null;
}
