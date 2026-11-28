import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, ArrowRight, CheckCircle2, Layers, Code2, Database } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  enrollInCourse,
  fetchCourses,
  fetchEnrollments,
  fetchLessonProgress,
  fetchModulesWithLessons,
} from '../services/lmsService';
import type { Course, Enrollment, Lesson, LessonProgress, Module } from '../types/lms';

const COURSE_THEMES = [
  'linear-gradient(135deg, #0D5480 0%, #0B9EC4 100%)',
  'linear-gradient(135deg, #1E3A8A 0%, #0284C7 100%)',
  'linear-gradient(135deg, #0F766E 0%, #0B9EC4 100%)',
];

function getCourseVisual(code: string) {
  const hash = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const gradient = COURSE_THEMES[hash % COURSE_THEMES.length];
  const upper = code.toUpperCase();
  if (upper.includes('WEB')) return { gradient, Icon: Code2 };
  if (upper.includes('DB')) return { gradient, Icon: Database };
  if (upper.includes('SIA')) return { gradient, Icon: Layers };
  return { gradient, Icon: BookOpen };
}

export const CoursesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [c, e, ml, lp] = await Promise.all([
          fetchCourses(),
          fetchEnrollments(user!.id),
          fetchModulesWithLessons(),
          fetchLessonProgress(user!.id),
        ]);
        if (!active) return;
        setCourses(c);
        setEnrollments(e);
        setModules(ml.modules);
        setLessons(ml.lessons);
        setProgress(lp);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load courses.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user, showToast]);

  const enrolledSet = new Set(enrollments.map((e) => e.course_id));
  const completedLessonSet = new Set(progress.filter((p) => p.is_completed).map((p) => p.lesson_id));

  const handleEnroll = async (courseId: string) => {
    if (!user) return;
    setEnrollingId(courseId);
    try {
      await enrollInCourse(user.id, courseId);
      const updated = await fetchEnrollments(user.id);
      setEnrollments(updated);
      showToast('Enrolled in course successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Enrollment failed.', 'error');
    } finally {
      setEnrollingId(null);
    }
  };

  const filtered = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Courses</h1>
          <p className="page-subtitle">Explore available subjects, modules, and text-based lessons</p>
        </div>

        <div style={{ position: 'relative', minWidth: '260px' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            type="search"
            className="form-input"
            style={{ paddingLeft: '36px' }}
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="cards-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card" style={{ height: '240px' }}>
              <div className="skeleton skeleton-line lg" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line sm" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <BookOpen size={36} style={{ margin: '0 auto 10px', color: 'var(--text-muted)' }} />
          <div style={{ fontWeight: 600 }}>No courses match your search</div>
        </div>
      ) : (
        <div className="cards-grid">
          {filtered.map((course) => {
            const courseModules = modules.filter((m) => m.course_id === course.id);
            const courseModuleIds = new Set(courseModules.map((m) => m.id));
            const courseLessons = lessons.filter((l) => courseModuleIds.has(l.module_id));
            const completedCount = courseLessons.filter((l) => completedLessonSet.has(l.id)).length;
            const pct = courseLessons.length > 0 ? Math.round((completedCount / courseLessons.length) * 100) : 0;
            const isEnrolled = enrolledSet.has(course.id);
            const { gradient, Icon } = getCourseVisual(course.code);

            return (
              <div key={course.id} className="card card-hover course-card">
                <div className="course-card-banner" style={{ background: gradient }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: 'rgba(255, 255, 255, 0.18)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={20} color="#FFFFFF" />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.03em' }}>
                      {course.code}
                    </span>
                  </div>
                  {isEnrolled && (
                    <span
                      className="badge"
                      style={{ background: 'rgba(255, 255, 255, 0.2)', color: '#FFFFFF' }}
                    >
                      <CheckCircle2 size={12} /> Enrolled
                    </span>
                  )}
                </div>

                <div className="course-card-body">
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{course.title}</h2>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="badge badge-neutral">{courseModules.length} module(s)</span>
                      <span className="badge badge-neutral">{courseLessons.length} lesson(s)</span>
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', flex: 1 }}>
                    {course.description}
                  </p>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '5px', fontWeight: 600 }}>
                      <span>Lesson Progress</span>
                      <span>
                        {completedCount}/{courseLessons.length} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-track" style={{ height: '8px' }}>
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Link to={`/courses/${course.id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                      <span>Open Course</span>
                      <ArrowRight size={15} />
                    </Link>
                    {!isEnrolled && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={enrollingId === course.id}
                        onClick={() => handleEnroll(course.id)}
                      >
                        {enrollingId === course.id ? 'Enrolling...' : 'Enroll'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
