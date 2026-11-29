import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingDown, Leaf, Heart, ArrowRight, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ImpactCalculatorView({ aqiData }) {
  // Commute state
  const [distanceKm, setDistanceKm] = useState(16);
  const [currentMode, setCurrentMode] = useState('petrol_car_solo');
  const [proposedMode, setProposedMode] = useState('metro_subway');
  const [commuteResult, setCommuteResult] = useState(null);

  // Inhalation state
  const outdoorPM = aqiData?.pollutants?.pm2_5 || 260.0;
  const [durationHours, setDurationHours] = useState(8);
  const [indoorPM, setIndoorPM] = useState(25);
  const [inhalationResult, setInhalationResult] = useState(null);

  const fetchCommuteImpact = async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/impact/commute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distance_km: distanceKm,
          current_mode: currentMode,
          proposed_mode: proposedMode
        })
      });
      const data = await res.json();
      setCommuteResult(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchInhalationImpact = async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/impact/inhalation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outdoor_pm25: outdoorPM,
          indoor_pm25: indoorPM,
          duration_hours: durationHours,
          activity_level: 'light_walking'
        })
      });
      const data = await res.json();
      setInhalationResult(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCommuteImpact();
  }, [distanceKm, currentMode, proposedMode]);

  useEffect(() => {
    fetchInhalationImpact();
  }, [outdoorPM, indoorPM, durationHours]);

  const triggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Intro */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BarChart3 size={22} color="#10b981" />
            Direct Impact Attribution Engine
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
            Prove the quantitative health and carbon benefits of your daily environmental choices.
          </p>
        </div>

        <button onClick={triggerCelebration} className="btn-primary" style={{ fontSize: '0.85rem' }}>
          🎉 Log Clean Choice Pledges
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        {/* Module 1: Commute Modal Shift Impact */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Leaf size={18} color="#10b981" />
            Clean Commute & Tailpipe Carbon Calculator
          </h3>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '8px' }}>
              <span>One-Way Trip Distance:</span>
              <strong style={{ color: '#10b981', fontSize: '1rem' }}>{distanceKm} km</strong>
            </div>
            <input
              type="range"
              min="2"
              max="50"
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              style={{ width: '100%', height: '6px', cursor: 'pointer' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '10px', alignItems: 'center' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Current Mode:</label>
              <select
                value={currentMode}
                onChange={(e) => setCurrentMode(e.target.value)}
                style={{ width: '100%', padding: '8px', background: 'rgba(255, 255, 255, 0.05)', color: '#ffffff', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.12)' }}
              >
                <option value="petrol_car_solo" style={{ background: '#0f172a' }}>Petrol Car (Solo)</option>
                <option value="diesel_car_solo" style={{ background: '#0f172a' }}>Diesel Car (Solo)</option>
                <option value="cng_auto_rickshaw" style={{ background: '#0f172a' }}>Auto / Taxi</option>
              </select>
            </div>

            <ArrowRight size={20} color="#64748b" style={{ marginTop: '16px' }} />

            <div>
              <label style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Proposed Alternative:</label>
              <select
                value={proposedMode}
                onChange={(e) => setProposedMode(e.target.value)}
                style={{ width: '100%', padding: '8px', background: 'rgba(255, 255, 255, 0.05)', color: '#ffffff', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.12)' }}
              >
                <option value="metro_subway" style={{ background: '#0f172a' }}>Metro Subway Rail</option>
                <option value="carpool_4_people" style={{ background: '#0f172a' }}>4-Person Carpool</option>
                <option value="city_bus" style={{ background: '#0f172a' }}>Electric / City Bus</option>
                <option value="work_from_home" style={{ background: '#0f172a' }}>Work From Home</option>
              </select>
            </div>
          </div>

          {commuteResult && (
            <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', textAlign: 'center', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Trip CO2 Saved</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399' }}>{commuteResult.trip_co2_saved_kg} kg</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Annual CO2 Saved</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399' }}>{commuteResult.annual_co2_saved_kg} kg</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Tree Absorbers</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#38bdf8' }}>+{commuteResult.trees_equivalent_annual} 🌳</div>
                </div>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.4, margin: 0 }}>
                {commuteResult.narrative}
              </p>
            </div>
          )}
        </div>

        {/* Module 2: Inhalation Averted & Cigarette Equivalence */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Heart size={18} color="#f43f5e" />
            Deep-Lung Inhaled PM2.5 Prevention
          </h3>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '8px' }}>
              <span>Time in Filtered Indoor Space:</span>
              <strong style={{ color: '#f43f5e', fontSize: '1rem' }}>{durationHours} Hours</strong>
            </div>
            <input
              type="range"
              min="2"
              max="24"
              value={durationHours}
              onChange={(e) => setDurationHours(Number(e.target.value))}
              style={{ width: '100%', height: '6px', cursor: 'pointer' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Outdoor Smog Level:</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f43f5e' }}>{outdoorPM} µg/m³</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Indoor Filtered Clean Air:</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#34d399' }}>{indoorPM} µg/m³</div>
            </div>
          </div>

          {inhalationResult && (
            <div style={{ background: 'rgba(244, 63, 94, 0.08)', border: '1px solid rgba(244, 63, 94, 0.25)', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', textAlign: 'center', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>PM2.5 Averted from Lungs</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fb7185' }}>
                    {inhalationResult.pm25_dose_averted_micrograms} µg
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Equivalent Cigarettes Spared</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#34d399' }}>
                    🚭 {inhalationResult.cigarettes_equivalent_avoided}
                  </div>
                </div>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.4, margin: 0 }}>
                {inhalationResult.health_explanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
