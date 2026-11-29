import React from 'react';
import { AlertTriangle, CheckCircle, Clock, Thermometer, Wind, Droplets } from 'lucide-react';

export default function LiveAQIBanner({ aqiData }) {
  if (!aqiData) {
    return (
      <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', color: '#94a3b8' }}>
        Loading live air quality telemetry...
      </div>
    );
  }

  const { us_aqi, category, badge_color, summary, pollutants, weather, safe_windows, danger_windows, live } = aqiData;

  const isSevere = us_aqi > 200;

  return (
    <div className={`glass-panel ${isSevere ? 'glow-hazardous' : ''}`} style={{
      padding: '24px',
      marginBottom: '24px',
      background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.6) 100%)',
      borderLeft: `6px solid ${badge_color}`
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', alignItems: 'center' }}>
        {/* Left: Main AQI Metric */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{
            minWidth: '110px',
            height: '110px',
            borderRadius: '20px',
            background: 'rgba(0, 0, 0, 0.5)',
            border: `2px solid ${badge_color}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 25px ${badge_color}33`
          }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 900, lineHeight: 1, color: badge_color }}>
              {us_aqi}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '4px' }}>
              US AQI
            </span>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge" style={{ background: `${badge_color}25`, color: badge_color, border: `1px solid ${badge_color}50` }}>
                {category}
              </span>
              {live ? (
                <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
                  ● Live Sensor
                </span>
              ) : (
                <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
                  Simulated Sensor
                </span>
              )}
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc', marginBottom: '6px' }}>
              Winter Inversion Alert for {aqiData.city}
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5, maxWidth: '480px' }}>
              {summary}
            </p>
          </div>
        </div>

        {/* Center: Pollutants Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          <div style={{ background: 'rgba(0, 0, 0, 0.35)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>PM2.5 (Fine)</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f43f5e' }}>{pollutants.pm2_5} <span style={{ fontSize: '0.7rem', fontWeight: 400 }}>µg/m³</span></div>
            <div style={{ fontSize: '0.65rem', color: '#f43f5e' }}>{Math.round(pollutants.pm2_5 / 15)}x WHO Limit</div>
          </div>

          <div style={{ background: 'rgba(0, 0, 0, 0.35)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>PM10 (Coarse)</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fbbf24' }}>{pollutants.pm10} <span style={{ fontSize: '0.7rem', fontWeight: 400 }}>µg/m³</span></div>
            <div style={{ fontSize: '0.65rem', color: '#94a3b8' }}>Dust & Ash</div>
          </div>

          <div style={{ background: 'rgba(0, 0, 0, 0.35)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>NO2 (Combustion)</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#38bdf8' }}>{pollutants.no2} <span style={{ fontSize: '0.7rem', fontWeight: 400 }}>µg/m³</span></div>
            <div style={{ fontSize: '0.65rem', color: '#94a3b8' }}>Vehicular smog</div>
          </div>

          <div style={{ background: 'rgba(0, 0, 0, 0.35)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Thermometer size={12} /> Temp
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#f8fafc' }}>{weather.temperature_c}°C</div>
          </div>

          <div style={{ background: 'rgba(0, 0, 0, 0.35)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Wind size={12} /> Surface Wind
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#f8fafc' }}>{weather.wind_speed_kmh} <span style={{ fontSize: '0.7rem' }}>km/h</span></div>
          </div>

          <div style={{ background: 'rgba(0, 0, 0, 0.35)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Droplets size={12} /> Humidity
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#f8fafc' }}>{weather.relative_humidity_pct}%</div>
          </div>
        </div>

        {/* Right: Inversion Opportunity vs Danger Windows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '12px',
            padding: '12px 14px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34d399', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
              <CheckCircle size={14} /> Safest Ventilation & Errand Window
            </div>
            <div style={{ fontSize: '0.85rem', color: '#f1f5f9', fontWeight: 600 }}>
              {safe_windows[0]}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>
              Solar radiation lifts boundary layer, dispersing trapped ground pollutants.
            </div>
          </div>

          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            borderRadius: '12px',
            padding: '12px 14px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
              <AlertTriangle size={14} /> Peak Trap Danger Hours
            </div>
            <div style={{ fontSize: '0.8rem', color: '#f1f5f9', lineHeight: 1.4 }}>
              • {danger_windows[0]}<br/>
              • {danger_windows[1]}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
