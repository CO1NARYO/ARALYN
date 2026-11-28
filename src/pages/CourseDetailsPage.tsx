import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Circle, ClipboardCheck, UploadCloud } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchAssignments,
  fetchCourseById,
  fetchLearningMaterials,
  fetchLessonProgress,
  fetchModulesWithLessons,
  fetchQuizzes,
} from '../services/lmsService';
import { MaterialActionCard } from '../components/MaterialActionCard';
import type {
  Assignment,
  Course,
  LearningMaterial,
  Lesson,
  LessonProgress,
  Module,
  Quiz,
} from '../types/lms';

export const CourseDetailsPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  useEffect(() => {
    if (!courseId || !user) return;
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [c, ml, lp, mat, q, a] = await Promise.all([
          fetchCourseById(courseId!),
          fetchModulesWithLessons(courseId),
          fetchLessonProgress(user!.id),
          fetchLearningMaterials({ courseId }),
          fetchQuizzes(courseId),
          fetchAssignments(courseId),
        ]);
        if (!active) return;
        setCourse(c);
        setModules(ml.modules);
        setLessons(ml.lessons);
        setProgress(lp);
        setMaterials(mat);
        setQuizzes(q);
        setAssignments(a);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load course details.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [courseId, user]);

  if (loading) return <div className="card">Loading course details...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!course) return <div className="card">Course not found.</div>;

  const completedSet = new Set(progress.filter((p) => p.is_completed).map((p) => p.lesson_id));

  return (
    <div>
      <Link to="/courses" className="btn btn-secondary btn-sm" style={{ marginBottom: '16px' }}>
        <ArrowLeft size={15} />
        <span>Back to Courses</span>
      </Link>

      <div className="card" style={{ marginBottom: '24px' }}>
        <span className="badge badge-primary">{course.code}</span>
        <h1 className="page-title" style={{ marginTop: '8px' }}>
          {course.title}
        </h1>
        <p className="page-subtitle">{course.description}</p>
        <div style={{ marginTop: '10px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Instructor: <strong>{course.instructor_name}</strong>
        </div>
      </div>

      <h2 style={{ fontSize: '1.15rem', marginBottom: '12px' }}>Modules &amp; Lessons</h2>
      {modules.length === 0 ? (
        <div className="card" style={{ marginBottom: '24px' }}>No modules published yet.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
          {modules.map((mod) => {
            const modLessons = lessons.filter((l) => l.module_id === mod.id);
            return (
              <div key={mod.id} className="card">
                <div style={{ fontWeight: 700, fontSize: '1.04rem', color: 'var(--brand-navy)' }}>
                  {mod.title}
                </div>
                {mod.description && (
                  <p style={{ margin: '4px 0 12px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {mod.description}
                  </p>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {modLessons.map((lesson) => {
                    const done = completedSet.has(lesson.id);
                    return (
                      <Link
                        key={lesson.id}
                        to={`/lessons/${lesson.id}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--bg-subtle)',
                          color: 'inherit',
                          textDecoration: 'none',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {done ? (
                            <CheckCircle2 size={18} color="var(--success)" />
                          ) : (
                            <Circle size={18} color="var(--text-muted)" />
                          )}
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{lesson.title}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {lesson.estimated_minutes} min read
                            </div>
                          </div>
                        </div>
                        <span className="btn btn-secondary btn-sm">
                          <BookOpen size={14} /> Read
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {materials.length > 0 && (
        <div style={{ marginBottom: '28px' }}>
          <h2 style={{ fontSize: '1.15rem', marginBottom: '12px' }}>Learning Materials</h2>
          <div className="cards-grid">
            {materials.map((m) => (
              <MaterialActionCard key={m.id} material={m} />
            ))}
          </div>
        </div>
      )}

      <div className="two-col-grid">
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', marginTop: 0 }}>Course Activities &amp; Quizzes</h2>
          {quizzes.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No quizzes for this course yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {quizzes.map((q) => (
                <Link
                  key={q.id}
                  to={`/activities/${q.id}`}
                  className="btn btn-secondary"
                  style={{ justifyContent: 'space-between' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ClipboardCheck size={16} />
                    {q.title}
                  </span>
                  <span className="badge badge-primary">{q.activity_type.replace('_', ' ')}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', marginTop: 0 }}>Course Assignments</h2>
          {assignments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No assignments for this course yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {assignments.map((a) => (
                <Link
                  key={a.id}
                  to={`/assignments/${a.id}`}
                  className="btn btn-secondary"
                  style={{ justifyContent: 'space-between' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <UploadCloud size={16} />
                    {a.title}
                  </span>
                  <span className="badge badge-neutral">Open</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
