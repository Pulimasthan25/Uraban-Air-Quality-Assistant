import React, { useState } from 'react';
import { Users, AlertTriangle, ShieldCheck, HeartHandshake, CheckCircle2, MapPin } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CommunityWatch({ selectedCity }) {
  const [pledgeCount, setPledgeCount] = useState(142);
  const [hasPledged, setHasPledged] = useState(false);

  const cityAdvisories = {
    Delhi: {
      stage: 'GRAP Stage IV (Severe+ AQI > 450)',
      curbs: [
        'Ban on BS-III petrol & BS-IV diesel private cars.',
        'Total halt on linear construction & earth demolition.',
        'Physical classes suspended for Primary & Middle school (Online Mode).',
        'Heavy interstate diesel trucks barred from entering city limits.'
      ],
      communityHubs: [
        { name: 'Central Community Library Clean Air Shelter', location: 'Connaught Place', cadr: '1200 CFM (3x CR Boxes + HEPA)' },
        { name: 'South Delhi Municipal Eco Center', location: 'Saket District', cadr: '850 CFM' },
        { name: 'East Delhi Clean Breathing Sanctuary', location: 'Mayur Vihar', cadr: '950 CFM' }
      ]
    },
    Lahore: {
      stage: 'Green Lockdown Protocol (AQI > 350)',
      curbs: [
        'Mandatory 50% work-from-home across private and corporate offices.',
        'High-emission industrial chimneys and brick kilns temporarily sealed.',
        'Outdoor school assemblies and sports activities suspended.'
      ],
      communityHubs: [
        { name: 'Model Town Community Clean Hub', location: 'Model Town', cadr: '1100 CFM' },
        { name: 'Gulberg Public Air Refuge', location: 'Gulberg III', cadr: '900 CFM' }
      ]
    },
    Beijing: {
      stage: 'Orange Winter Pollution Alert',
      curbs: [
        'Alternating odd-even license plate circulation restrictions.',
        'Industrial steel & thermal manufacturing output restricted by 30%.',
        'Subway trains operating on increased frequency to absorb car commuters.'
      ],
      communityHubs: [
        { name: 'Haidian District Civic Air Sanctuary', location: 'Zhongguancun', cadr: '1500 CFM' }
      ]
    },
    'Salt Lake City': {
      stage: 'Mandatory Winter Inversion Action Day',
      curbs: [
        'Strict ban on residential solid-fuel (wood and coal) stove burning.',
        'Zero-fare transit days active on UTA FrontRunner & TRAX lines.',
        'Voluntary anti-idling restrictions enforced around medical centers.'
      ],
      communityHubs: [
        { name: 'Salt Lake City Public Library Main Branch', location: 'Downtown SLC', cadr: '2200 CFM HVAC' }
      ]
    }
  };

  const currentAdv = cityAdvisories[selectedCity] || cityAdvisories['Delhi'];

  const handlePledge = () => {
    if (!hasPledged) {
      setPledgeCount(prev => prev + 1);
      setHasPledged(true);
      confetti({ particleCount: 70, spread: 60 });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Intro */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users size={22} color="#06b6d4" />
            Community Smog Watch & Collective Action
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
            Coordinate local community clean air shelters, anti-idling school zones, and city emergency curbs.
          </p>
        </div>
      </div>

      {/* Municipal Alert Box */}
      <div className="glass-panel" style={{ padding: '24px', borderLeft: '6px solid #f43f5e' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <AlertTriangle size={20} color="#f43f5e" />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>
            Official Municipal Smog Enforcement: {currentAdv.stage}
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px', marginTop: '14px' }}>
          {currentAdv.curbs.map((curb, i) => (
            <div key={i} style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.08)', fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', gap: '8px' }}>
              <span style={{ color: '#f43f5e', fontWeight: 800 }}>•</span>
              <span>{curb}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Anti-Idling School Zone Pledge */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontWeight: 700, fontSize: '0.9rem', marginBottom: '8px' }}>
              <HeartHandshake size={18} /> Neighborhood School Gate Anti-Idling Pledge
            </div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: '8px' }}>
              Protect Small Lungs at School Gates
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5, marginBottom: '16px' }}>
              When parents leave vehicle engines running while waiting for school dismissal, exhaust accumulates at child height (under 1 meter). Inversion conditions prevent this toxic cloud from dispersing.
            </p>

            <div style={{ background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: '12px', padding: '16px', marginBottom: '18px' }}>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Community Pledges Signed:</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#38bdf8' }}>{pledgeCount} Parents</div>
              <div style={{ fontSize: '0.75rem', color: '#67e8f9', marginTop: '4px' }}>
                Estimated 42 kg toxic tailpipe particulates eliminated per school week!
              </div>
            </div>
          </div>

          <button
            onClick={handlePledge}
            className={hasPledged ? 'btn-secondary' : 'btn-primary'}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {hasPledged ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34d399' }}>
                <CheckCircle2 size={16} /> You Signed the Anti-Idling Pledge!
              </span>
            ) : (
              '✍️ Sign the Community Anti-Idling Pledge'
            )}
          </button>
        </div>

        {/* Clean-Air Public Shelters Directory */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: 700, fontSize: '0.9rem', marginBottom: '8px' }}>
            <MapPin size={18} /> Community Clean Air Shelters ({selectedCity})
          </div>
          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: '8px' }}>
            Public Filtered Air Sanctuaries
          </h4>
          <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5, marginBottom: '16px' }}>
            For outdoor workers, unsealed apartment dwellers, and families needing a break from heavy ground smog:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {currentAdv.communityHubs.map((hub, idx) => (
              <div key={idx} style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.9rem' }}>{hub.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '3px 0' }}>📍 {hub.location}</div>
                <div style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 600 }}>Active Clean Air Rate: {hub.cadr}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
