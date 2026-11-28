import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { fetchQuizAttempts, fetchQuizzes } from '../services/lmsService';
import type { Quiz, QuizAttempt } from '../types/lms';

const typeLabels: Record<string, string> = {
  multiple_choice: 'Multiple Choice',
  true_false: 'True or False',
  identification: 'Identification',
  mixed: 'Mixed Quiz',
};

export const ActivitiesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    Promise.all([fetchQuizzes(), fetchQuizAttempts(user.id)])
      .then(([q, a]) => {
        if (!active) return;
        setQuizzes(q);
        setAttempts(a);
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to load activities.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, showToast]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Learning Activities &amp; Quizzes</h1>
          <p className="page-subtitle">
            Complete Multiple-Choice, True/False, and Identification assessments with automatic grading
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading activities...</div>
      ) : quizzes.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <ClipboardCheck size={36} style={{ margin: '0 auto 10px', color: 'var(--text-muted)' }} />
          <div style={{ fontWeight: 600 }}>No activities available yet</div>
        </div>
      ) : (
        <div className="cards-grid">
          {quizzes.map((quiz) => {
            const quizAttempts = attempts.filter((a) => a.quiz_id === quiz.id);
            const latestAttempt = quizAttempts[0];
            const attemptsUsed = quizAttempts.length;
            const exhausted = attemptsUsed >= quiz.max_attempts;

            return (
              <div key={quiz.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-primary">{typeLabels[quiz.activity_type] || quiz.activity_type}</span>
                  {latestAttempt ? (
                    <span className={`badge ${latestAttempt.passed ? 'badge-success' : 'badge-warning'}`}>
                      <CheckCircle2 size={12} /> {latestAttempt.score}/{latestAttempt.max_score} ({latestAttempt.percentage}%)
                    </span>
                  ) : (
                    <span className="badge badge-neutral">Not Attempted</span>
                  )}
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {quiz.courses ? `${quiz.courses.code} – ${quiz.courses.title}` : ''}
                  </div>
                  <h2 style={{ margin: '4px 0 0', fontSize: '1.08rem' }}>{quiz.title}</h2>
                </div>

                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', flex: 1 }}>
                  {quiz.description}
                </p>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Passing: {quiz.passing_score}% • Attempts: {attemptsUsed} / {quiz.max_attempts}
                </div>

                <Link
                  to={`/activities/${quiz.id}`}
                  className={`btn btn-sm ${exhausted ? 'btn-secondary' : 'btn-primary'}`}
                >
                  <span>{exhausted ? 'View Result' : attemptsUsed > 0 ? 'Retake / View' : 'Start Activity'}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
