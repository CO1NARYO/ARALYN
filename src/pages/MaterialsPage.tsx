import React, { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { fetchLearningMaterials } from '../services/lmsService';
import { MaterialActionCard } from '../components/MaterialActionCard';
import { useToast } from '../contexts/ToastContext';
import type { LearningMaterial } from '../types/lms';

export const MaterialsPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [filter, setFilter] = useState<'all' | 'pdf' | 'ppt'>('all');

  useEffect(() => {
    let active = true;
    fetchLearningMaterials()
      .then((data) => {
        if (active) setMaterials(data);
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to load materials.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const filtered = materials.filter((m) => {
    if (filter === 'pdf') return m.material_type === 'pdf';
    if (filter === 'ppt') return m.material_type === 'ppt' || m.material_type === 'pptx';
    return true;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Learning Materials</h1>
          <p className="page-subtitle">Access PDF handouts and downloadable PowerPoint presentations</p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('all')}
          >
            All ({materials.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'pdf' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('pdf')}
          >
            PDFs
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'ppt' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('ppt')}
          >
            PowerPoint (.ppt/.pptx)
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading learning materials...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <FileText size={36} style={{ margin: '0 auto 10px', color: 'var(--text-muted)' }} />
          <div style={{ fontWeight: 600 }}>No learning materials found</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Materials uploaded to the Supabase Storage <code>learning-materials</code> bucket will appear here.
          </p>
        </div>
      ) : (
        <div className="cards-grid">
          {filtered.map((m) => (
            <MaterialActionCard key={m.id} material={m} />
          ))}
        </div>
      )}
    </div>
  );
};
