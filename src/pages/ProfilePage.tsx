import React, { useEffect, useState } from 'react';
import { Save, UserCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export const ProfilePage: React.FC = () => {
  const { user, profile, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [program, setProgram] = useState('');
  const [yearLevel, setYearLevel] = useState(3);
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setStudentNumber(profile.student_number || '');
      setProgram(profile.program);
      setYearLevel(profile.year_level);
      setBio(profile.bio || '');
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }

    setSaving(true);
    const { error } = await updateProfile({
      full_name: fullName,
      student_number: studentNumber,
      program,
      year_level: yearLevel,
      bio,
    });
    setSaving(false);

    if (error) {
      showToast(error, 'error');
      return;
    }
    showToast('Profile updated successfully.', 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Profile</h1>
          <p className="page-subtitle">Manage your academic account information</p>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.12rem' }}>Edit Profile Details</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="prof-name" className="form-label">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                className="form-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label htmlFor="prof-id" className="form-label">
                  Student Number
                </label>
                <input
                  id="prof-id"
                  type="text"
                  className="form-input"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-year" className="form-label">
                  Year Level
                </label>
                <select
                  id="prof-year"
                  className="form-select"
                  value={yearLevel}
                  onChange={(e) => setYearLevel(Number(e.target.value))}
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                  <option value={4}>4th Year</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="prof-program" className="form-label">
                Academic Program
              </label>
              <input
                id="prof-program"
                type="text"
                className="form-input"
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-bio" className="form-label">
                Short Bio
              </label>
              <textarea
                id="prof-bio"
                className="form-textarea"
                rows={3}
                placeholder="Tell us about your learning goals..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </form>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div className="stat-icon">
              <UserCircle size={26} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.08rem' }}>{profile?.full_name || 'Student'}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {user?.email}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Role: </span>
              <span className="badge badge-primary">{(profile?.role || 'student').toUpperCase()}</span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Student Number: </span>
              <strong>{profile?.student_number || 'Not set'}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Program: </span>
              <strong>{profile?.program || 'BS Information Technology'}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Year Level: </span>
              <strong>Year {profile?.year_level || 3}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
