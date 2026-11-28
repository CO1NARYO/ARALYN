import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { fetchAssignments, fetchAssignmentSubmissions, formatDate } from '../services/lmsService';
import type { Assignment, AssignmentSubmission } from '../types/lms';

export const AssignmentsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    Promise.all([fetchAssignments(), fetchAssignmentSubmissions(user.id)])
      .then(([a, s]) => {
        if (!active) return;
        setAssignments(a);
        setSubmissions(s);
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to load assignments.', 'error');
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
          <h1 className="page-title">Assignments</h1>
          <p className="page-subtitle">View instructions, due dates, and upload your assignment files</p>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading assignments...</div>
      ) : assignments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <UploadCloud size={36} style={{ margin: '0 auto 10px', color: 'var(--text-muted)' }} />
          <div style={{ fontWeight: 600 }}>No assignments available yet</div>
        </div>
      ) : (
        <div className="cards-grid">
          {assignments.map((assignment) => {
            const subList = submissions.filter((s) => s.assignment_id === assignment.id);
            const latest = subList[0];

            return (
              <div
                key={assignment.id}
                className="card card-hover"
                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-primary">
                    {assignment.courses ? assignment.courses.code : 'Course'}
                  </span>
                  {latest ? (
                    <span className={`badge ${latest.status === 'late' ? 'badge-warning' : 'badge-success'}`}>
                      <CheckCircle2 size={12} /> {latest.status.toUpperCase()}
                    </span>
                  ) : (
                    <span className="badge badge-neutral">Not Submitted</span>
                  )}
                </div>

                <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{assignment.title}</h2>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', flex: 1 }}>
                  {assignment.instructions}
                </p>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <div>Due: {formatDate(assignment.due_date)}</div>
                  <div>
                    Allowed: {assignment.allowed_extensions.map((e) => `.${e}`).join(', ')} (Max{' '}
                    {assignment.max_file_size_mb} MB)
                  </div>
                </div>

                <Link to={`/assignments/${assignment.id}`} className="btn btn-primary btn-sm">
                  <span>{latest ? 'View / Resubmit' : 'Submit Assignment'}</span>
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
