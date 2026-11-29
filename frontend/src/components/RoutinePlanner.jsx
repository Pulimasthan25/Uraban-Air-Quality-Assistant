import React, { useState, useEffect } from 'react';
import { Calendar, Clock, AlertTriangle, CheckCircle, Shield, Sparkles, RefreshCw, Heart } from 'lucide-react';

export default function RoutinePlanner({ selectedCity, aqiData }) {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [targetCategory, setTargetCategory] = useState('Asthma & Respiratory');

  const fetchRoutine = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/routine/structured?city=${selectedCity}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ focus_group: targetCategory })
      });
      const data = await res.json();
      setPlan(data);
    } catch (err) {
      console.error('Failed to fetch routine plan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutine();
  }, [selectedCity, targetCategory]);

  const categories = [
    { id: 'Asthma & Respiratory', label: '🫁 Asthma & Respiratory' },
    { id: 'Infants & Toddlers', label: '👶 Infants & Toddlers' },
    { id: 'Elderly (65+)', label: '👵 Elderly (65+)' },
    { id: 'General Family', label: '👨‍👩‍👦 General Family' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header and Filter Selector */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={22} color="#10b981" />
            Inversion-Aware Daily Routine Generator
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
            AI-optimized daily timetable factoring in thermal boundary layer shifts in <strong>{selectedCity}</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setTargetCategory(cat.id)}
              className={targetCategory === cat.id ? 'btn-primary' : 'btn-secondary'}
              style={{ fontSize: '0.8rem', padding: '8px 14px' }}
            >
              {cat.label}
            </button>
          ))}
          <button
            onClick={fetchRoutine}
            disabled={loading}
            className="btn-secondary"
            style={{ padding: '8px 12px' }}
            title="Refresh AI Schedule"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {loading && (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
          <Sparkles size={24} className="animate-spin" color="#10b981" style={{ margin: '0 auto 12px' }} />
          <div>Synthesizing structured daily schedule with Gemini Pydantic schema...</div>
        </div>
      )}

      {plan && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Advisory & Impact Banner */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #f59e0b' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fbbf24', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>
                <AlertTriangle size={16} /> Meteorological Smog Advisory
              </div>
              <p style={{ fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.5 }}>
                {plan.overall_advisory}
              </p>
            </div>

            <div className="glass-panel glass-panel-accent" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>
                <Sparkles size={16} /> Quantified Cumulative Benefit
              </div>
              <p style={{ fontSize: '0.85rem', color: '#f1f5f9', lineHeight: 1.5 }}>
                {plan.total_estimated_benefit}
              </p>
            </div>
          </div>

          {/* Precautions for Chosen Category */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Heart size={16} color="#f43f5e" /> Specific Safeguards for {targetCategory}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
              {plan.vulnerable_group_precautions.map((prec, i) => (
                <div key={i} style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.06)', fontSize: '0.85rem', color: '#cbd5e1' }}>
                  {prec}
                </div>
              ))}
            </div>
          </div>

          {/* Time Block Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {plan.timeline.map((item, idx) => {
              const isTrap = item.pollution_risk.toLowerCase().includes('inversion') || item.pollution_risk.toLowerCase().includes('severe');
              const isSafe = item.pollution_risk.toLowerCase().includes('solar') || item.pollution_risk.toLowerCase().includes('low');

              return (
                <div
                  key={idx}
                  className="glass-panel"
                  style={{
                    padding: '20px',
                    display: 'grid',
                    gridTemplateColumns: '180px 1fr 1fr',
                    gap: '20px',
                    alignItems: 'center',
                    borderLeft: `4px solid ${isSafe ? '#10b981' : isTrap ? '#f43f5e' : '#f59e0b'}`
                  }}
                >
                  {/* Column 1: Time & Risk */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', fontSize: '0.85rem', fontWeight: 700 }}>
                      <Clock size={14} color="#94a3b8" /> {item.time_window}
                    </div>
                    <span className="badge" style={{
                      marginTop: '6px',
                      background: isSafe ? 'rgba(16, 185, 129, 0.2)' : isTrap ? 'rgba(244, 63, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                      color: isSafe ? '#34d399' : isTrap ? '#fb7185' : '#fbbf24',
                      border: `1px solid ${isSafe ? '#10b98150' : isTrap ? '#f43f5e50' : '#f59e0b50'}`
                    }}>
                      {item.pollution_risk}
                    </span>
                  </div>

                  {/* Column 2: Recommended Low-Emission Action */}
                  <div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginBottom: '4px' }}>
                      {item.activity}
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.4 }}>
                      {item.recommended_action}
                    </p>
                  </div>

                  {/* Column 3: Direct Impact */}
                  <div style={{
                    background: 'rgba(16, 185, 129, 0.08)',
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                    borderRadius: '10px',
                    padding: '12px 14px'
                  }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#34d399', textTransform: 'uppercase', marginBottom: '3px' }}>
                      Direct Impact
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#e2e8f0' }}>
                      {item.direct_impact}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
