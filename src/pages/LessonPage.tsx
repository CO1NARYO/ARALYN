import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  fetchLearningMaterials,
  fetchLessonById,
  fetchLessonProgress,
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
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!lessonId || !user) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [l, mats, prog] = await Promise.all([
          fetchLessonById(lessonId!),
          fetchLearningMaterials({ lessonId }),
          fetchLessonProgress(user!.id),
        ]);
        if (!active) return;
        setLesson(l);
        setMaterials(mats);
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

  if (loading) return <div className="card">Loading lesson...</div>;
  if (!lesson) return <div className="card">Lesson not found.</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <Link to="/courses" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} />
          <span>Back to Courses</span>
        </Link>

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

      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
          <Clock size={15} />
          <span>Estimated reading time: {lesson.estimated_minutes} minutes</span>
        </div>
        <h1 className="page-title" style={{ marginBottom: '8px' }}>
          {lesson.title}
        </h1>
        {lesson.summary && (
          <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
            {lesson.summary}
          </p>
        )}

        <LessonRenderer content={lesson.content} />
      </div>

      {materials.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1.12rem', marginBottom: '12px' }}>Attached Learning Materials</h2>
          <div className="cards-grid">
            {materials.map((m) => (
              <MaterialActionCard key={m.id} material={m} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
