import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileUp, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  fetchAssignmentById,
  fetchAssignmentSubmissions,
  formatBytes,
  formatDate,
  getSubmissionDownloadUrl,
  submitAssignmentFile,
  validateAssignmentFile,
} from '../services/lmsService';
import type { Assignment, AssignmentSubmission } from '../types/lms';

export const AssignmentSubmissionPage: React.FC = () => {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!assignmentId || !user) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [a, s] = await Promise.all([
          fetchAssignmentById(assignmentId!),
          fetchAssignmentSubmissions(user!.id, assignmentId!),
        ]);
        if (!active) return;
        setAssignment(a);
        setSubmissions(s);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load assignment.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [assignmentId, user, showToast]);

  if (loading) return <div className="card">Loading assignment...</div>;
  if (!assignment) return <div className="card">Assignment not found.</div>;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const err = validateAssignmentFile(file, assignment);
    if (err) {
      setFileError(err);
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedFile) {
      setFileError('Please select a valid file to upload.');
      return;
    }

    setUploading(true);
    setFileError(null);
    try {
      const created = await submitAssignmentFile({
        assignment,
        studentId: user.id,
        file: selectedFile,
        notes,
      });
      setSubmissions((prev) => [created, ...prev]);
      setSelectedFile(null);
      setNotes('');
      showToast('Assignment submitted successfully!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setFileError(msg);
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadOwn = async (sub: AssignmentSubmission) => {
    try {
      const url = await getSubmissionDownloadUrl(sub.file_path);
      const a = document.createElement('a');
      a.href = url;
      a.download = sub.file_name;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Download failed.', 'error');
    }
  };

  return (
    <div>
      <Link to="/assignments" className="btn btn-secondary btn-sm" style={{ marginBottom: '16px' }}>
        <ArrowLeft size={15} />
        <span>Back to Assignments</span>
      </Link>

      <div className="card" style={{ marginBottom: '20px' }}>
        <span className="badge badge-primary">
          {assignment.courses ? `${assignment.courses.code} – ${assignment.courses.title}` : 'Assignment'}
        </span>
        <h1 className="page-title" style={{ marginTop: '8px' }}>
          {assignment.title}
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>{assignment.instructions}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <span>
            Due Date: <strong>{formatDate(assignment.due_date)}</strong>
          </span>
          <span>
            Allowed Formats: <strong>{assignment.allowed_extensions.map((e) => `.${e}`).join(', ')}</strong>
          </span>
          <span>
            Max Size: <strong>{assignment.max_file_size_mb} MB</strong>
          </span>
          <span>
            Max Score: <strong>{assignment.max_score} pts</strong>
          </span>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.12rem' }}>Upload Submission</h2>
          {fileError && <div className="alert alert-error">{fileError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="assignment-file" className="form-label">
                Select File
              </label>
              <input
                id="assignment-file"
                type="file"
                className="form-input"
                accept={assignment.allowed_extensions.map((e) => `.${e}`).join(',')}
                onChange={handleFileChange}
              />
              {selectedFile && (
                <div style={{ marginTop: '8px', fontSize: '0.84rem', color: 'var(--brand-navy)' }}>
                  Selected: <strong>{selectedFile.name}</strong> ({formatBytes(selectedFile.size)})
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="assignment-notes" className="form-label">
                Submission Notes (Optional)
              </label>
              <textarea
                id="assignment-notes"
                className="form-textarea"
                rows={3}
                placeholder="Add any comments for your submission..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={uploading || !selectedFile}>
              <FileUp size={16} />
              <span>{uploading ? 'Uploading...' : 'Submit Assignment'}</span>
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.12rem' }}>Submission History</h2>
          {submissions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              You have not submitted any files for this assignment yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                      <CheckCircle2 size={16} color="var(--success)" />
                      <span>{sub.file_name}</span>
                    </div>
                    <span className={`badge ${sub.status === 'late' ? 'badge-warning' : 'badge-success'}`}>
                      {sub.status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {formatBytes(sub.file_size_bytes)} • Submitted {formatDate(sub.submitted_at)}
                  </div>
                  {sub.notes && (
                    <div style={{ fontSize: '0.84rem', marginTop: '6px', color: 'var(--text-secondary)' }}>
                      Note: {sub.notes}
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: '8px' }}
                    onClick={() => handleDownloadOwn(sub)}
                  >
                    <Download size={14} />
                    <span>Download File</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
