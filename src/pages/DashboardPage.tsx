import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Clock, Award, ArrowRight } from 'lucide-react';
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

  const completedLessonsCount = lessonProgress.filter((p) => p.is_completed).length;
  const completedQuizIds = new Set(attempts.map((a) => a.quiz_id));
  const submittedAssignmentIds = new Set(submissions.map((s) => s.assignment_id));

  const totalActivities = quizzes.length + assignments.length;
  const completedActivities = completedQuizIds.size + submittedAssignmentIds.size;
  const pendingActivities = Math.max(0, totalActivities - completedActivities);

  const totalTrackable = lessons.length + totalActivities;
  const totalCompleted = completedLessonsCount + completedActivities;
  const overallProgress = totalTrackable > 0 ? Math.round((totalCompleted / totalTrackable) * 100) : 0;

  if (loading) {
    return <div className="card">Loading your dashboard...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {profile?.full_name || 'Student'}!</h1>
          <p className="page-subtitle">
            {profile?.program || 'BS Information Technology'} • Year {profile?.year_level || 3}
            {profile?.student_number ? ` • ID: ${profile.student_number}` : ''}
          </p>
        </div>
        <Link to="/courses" className="btn btn-primary">
          <BookOpen size={16} />
          <span>Browse Courses</span>
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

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
          <div className="stat-icon">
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

      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>Overall Learning Progress</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Calculated from {totalCompleted} completed out of {totalTrackable} total lessons, quizzes, and assignments
            </div>
          </div>
          <span className="badge badge-primary" style={{ fontSize: '0.9rem' }}>
            {overallProgress}%
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${overallProgress}%` }} />
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Available Courses</h2>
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
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Recent Quiz Results</h2>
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
                    <span className={`badge ${att.passed ? 'badge-success' : 'badge-warning'}`}>
                      {att.score}/{att.max_score} ({att.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Upcoming Assignments</h2>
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
