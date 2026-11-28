import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Clock, Award, ArrowRight, PlayCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchAllPublishedLessons,
  fetchAssignments,
  fetchAssignmentSubmissions,
  fetchCourses,
  fetchLessonProgress,
  fetchQuizAttempts,
  fetchQuizzes,
  formatDate,
} from '../services/lmsService';
import type {
  Assignment,
  AssignmentSubmission,
  Course,
  Lesson,
  LessonProgress,
  Quiz,
  QuizAttempt,
} from '../types/lms';

export const DashboardPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError(null);
      try {
        const [c, l, lp, q, qa, a, asub] = await Promise.all([
          fetchCourses(),
          fetchAllPublishedLessons(),
          fetchLessonProgress(user!.id),
          fetchQuizzes(),
          fetchQuizAttempts(user!.id),
          fetchAssignments(),
          fetchAssignmentSubmissions(user!.id),
        ]);
        if (!active) return;
        setCourses(c);
        setLessons(l);
        setLessonProgress(lp);
        setQuizzes(q);
        setAttempts(qa);
        setAssignments(a);
        setSubmissions(asub);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [user]);

  const completedLessonIds = new Set(
    lessonProgress.filter((p) => p.is_completed).map((p) => p.lesson_id)
  );
  const completedLessonsCount = completedLessonIds.size;
  const completedQuizIds = new Set(attempts.map((a) => a.quiz_id));
  const submittedAssignmentIds = new Set(submissions.map((s) => s.assignment_id));

  const totalActivities = quizzes.length + assignments.length;
  const completedActivities = completedQuizIds.size + submittedAssignmentIds.size;
  const pendingActivities = Math.max(0, totalActivities - completedActivities);

  const totalTrackable = lessons.length + totalActivities;
  const totalCompleted = completedLessonsCount + completedActivities;
  const overallProgress = totalTrackable > 0 ? Math.round((totalCompleted / totalTrackable) * 100) : 0;

  // Determine resume target: most recently accessed incomplete lesson, or next incomplete lesson, or first lesson
  const sortedProgress = [...lessonProgress].sort(
    (a, b) => new Date(b.last_accessed_at).getTime() - new Date(a.last_accessed_at).getTime()
  );
  const recentIncomplete = sortedProgress.find((p) => !p.is_completed);
  const resumeLesson =
    (recentIncomplete && lessons.find((l) => l.id === recentIncomplete.lesson_id)) ||
    lessons.find((l) => !completedLessonIds.has(l.id)) ||
    lessons[0] ||
    null;

  // SVG circular progress ring geometry
  const ringRadius = 28;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (overallProgress / 100) * ringCircumference;

  if (loading) {
    return (
      <div>
        <div className="skeleton-card" style={{ marginBottom: '24px', height: '160px' }}>
          <div className="skeleton skeleton-line sm" />
          <div className="skeleton skeleton-line lg" />
          <div className="skeleton skeleton-line" style={{ width: '40%' }} />
        </div>
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-card" style={{ height: '92px' }}>
              <div className="skeleton skeleton-line lg" />
              <div className="skeleton skeleton-line sm" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="hero-banner">
        <div>
          <div className="hero-banner-pill">
            <Sparkles size={14} color="#F59E0B" />
            <span>
              {profile?.program || 'BS Information Technology'} • Year {profile?.year_level || 3}
              {profile?.student_number ? ` • ${profile.student_number}` : ''}
            </span>
          </div>
          <h1 className="hero-banner-title">
            Welcome back, {profile?.full_name || 'Student'}!
          </h1>
          <p className="hero-banner-sub">
            {resumeLesson
              ? `Up next: ${resumeLesson.title} (${resumeLesson.estimated_minutes} min read)`
              : 'Explore your courses, complete lessons, and track your academic progress.'}
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {resumeLesson ? (
              <Link to={`/lessons/${resumeLesson.id}`} className="btn btn-amber">
                <PlayCircle size={18} />
                <span>Resume Learning</span>
              </Link>
            ) : (
              <Link to="/courses" className="btn btn-amber">
                <BookOpen size={18} />
                <span>Browse Courses</span>
              </Link>
            )}
            <Link
              to="/courses"
              className="btn"
              style={{
                background: 'rgba(255, 255, 255, 0.16)',
                color: '#FFFFFF',
                borderColor: 'rgba(255, 255, 255, 0.3)',
              }}
            >
              <span>All Courses</span>
            </Link>
          </div>
        </div>

        <div className="hero-progress-ring">
          <svg width="72" height="72" viewBox="0 0 72 72" aria-label={`Overall progress ${overallProgress}%`}>
            <circle
              cx="36"
              cy="36"
              r={ringRadius}
              stroke="rgba(255, 255, 255, 0.22)"
              strokeWidth="7"
              fill="none"
            />
            <circle
              cx="36"
              cy="36"
              r={ringRadius}
              stroke="#F59E0B"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              transform="rotate(-90 36 36)"
              style={{ transition: 'stroke-dashoffset 0.4s ease' }}
            />
            <text
              x="36"
              y="41"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="700"
              fontFamily="Outfit, sans-serif"
            >
              {overallProgress}%
            </text>
          </svg>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Overall Progress</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>
              {totalCompleted} of {totalTrackable} items done
            </div>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon">
            <BookOpen size={22} />
          </div>
          <div>
            <div className="stat-value">{courses.length}</div>
            <div className="stat-label">Available Courses</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="stat-value">
              {completedLessonsCount} / {lessons.length}
            </div>
            <div className="stat-label">Lessons Completed</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon amber">
            <Award size={22} />
          </div>
          <div>
            <div className="stat-value">{completedActivities}</div>
            <div className="stat-label">Completed Activities</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon">
            <Clock size={22} />
          </div>
          <div>
            <div className="stat-value">{pendingActivities}</div>
            <div className="stat-label">Pending Activities</div>
          </div>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Available Courses</h2>
            <Link to="/courses" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              View all <ArrowRight size={14} style={{ verticalAlign: 'middle' }} />
            </Link>
          </div>
          {courses.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No published courses found yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {courses.map((course) => (
                <Link
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className="card card-hover"
                  style={{ padding: '14px', textDecoration: 'none', color: 'inherit' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span className="badge badge-primary">{course.code}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {course.instructor_name}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, marginTop: '6px' }}>{course.title}</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {course.description}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Recent Quiz Results</h2>
              <Link to="/progress" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Full history
              </Link>
            </div>
            {attempts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
                No quiz attempts recorded yet.{' '}
                <Link to="/activities">Take an activity</Link> to see your score here.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {attempts.slice(0, 4).map((att) => (
                  <div
                    key={att.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        {att.quizzes?.title || 'Quiz Activity'}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {formatDate(att.submitted_at)}
                      </div>
                    </div>
                    <span className={`badge ${att.passed ? 'badge-success' : 'badge-amber'}`}>
                      {att.score}/{att.max_score} ({att.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Upcoming Assignments</h2>
              <Link to="/assignments" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                View all
              </Link>
            </div>
            {assignments.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
                No assignments posted yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {assignments.slice(0, 3).map((a) => {
                  const isSubmitted = submittedAssignmentIds.has(a.id);
                  return (
                    <Link
                      key={a.id}
                      to={`/assignments/${a.id}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 12px',
                        background: 'var(--bg-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'inherit',
                        textDecoration: 'none',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{a.title}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          Due: {formatDate(a.due_date)}
                        </div>
                      </div>
                      <span className={`badge ${isSubmitted ? 'badge-success' : 'badge-neutral'}`}>
                        {isSubmitted ? 'Submitted' : 'Pending'}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
