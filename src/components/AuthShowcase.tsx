import React from 'react';
import { BookOpen, ClipboardCheck, ShieldCheck } from 'lucide-react';

export const AuthShowcase: React.FC = () => {
  return (
    <div className="auth-showcase">
      <svg
        className="auth-showcase-waves"
        viewBox="0 0 600 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="520" cy="140" r="190" stroke="white" strokeWidth="2" strokeDasharray="8 8" />
        <circle cx="520" cy="140" r="130" stroke="#F59E0B" strokeWidth="2" />
        <path
          d="M0 580 C 160 510, 320 650, 600 540"
          stroke="white"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M0 640 C 180 570, 340 700, 600 600"
          stroke="white"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M0 700 C 200 640, 380 760, 600 660"
          stroke="white"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>

      <div className="auth-showcase-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
          <img
            src="/aralyn-logo.png"
            alt="ARALYN Logo"
            style={{ width: '48px', height: '48px', objectFit: 'contain' }}
          />
          <div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '0.02em' }}>
              ARALYN
            </div>
            <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>
              Systems Integration &amp; Architecture 1
            </div>
          </div>
        </div>

        <h2 style={{ fontSize: '2rem', lineHeight: 1.15, margin: '0 0 12px', fontWeight: 800 }}>
          Your centralized hub for lessons, quizzes, and academic progress.
        </h2>
        <p style={{ margin: 0, opacity: 0.9, fontSize: '0.98rem', lineHeight: 1.6 }}>
          Access structured course modules, preview learning materials, and submit assignments securely in one integrated portal.
        </p>

        <div className="auth-feature-list">
          <div className="auth-feature-item">
            <BookOpen size={20} color="#F59E0B" />
            <span>Interactive Lessons &amp; PDF/PowerPoint Materials</span>
          </div>
          <div className="auth-feature-item">
            <ClipboardCheck size={20} color="#F59E0B" />
            <span>Auto-Graded Quizzes with Instant Feedback</span>
          </div>
          <div className="auth-feature-item">
            <ShieldCheck size={20} color="#F59E0B" />
            <span>Private Assignment Uploads &amp; Real-Time Tracking</span>
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', zIndex: 2, fontSize: '0.82rem', opacity: 0.8 }}>
        ARALYN Learning Management System
      </div>
    </div>
  );
};
