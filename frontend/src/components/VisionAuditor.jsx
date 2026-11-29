import React, { useState } from 'react';
import { Eye, Upload, Sparkles, CheckCircle2, AlertCircle, Image as ImageIcon } from 'lucide-react';

export default function VisionAuditor() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [auditResult, setAuditResult] = useState(null);

  // Pre-configured sample scenarios for instant one-click testing
  const sampleScenarios = [
    {
      title: '🪟 Balcony Sliding Window Gaps',
      desc: 'Inspect window sashes and frames for smoke infiltration leaks',
      prompt: 'Check the weatherstripping and seal integrity of this window frame against outdoor winter smog.'
    },
    {
      title: '💨 Air Filter Saturation Audit',
      desc: 'Check filter discoloration and remaining lifespan',
      prompt: 'Evaluate the dust loading and particulate saturation on this HEPA/MERV filter. Does it need replacement or vacuuming?'
    },
    {
      title: '🏙️ Outdoor Skyline Smog Visibility',
      desc: 'Assess visual haze and outdoor particulate density',
      prompt: 'Assess the visual opacity, contrast degradation, and estimated ground inversion severity in this outdoor view.'
    }
  ];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setAuditResult(null);
    }
  };

  const handleSelectSample = (sample) => {
    setPrompt(sample.prompt);
    // Create an artificial SVG-based image data blob for testing
    const svgData = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#1e293b"/>
      <rect x="40" y="40" width="320" height="220" fill="#0f172a" stroke="#06b6d4" stroke-width="4"/>
      <line x1="200" y1="40" x2="200" y2="260" stroke="#06b6d4" stroke-width="2"/>
      <line x1="40" y1="150" x2="360" y2="150" stroke="#06b6d4" stroke-width="2"/>
      <circle cx="200" cy="150" r="30" fill="#f43f5e" opacity="0.4"/>
      <text x="200" y="285" fill="#94a3b8" font-size="14" text-anchor="middle">${sample.title}</text>
    </svg>`;
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const file = new File([blob], 'sample.svg', { type: 'image/svg+xml' });
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(blob));
    setAuditResult(null);
  };

  const runAudit = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setAuditResult(null);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('prompt', prompt);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/vision/audit', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      setAuditResult(data);
    } catch (err) {
      console.error('Vision audit failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Intro */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Eye size={22} color="#a855f7" />
            Multimodal Vision IAQ & Smog Auditor
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
            Upload a photo of your window seals, air purifier filter, or outdoor sky for instant GenAI diagnostic inspection.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Left: Upload & Inspection Control */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc', marginBottom: '8px', display: 'block' }}>
              Upload Photo for Inspection:
            </label>
            <div style={{
              border: '2px dashed rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              padding: '24px',
              textAlign: 'center',
              background: 'rgba(0, 0, 0, 0.2)',
              cursor: 'pointer'
            }}>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                id="vision-upload"
              />
              <label htmlFor="vision-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <Upload size={32} color="#a855f7" />
                <span style={{ fontSize: '0.9rem', color: '#cbd5e1', fontWeight: 600 }}>
                  {selectedFile ? selectedFile.name : 'Click or Drag & Drop Photo Here'}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Supports PNG, JPG, WebP, SVG
                </span>
              </label>
            </div>
          </div>

          {/* Sample preset buttons */}
          <div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '8px' }}>
              Or choose a sample scenario:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {sampleScenarios.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSample(s)}
                  className="btn-secondary"
                  style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '10px 14px' }}
                >
                  <span style={{ fontWeight: 600, color: '#f8fafc', fontSize: '0.85rem' }}>{s.title}</span>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{s.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Optional prompt */}
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc', marginBottom: '6px', display: 'block' }}>
              Specific Inspection Focus:
            </label>
            <input
              type="text"
              placeholder="e.g. Check if this gap can be sealed with weatherstrip"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: '#ffffff',
                fontSize: '0.85rem',
                outline: 'none'
              }}
            />
          </div>

          <button
            onClick={runAudit}
            disabled={!selectedFile || loading}
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)' }}
          >
            <Sparkles size={16} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? 'Analyzing with Gemini Vision...' : 'Run Vision Diagnostic'}</span>
          </button>
        </div>

        {/* Right: Preview & AI Findings */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ImageIcon size={18} color="#a855f7" /> Image & AI Findings
          </h4>

          {previewUrl ? (
            <div style={{
              maxHeight: '220px',
              borderRadius: '12px',
              overflow: 'hidden',
              background: 'rgba(0, 0, 0, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <img src={previewUrl} alt="Inspection target" style={{ maxHeight: '220px', maxWidth: '100%', objectFit: 'contain' }} />
            </div>
          ) : (
            <div style={{
              height: '140px',
              borderRadius: '12px',
              background: 'rgba(0, 0, 0, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748b',
              fontSize: '0.85rem'
            }}>
              No image selected yet
            </div>
          )}

          {loading && (
            <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
              <Sparkles size={24} className="animate-spin" color="#a855f7" style={{ margin: '0 auto 8px' }} />
              <div>Analyzing visual edges, filter discoloration, and draft points...</div>
            </div>
          )}

          {auditResult && !loading && (
            <div style={{
              background: 'rgba(0, 0, 0, 0.35)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              borderRadius: '12px',
              padding: '18px',
              fontSize: '0.85rem',
              color: '#e2e8f0',
              lineHeight: 1.6,
              overflowY: 'auto',
              maxHeight: '340px',
              whiteSpace: 'pre-wrap'
            }}>
              {auditResult.analysis}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
