import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock, Maximize2, Minimize2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  fetchLearningMaterials,
  fetchLessonById,
  fetchLessonProgress,
  fetchModulesWithLessons,
  setLessonCompletion,
} from '../services/lmsService';
import { LessonRenderer } from '../components/LessonRenderer';
import { MaterialActionCard } from '../components/MaterialActionCard';
import type { LearningMaterial, Lesson } from '../types/lms';

export const LessonPage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [orderedLessons, setOrderedLessons] = useState<Lesson[]>([]);
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  useEffect(() => {
    if (!lessonId || !user) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [l, ml, mats, prog] = await Promise.all([
          fetchLessonById(lessonId!),
          fetchModulesWithLessons(),
          fetchLearningMaterials({ lessonId }),
          fetchLessonProgress(user!.id),
        ]);
        if (!active) return;
        setLesson(l);
        setMaterials(mats);
        if (l) {
          const currentMod = ml.modules.find((m) => m.id === l.module_id);
          if (currentMod) {
            const courseModIds = new Set(
              ml.modules.filter((m) => m.course_id === currentMod.course_id).map((m) => m.id)
            );
            const courseModsSorted = ml.modules
              .filter((m) => courseModIds.has(m.id))
              .sort((a, b) => a.sort_order - b.sort_order);
            const flatLessons: Lesson[] = [];
            courseModsSorted.forEach((m) => {
              const modLessons = ml.lessons
                .filter((item) => item.module_id === m.id)
                .sort((a, b) => a.sort_order - b.sort_order);
              flatLessons.push(...modLessons);
            });
            setOrderedLessons(flatLessons);
          }
        }
        const match = prog.find((p) => p.lesson_id === lessonId);
        setIsCompleted(Boolean(match?.is_completed));
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load lesson.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [lessonId, user, showToast]);

  const handleToggleComplete = async () => {
    if (!user || !lesson) return;
    setSaving(true);
    try {
      const nextState = !isCompleted;
      await setLessonCompletion(user.id, lesson.id, nextState);
      setIsCompleted(nextState);
      showToast(
        nextState ? 'Lesson marked as completed!' : 'Lesson marked as incomplete.',
        nextState ? 'success' : 'info'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update progress.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="lesson-reader-container">
        <div className="skeleton-card" style={{ height: '320px' }}>
          <div className="skeleton skeleton-line sm" />
          <div className="skeleton skeleton-line lg" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line" />
        </div>
      </div>
    );
  }
  if (!lesson) return <div className="card">Lesson not found.</div>;

  const currentIdx = orderedLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? orderedLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < orderedLessons.length - 1 ? orderedLessons[currentIdx + 1] : null;

  const readerContent = (
    <div className="lesson-reader-container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <Link to="/courses" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} />
          <span>Back to Courses</span>
        </Link>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setFocusMode((f) => !f)}
          >
            {focusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            <span>{focusMode ? 'Exit Focus Mode' : 'Focus Mode'}</span>
          </button>

          <button
            type="button"
            className={`btn btn-sm ${isCompleted ? 'btn-success' : 'btn-primary'}`}
            disabled={saving}
            onClick={handleToggleComplete}
          >
            {isCompleted ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            <span>{saving ? 'Saving...' : isCompleted ? 'Completed' : 'Mark as Completed'}</span>
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '8px',
            color: 'var(--text-muted)',
            fontSize: '0.84rem',
          }}
        >
          <Clock size={15} />
          <span>Estimated reading time: {lesson.estimated_minutes} minutes</span>
        </div>
        <h1 className="page-title" style={{ marginBottom: '8px' }}>
          {lesson.title}
        </h1>
        {lesson.summary && (
          <p
            style={{
              margin: '0 0 20px',
              color: 'var(--text-secondary)',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '16px',
            }}
          >
            {lesson.summary}
          </p>
        )}

        <LessonRenderer content={lesson.content} />
      </div>

      {materials.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.12rem', marginBottom: '12px' }}>Attached Learning Materials</h2>
          <div className="cards-grid">
            {materials.map((m) => (
              <MaterialActionCard key={m.id} material={m} />
            ))}
          </div>
        </div>
      )}

      {(prevLesson || nextLesson) && (
        <div className="lesson-nav-footer">
          {prevLesson ? (
            <Link to={`/lessons/${prevLesson.id}`} className="btn btn-secondary">
              <ArrowLeft size={16} />
              <span>Previous: {prevLesson.title}</span>
            </Link>
          ) : (
            <div />
          )}

          {nextLesson && (
            <Link to={`/lessons/${nextLesson.id}`} className="btn btn-primary">
              <span>Next: {nextLesson.title}</span>
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      )}
    </div>
  );

  if (focusMode) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 55,
          background: 'var(--bg-page)',
          overflowY: 'auto',
          padding: '28px 20px',
        }}
      >
        {readerContent}
      </div>
    );
  }

  return readerContent;
};
