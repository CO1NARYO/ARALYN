import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  fetchQuizAttempts,
  fetchQuizById,
  fetchQuizQuestions,
  formatDate,
  submitQuizAttempt,
} from '../services/lmsService';
import type { Quiz, QuizAttempt, QuizQuestionPublic, QuizSubmissionResult } from '../types/lms';

export const QuizPage: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestionPublic[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizSubmissionResult | null>(null);

  useEffect(() => {
    if (!quizId || !user) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [q, qs, att] = await Promise.all([
          fetchQuizById(quizId!),
          fetchQuizQuestions(quizId!),
          fetchQuizAttempts(user!.id, quizId!),
        ]);
        if (!active) return;
        setQuiz(q);
        setQuestions(qs);
        setAttempts(att);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load quiz.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [quizId, user, showToast]);

  if (loading) {
    return (
      <div className="skeleton-card" style={{ height: '240px' }}>
        <div className="skeleton skeleton-line sm" />
        <div className="skeleton skeleton-line lg" />
        <div className="skeleton skeleton-line" />
      </div>
    );
  }
  if (!quiz) return <div className="card">Activity not found.</div>;

  const attemptsRemaining = Math.max(0, quiz.max_attempts - attempts.length);
  const answeredCount = questions.filter((q) => (answers[q.id] ?? '').trim().length > 0).length;
  const progressPct = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (!quizId || submitting) return;
    setSubmitting(true);
    try {
      const graded = await submitQuizAttempt(quizId, answers);
      setResult(graded);
      setConfirming(false);
      const updatedAttempts = await fetchQuizAttempts(user!.id, quizId);
      setAttempts(updatedAttempts);
      showToast('Quiz submitted and graded!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToQuestion = (questionId: string) => {
    const el = document.getElementById(`quiz-q-${questionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div>
      <Link to="/activities" className="btn btn-secondary btn-sm" style={{ marginBottom: '16px' }}>
        <ArrowLeft size={15} />
        <span>Back to Activities</span>
      </Link>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span className="badge badge-primary">
              {quiz.courses ? `${quiz.courses.code} • ` : ''}
              {quiz.activity_type.replace('_', ' ').toUpperCase()}
            </span>
            <h1 className="page-title" style={{ marginTop: '8px' }}>
              {quiz.title}
            </h1>
            <p className="page-subtitle">{quiz.instructions}</p>
          </div>

          <div style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <div>
              Total Questions: <strong>{questions.length}</strong>
            </div>
            <div>
              Passing Score: <strong>{quiz.passing_score}%</strong>
            </div>
            <div>
              Attempts Remaining: <strong>{attemptsRemaining}</strong>
            </div>
          </div>
        </div>
      </div>

      {result && (
        <div className="card" style={{ marginBottom: '24px', borderColor: result.passed ? 'var(--success)' : 'var(--warning)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Activity Result</h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Submitted: {formatDate(result.submitted_at)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                {result.score} / {result.max_score} ({result.percentage}%)
              </div>
              <span className={`badge ${result.passed ? 'badge-success' : 'badge-warning'}`}>
                {result.passed ? 'PASSED' : 'NEEDS REVIEW'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {result.feedback.map((item, idx) => (
              <div
                key={item.question_id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: item.is_correct ? 'var(--success-bg)' : 'var(--danger-bg)',
                  border: `1px solid ${item.is_correct ? '#a7f3d0' : '#fecaca'}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                  {item.is_correct ? (
                    <CheckCircle2 size={17} color="#047857" />
                  ) : (
                    <AlertCircle size={17} color="#b91c1c" />
                  )}
                  <span>
                    Q{idx + 1}. {item.question_text}
                  </span>
                </div>
                <div style={{ fontSize: '0.86rem', marginTop: '6px' }}>
                  Your answer: <strong>{item.student_answer || '(No answer)'}</strong> • Correct answer:{' '}
                  <strong>{item.correct_answer}</strong> ({item.points_earned}/{item.points_possible} pt)
                </div>
                {item.explanation && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {item.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {!result && attemptsRemaining === 0 && attempts.length > 0 && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <div className="alert alert-info" style={{ marginBottom: '12px' }}>
            You have completed all allowed attempts ({quiz.max_attempts}) for this activity.
          </div>
          <h3 style={{ margin: '0 0 10px' }}>Your Recorded Attempt</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
            <div>
              <strong>Score: {attempts[0].score} / {attempts[0].max_score}</strong> ({attempts[0].percentage}%)
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Submitted {formatDate(attempts[0].submitted_at)}
              </div>
            </div>
            <span className={`badge ${attempts[0].passed ? 'badge-success' : 'badge-warning'}`}>
              {attempts[0].passed ? 'Passed' : 'Completed'}
            </span>
          </div>
        </div>
      )}

      {!result && attemptsRemaining > 0 && (
        <>
          <div className="quiz-sticky-bar">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '0.86rem', fontWeight: 600 }}>
              <span>Quiz Progress</span>
              <span>
                {answeredCount} / {questions.length} answered ({progressPct}%)
              </span>
            </div>
            <div className="progress-track" style={{ height: '7px' }}>
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="quiz-pill-row">
              {questions.map((q, idx) => {
                const isDone = (answers[q.id] ?? '').trim().length > 0;
                return (
                  <button
                    key={q.id}
                    type="button"
                    className={`quiz-pill ${isDone ? 'answered' : ''}`}
                    onClick={() => scrollToQuestion(q.id)}
                    title={`Jump to Question ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {questions.map((q, idx) => (
              <div key={q.id} id={`quiz-q-${q.id}`} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--brand-navy)' }}>Question {idx + 1}</span>
                  <span className="badge badge-neutral">{q.points} pt</span>
                </div>

                <p style={{ margin: '0 0 14px', fontWeight: 500, fontSize: '1rem' }}>{q.question_text}</p>

                {(q.question_type === 'multiple_choice' || q.question_type === 'true_false') && (
                  <div>
                    {(q.question_type === 'true_false' && q.options.length === 0
                      ? ['True', 'False']
                      : q.options
                    ).map((opt) => {
                      const selected = answers[q.id] === opt;
                      return (
                        <label key={opt} className={`quiz-option ${selected ? 'selected' : ''}`}>
                          <input
                            type="radio"
                            name={`question-${q.id}`}
                            value={opt}
                            checked={selected}
                            onChange={() => handleAnswerChange(q.id, opt)}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {q.question_type === 'identification' && (
                  <div>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Type your answer here..."
                      value={answers[q.id] ?? ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    />
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                      Leading/trailing spaces and capitalization are ignored automatically.
                    </div>
                  </div>
                )}
              </div>
            ))}

            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Answered <strong>{answeredCount}</strong> of <strong>{questions.length}</strong> questions
              </div>

              {!confirming ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setConfirming(true)}
                  disabled={questions.length === 0}
                >
                  <Send size={16} />
                  <span>Submit Answers</span>
                </button>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Confirm final submission?</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setConfirming(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? 'Grading...' : 'Yes, Submit Now'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
