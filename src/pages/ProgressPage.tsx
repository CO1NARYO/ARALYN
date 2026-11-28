import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, CheckCircle2, UploadCloud } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  fetchAllPublishedLessons,
  fetchAssignments,
  fetchAssignmentSubmissions,
  fetchLessonProgress,
  fetchQuizAttempts,
  fetchQuizzes,
  formatBytes,
  formatDate,
} from '../services/lmsService';
import type {
  Assignment,
  AssignmentSubmission,
  Lesson,
  LessonProgress,
  Quiz,
  QuizAttempt,
} from '../types/lms';

export const ProgressPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    Promise.all([
      fetchAllPublishedLessons(),
      fetchLessonProgress(user.id),
      fetchQuizzes(),
      fetchQuizAttempts(user.id),
      fetchAssignments(),
      fetchAssignmentSubmissions(user.id),
    ])
      .then(([l, lp, q, qa, a, asub]) => {
        if (!active) return;
        setLessons(l);
        setLessonProgress(lp);
        setQuizzes(q);
        setAttempts(qa);
        setAssignments(a);
        setSubmissions(asub);
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to load progress.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, showToast]);

  if (loading) return <div className="card">Loading academic progress...</div>;

  const completedLessons = lessonProgress.filter((p) => p.is_completed);
  const completedLessonMap = new Map(completedLessons.map((p) => [p.lesson_id, p]));
  const completedQuizIds = new Set(attempts.map((a) => a.quiz_id));
  const submittedAssignmentIds = new Set(submissions.map((s) => s.assignment_id));

  const totalItems = lessons.length + quizzes.length + assignments.length;
  const completedItems = completedLessons.length + completedQuizIds.size + submittedAssignmentIds.size;
  const overallPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const avgQuizPct =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + Number(a.percentage), 0) / attempts.length)
      : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Results &amp; Learning Progress</h1>
          <p className="page-subtitle">
            Real-time academic tracking from your completed lessons, quizzes, and submissions
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="stat-value">{overallPct}%</div>
            <div className="stat-label">Overall Completion</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon">
            <BookOpen size={22} />
          </div>
          <div>
            <div className="stat-value">
              {completedLessons.length} / {lessons.length}
            </div>
            <div className="stat-label">Lessons Completed</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon">
            <Award size={22} />
          </div>
          <div>
            <div className="stat-value">
              {attempts.length > 0 ? `${avgQuizPct}%` : '—'}
            </div>
            <div className="stat-label">Average Quiz Score</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon">
            <UploadCloud size={22} />
          </div>
          <div>
            <div className="stat-value">
              {submittedAssignmentIds.size} / {assignments.length}
            </div>
            <div className="stat-label">Assignments Submitted</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Quiz Scores &amp; Attempts</h2>
        {attempts.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No quiz attempts recorded yet. <Link to="/activities">Go to Activities</Link>.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Type</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((att) => (
                  <tr key={att.id}>
                    <td style={{ fontWeight: 600 }}>{att.quizzes?.title || 'Quiz'}</td>
                    <td>{att.quizzes?.activity_type.replace('_', ' ') || '—'}</td>
                    <td>
                      {att.score} / {att.max_score}
                    </td>
                    <td>{att.percentage}%</td>
                    <td>
                      <span className={`badge ${att.passed ? 'badge-success' : 'badge-warning'}`}>
                        {att.passed ? 'Passed' : 'Needs Review'}
                      </span>
                    </td>
                    <td>{formatDate(att.submitted_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Assignment Submission Records</h2>
        {submissions.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No assignment submissions yet. <Link to="/assignments">View Assignments</Link>.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Assignment</th>
                  <th>Uploaded File</th>
                  <th>Size</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub.id}>
                    <td style={{ fontWeight: 600 }}>{sub.assignments?.title || 'Assignment'}</td>
                    <td>{sub.file_name}</td>
                    <td>{formatBytes(sub.file_size_bytes)}</td>
                    <td>
                      <span className={`badge ${sub.status === 'late' ? 'badge-warning' : 'badge-success'}`}>
                        {sub.status.toUpperCase()}
                      </span>
                    </td>
                    <td>{formatDate(sub.submitted_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Completed Lessons</h2>
        {completedLessons.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No lessons marked as completed yet. <Link to="/courses">Browse Courses</Link>.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Lesson</th>
                  <th>Estimated Time</th>
                  <th>Completed On</th>
                </tr>
              </thead>
              <tbody>
                {lessons
                  .filter((l) => completedLessonMap.has(l.id))
                  .map((lesson) => {
                    const prog = completedLessonMap.get(lesson.id);
                    return (
                      <tr key={lesson.id}>
                        <td style={{ fontWeight: 600 }}>
                          <Link to={`/lessons/${lesson.id}`}>{lesson.title}</Link>
                        </td>
                        <td>{lesson.estimated_minutes} mins</td>
                        <td>{formatDate(prog?.completed_at ?? null)}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
