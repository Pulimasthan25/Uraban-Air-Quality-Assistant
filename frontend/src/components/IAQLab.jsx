import React, { useState, useEffect } from 'react';
import { Home, Wrench, Shield, DollarSign, CheckSquare, Sparkles, Wind, Layers } from 'lucide-react';

export default function IAQLab() {
  const [roomSqft, setRoomSqft] = useState(250);
  const [crData, setCrData] = useState(null);

  const calculateCR = async (sqft) => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/impact/corsi-rosenthal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room_sqft: sqft, ceiling_height_ft: 9.0 })
      });
      const data = await res.json();
      setCrData(data);
    } catch (e) {
      console.error('Failed to calculate CR box:', e);
    }
  };

  useEffect(() => {
    calculateCR(roomSqft);
  }, [roomSqft]);

  const hacks = [
    {
      title: '🌊 The Damp Mopping Protocol',
      icon: '🧹',
      severity: 'Essential for Smog Days',
      desc: 'Never dry sweep or vacuum with non-HEPA vacuums during smog episodes! Dry sweeping mechanically launches settled heavy particulate matter (PM10 and PM2.5) right back into breathing height. Use a damp microfiber mop with warm water to physically trap particles on surfaces.',
      impact: 'Eliminates up to 80% of secondary indoor dust resuspension.'
    },
    {
      title: '🍳 Back-Burner Cooking & Hood Dynamics',
      icon: '🍳',
      severity: 'Critical Hazard Prevention',
      desc: 'Cooking on gas stoves during winter when windows are sealed causes dangerous spikes of NO2, CO, and ultrafine particles that exceed outdoor smog levels. Always cook on the back burners (where range hoods capture 70% more plume) and leave exhaust fans running for 15 minutes post-cooking.',
      impact: 'Reduces peak indoor NO2 concentration from >400 µg/m³ down to safe baseline (<40 µg/m³).'
    },
    {
      title: '🚪 Weatherstripping & Door Sweeps',
      icon: '🪟',
      severity: 'Infiltration Defense',
      desc: 'Up to 50% of indoor PM2.5 enters through microscopic gaps around window frames, balcony sliders, and front door thresholds during night-time ground inversions. Apply self-adhesive foam rubber weatherstripping ($4) and sliding door draft stoppers.',
      impact: 'Stops 55-65% of outdoor particulate infiltration without mechanical power.'
    },
    {
      title: '🛏️ The Bedroom Clean-Air Micro-Enclosure',
      icon: '🛌',
      severity: 'Health Recovery Maximizer',
      desc: 'You spend 8 hours sleeping when lung healing occurs. If you only have one purifier or DIY box, place it inside the closed bedroom 4 feet from your pillows, oriented so the filtered clean air stream bathes your breathing zone throughout the night.',
      impact: 'Provides 8 hours of zero-smog recovery, reducing nighttime asthma flares by 90%.'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Intro Hero */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Home size={22} color="#06b6d4" />
            Indoor Air Quality (IAQ) & DIY Purifier Lab
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
            Transform your living space into a clean-air sanctuary with scientifically proven low-cost hacks.
          </p>
        </div>
      </div>

      {/* DIY Corsi-Rosenthal Box Interactive Builder */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers size={20} color="#10b981" />
              Interactive Corsi-Rosenthal (CR) Box Dimensioner
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              A DIY air cleaner made from a 20" box fan and 4x MERV 13 filters with hospital-grade Clean Air Delivery Rate (CADR).
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>Room Size:</span>
            <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981', minWidth: '80px', textAlign: 'right' }}>
              {roomSqft} sq ft
            </span>
          </div>
        </div>

        {/* Room Area Slider */}
        <input
          type="range"
          min="100"
          max="800"
          step="25"
          value={roomSqft}
          onChange={(e) => setRoomSqft(Number(e.target.value))}
          style={{
            width: '100%',
            height: '8px',
            borderRadius: '4px',
            background: 'linear-gradient(90deg, #10b981 0%, #06b6d4 100%)',
            outline: 'none',
            cursor: 'pointer',
            marginBottom: '24px'
          }}
        />

        {/* CR Box Performance Comparison Cards */}
        {crData && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {/* DIY Box Card */}
            <div style={{
              background: 'rgba(16, 185, 129, 0.08)',
              border: '2px solid rgba(16, 185, 129, 0.4)',
              borderRadius: '16px',
              padding: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span className="badge" style={{ background: '#10b981', color: '#ffffff' }}>DIY Setup</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#34d399' }}>${crData.diy_box.estimated_cost_usd}</span>
              </div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
                {crData.diy_box.name}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: '#cbd5e1' }}>
                <div>💨 <strong>CADR (Clean Air Delivery):</strong> <span style={{ color: '#34d399', fontWeight: 700 }}>{crData.diy_box.cadr_cfm} CFM</span></div>
                <div>🔄 <strong>Air Changes/Hour (ACH):</strong> <span style={{ color: '#34d399', fontWeight: 700 }}>{crData.diy_box.air_changes_per_hour} ACH</span></div>
                <div>⭐ <strong>Air Clean Rating:</strong> {crData.diy_box.rating}</div>
              </div>
            </div>

            {/* Commercial Purifier Card */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px',
              padding: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span className="badge" style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#cbd5e1' }}>Commercial Unit</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#94a3b8' }}>${crData.commercial_hepa.estimated_cost_usd}</span>
              </div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '8px' }}>
                {crData.commercial_hepa.name}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: '#94a3b8' }}>
                <div>💨 <strong>CADR (Clean Air Delivery):</strong> {crData.commercial_hepa.cadr_cfm} CFM</div>
                <div>🔄 <strong>Air Changes/Hour (ACH):</strong> {crData.commercial_hepa.air_changes_per_hour} ACH</div>
                <div>⚠️ <strong>Replacement Filter Cartridge:</strong> $60 - $80 every 6 mos</div>
              </div>
            </div>

            {/* Savings & Performance Summary */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.12) 0%, rgba(16, 185, 129, 0.12) 100%)',
              border: '1px solid rgba(6, 182, 212, 0.3)',
              borderRadius: '16px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <div style={{ fontSize: '0.8rem', color: '#67e8f9', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                💰 Direct Financial Payoff
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#ffffff', marginBottom: '8px' }}>
                Save ${crData.savings_usd}
              </div>
              <p style={{ fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.5 }}>
                {crData.summary}
              </p>
            </div>
          </div>
        )}

        {/* Build Recipe Checklist */}
        <div style={{ marginTop: '24px', background: 'rgba(0, 0, 0, 0.25)', padding: '16px', borderRadius: '12px' }}>
          <h5 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#34d399', marginBottom: '8px' }}>
            🛠️ What You Need to Build a Corsi-Rosenthal Box:
          </h5>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', fontSize: '0.8rem', color: '#cbd5e1' }}>
            <div>✓ 1x Standard 20" Box Fan (~$20)</div>
            <div>✓ 4x 20x20x1" or 20x20x2" MERV-13 Filters (~$20)</div>
            <div>✓ 1x Cardboard Box (for base & fan shroud)</div>
            <div>✓ 1x Roll of Duct Tape / Painter's Tape ($3)</div>
          </div>
        </div>
      </div>

      {/* IAQ Hacks Grid */}
      <div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc', marginBottom: '16px' }}>
          Proven Indoor Air Quality Protocols
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
          {hacks.map((hack, i) => (
            <div key={i} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '1.4rem' }}>{hack.icon}</span>
                  <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                    {hack.severity}
                  </span>
                </div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '8px' }}>
                  {hack.title}
                </h4>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5, marginBottom: '14px' }}>
                  {hack.desc}
                </p>
              </div>

              <div style={{
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                borderRadius: '8px',
                padding: '8px 12px',
                fontSize: '0.75rem',
                color: '#34d399'
              }}>
                <strong>Direct Impact:</strong> {hack.impact}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
