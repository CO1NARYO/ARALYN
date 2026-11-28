import React, { useState } from 'react';
import { Download, Eye, FileText, Presentation, X } from 'lucide-react';
import type { LearningMaterial } from '../types/lms';
import { formatBytes, getMaterialSignedUrl } from '../services/lmsService';
import { useToast } from '../contexts/ToastContext';

interface MaterialActionCardProps {
  material: LearningMaterial;
}

export const MaterialActionCard: React.FC<MaterialActionCardProps> = ({ material }) => {
  const { showToast } = useToast();
  const [loadingUrl, setLoadingUrl] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const isPdf = material.material_type === 'pdf';
  const isPpt = material.material_type === 'ppt' || material.material_type === 'pptx';

  const handleOpen = async (mode: 'preview' | 'download') => {
    setLoadingUrl(true);
    try {
      const signedUrl = await getMaterialSignedUrl(material.file_path);
      if (mode === 'preview' && isPdf) {
        setPreviewUrl(signedUrl);
      } else {
        const a = document.createElement('a');
        a.href = signedUrl;
        a.download = material.file_name;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
        showToast(`Downloading ${material.file_name}`, 'success');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to access file.', 'error');
    } finally {
      setLoadingUrl(false);
    }
  };

  return (
    <>
      <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="stat-icon" style={{ width: '40px', height: '40px' }}>
              {isPpt ? <Presentation size={20} /> : <FileText size={20} />}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>{material.title}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {material.courses ? `${material.courses.code} • ` : ''}
                {material.file_name} • {formatBytes(material.file_size_bytes)}
              </div>
            </div>
          </div>
          <span className={`badge ${isPdf ? 'badge-danger' : 'badge-warning'}`}>
            {material.material_type.toUpperCase()}
          </span>
        </div>

        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', flex: 1 }}>
          {material.description || 'Course learning resource'}
        </p>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {isPdf && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={loadingUrl}
              onClick={() => handleOpen('preview')}
            >
              <Eye size={15} />
              <span>{loadingUrl ? 'Loading...' : 'Preview PDF'}</span>
            </button>
          )}
          <button
            type="button"
            className={`btn btn-sm ${isPpt ? 'btn-primary' : 'btn-secondary'}`}
            disabled={loadingUrl}
            onClick={() => handleOpen('download')}
          >
            <Download size={15} />
            <span>{loadingUrl ? 'Preparing...' : isPpt ? 'Download PowerPoint' : 'Download'}</span>
          </button>
        </div>
      </div>

      {previewUrl && (
        <div className="modal-backdrop" onClick={() => setPreviewUrl(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div style={{ fontWeight: 600 }}>{material.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{material.file_name}</div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPreviewUrl(null)}
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: 0, height: '75vh' }}>
              <iframe
                src={previewUrl}
                title={material.title}
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
