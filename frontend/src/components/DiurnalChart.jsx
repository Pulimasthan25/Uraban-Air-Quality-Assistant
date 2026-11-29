import React, { useState } from 'react';
import { Sun, Moon, AlertOctagon, Sparkles } from 'lucide-react';

export default function DiurnalChart({ timeline, city }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!timeline || timeline.length === 0) return null;

  const maxPM = Math.max(...timeline.map(t => t.pm25), 300);

  const getBarColor = (aqi) => {
    if (aqi > 300) return '#b91c1c';
    if (aqi > 200) return '#9333ea';
    if (aqi > 150) return '#ef4444';
    if (aqi > 100) return '#f97316';
    if (aqi > 50) return '#eab308';
    return '#10b981';
  };

  const selectedHour = hoveredIndex !== null ? timeline[hoveredIndex] : timeline[12] || timeline[0];

  return (
    <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sun size={18} color="#f59e0b" />
            24-Hour Diurnal Inversion & Smog Dynamics ({city})
          </h3>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            Hover over any hour to see the atmospheric boundary layer state and optimal family routines.
          </p>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#b91c1c' }}></span> Severe Trap (&gt;300)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#ef4444' }}></span> Unhealthy (&gt;150)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#10b981' }}></span> Solar Window
          </span>
        </div>
      </div>

      {/* Bar Chart Visualization */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: '4px',
        height: '160px',
        background: 'rgba(0, 0, 0, 0.3)',
        padding: '16px 12px 24px',
        borderRadius: '12px',
        position: 'relative'
      }}>
        {timeline.map((item, idx) => {
          const heightPercent = Math.min(100, Math.max(12, (item.pm25 / maxPM) * 100));
          const isSelected = hoveredIndex === idx;
          const isSafeWindow = item.time.includes('12:') || item.time.includes('13:') || item.time.includes('14:') || item.time.includes('15:');
          const isPeakTrap = item.time.includes('06:') || item.time.includes('07:') || item.time.includes('08:') || item.time.includes('20:') || item.time.includes('21:');

          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredIndex(idx)}
              style={{
                flex: 1,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                cursor: 'pointer',
                position: 'relative'
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: `${heightPercent}%`,
                  background: isSafeWindow ? '#10b981' : getBarColor(item.aqi),
                  borderRadius: '4px 4px 1px 1px',
                  opacity: isSelected ? 1 : 0.8,
                  boxShadow: isSelected ? `0 0 12px ${getBarColor(item.aqi)}` : 'none',
                  transition: 'all 0.15s ease'
                }}
              />
              <span style={{
                fontSize: '0.65rem',
                color: isSelected ? '#ffffff' : '#64748b',
                marginTop: '6px',
                fontWeight: isSelected ? 700 : 400
              }}>
                {item.time.slice(0, 2)}h
              </span>
            </div>
          );
        })}
      </div>

      {/* Selected Hour Inspection Card */}
      {selectedHour && (
        <div style={{
          marginTop: '16px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          padding: '14px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              background: getBarColor(selectedHour.aqi),
              color: '#ffffff',
              padding: '6px 12px',
              borderRadius: '8px',
              fontWeight: 800,
              fontSize: '0.9rem'
            }}>
              {selectedHour.time}
            </div>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc' }}>
                AQI {selectedHour.aqi} • PM2.5: {selectedHour.pm25} µg/m³
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Atmospheric Status: <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{selectedHour.inversion_risk}</span>
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#34d399', background: 'rgba(16, 185, 129, 0.1)', padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            {selectedHour.inversion_risk.includes('Solar') ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={14} /> Recommended for quick outdoor transit & cross-ventilation.
              </span>
            ) : selectedHour.inversion_risk.includes('Severe') ? (
              <span style={{ color: '#f87171', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertOctagon size={14} /> High danger ground trap: Seal all entryways and run indoor air filters.
              </span>
            ) : (
              <span style={{ color: '#cbd5e1' }}>
                Moderate outdoor activity acceptable with N95 mask for sensitive groups.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
