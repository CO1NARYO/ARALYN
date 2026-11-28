import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { AuthShowcase } from '../components/AuthShowcase';

export const RegisterPage: React.FC = () => {
  const { user, signUp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [program, setProgram] = useState('BS Information Technology');
  const [yearLevel, setYearLevel] = useState(3);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = (): string | null => {
    if (fullName.trim().length < 2) return 'Please enter your full name (at least 2 characters).';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 8) return 'Password must be at least 8 characters long.';
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return 'Password must contain at least one letter and one number.';
    }
    if (password !== confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const validationError = validate();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp({
      email,
      password,
      fullName,
      studentNumber,
      program,
      yearLevel,
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error);
      return;
    }

    if (needsEmailConfirmation) {
      setInfoMsg(
        'Registration successful! Please check your email inbox to confirm your account before signing in.'
      );
      return;
    }

    showToast('Account created! Welcome to ARALYN.', 'success');
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="auth-split">
      <AuthShowcase />

      <div className="auth-form-pane">
        <div className="auth-card" style={{ maxWidth: '500px' }}>
          <div className="auth-brand">
            <img src="/aralyn-logo.png" alt="ARALYN Logo" className="auth-logo" />
            <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--brand-navy)' }}>
              Create Student Account
            </h1>
            <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Join ARALYN Learning Management System
            </p>
          </div>

          {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
          {infoMsg && <div className="alert alert-success">{infoMsg}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                className="form-input"
                placeholder="Juan Dela Cruz"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label htmlFor="reg-student-no" className="form-label">
                  Student Number
                </label>
                <input
                  id="reg-student-no"
                  type="text"
                  className="form-input"
                  placeholder="2023-00123"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-year" className="form-label">
                  Year Level
                </label>
                <select
                  id="reg-year"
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
              <label htmlFor="reg-program" className="form-label">
                Academic Program
              </label>
              <input
                id="reg-program"
                type="text"
                className="form-input"
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                className="form-input"
                placeholder="student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  className="form-input"
                  placeholder="Min 8 chars, letter + number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-confirm" className="form-label">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  className="form-input"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '8px' }}
              disabled={submitting}
            >
              <UserPlus size={18} />
              <span>{submitting ? 'Creating Account...' : 'Register'}</span>
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
