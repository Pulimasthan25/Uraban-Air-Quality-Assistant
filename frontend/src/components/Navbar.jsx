import React from 'react';
import { Shield, Wind, Calendar, Home, Eye, BarChart3, Users } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, selectedCity, setSelectedCity, cities, aqiData }) {
  const getBadgeColor = (aqi) => {
    if (!aqi) return '#6b7280';
    if (aqi > 300) return '#b91c1c';
    if (aqi > 200) return '#9333ea';
    if (aqi > 150) return '#ef4444';
    if (aqi > 100) return '#f97316';
    if (aqi > 50) return '#eab308';
    return '#10b981';
  };

  const navItems = [
    { id: 'assistant', label: 'AI Navigator', icon: Wind },
    { id: 'routines', label: 'Inversion Routines', icon: Calendar },
    { id: 'iaq-lab', label: 'IAQ & DIY Box Lab', icon: Home },
    { id: 'vision', label: 'Vision Auditor', icon: Eye },
    { id: 'impact', label: 'Impact Engine', icon: BarChart3 },
    { id: 'community', label: 'Community Watch', icon: Users },
  ];

  return (
    <header role="banner" style={{
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      background: 'rgba(9, 13, 22, 0.85)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      padding: '12px 24px'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        {/* Logo and Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(16, 185, 129, 0.35)'
          }}>
            <Shield size={24} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.02em', background: 'linear-gradient(90deg, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                AeroShield<span style={{ color: '#10b981', WebkitTextFillColor: '#10b981' }}> AI</span>
              </span>
              <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                GenAI 2.5
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>Winter Smog & Community Air Quality Navigator</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav role="navigation" aria-label="Main Navigation" style={{ display: 'flex', gap: '6px', background: 'rgba(255, 255, 255, 0.03)', padding: '4px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#ffffff' : '#94a3b8',
                  background: isActive ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                  border: isActive ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={16} color={isActive ? '#34d399' : '#94a3b8'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* City Selector and Live Telemetry Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255, 255, 255, 0.05)', padding: '6px 12px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Region:</span>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              style={{
                background: 'transparent',
                color: '#ffffff',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              {cities.map((c) => (
                <option key={c} value={c} style={{ background: '#0f172a', color: '#ffffff' }}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {aqiData && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(0, 0, 0, 0.4)',
              padding: '6px 14px',
              borderRadius: '10px',
              border: `1px solid ${getBadgeColor(aqiData.us_aqi)}`
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: getBadgeColor(aqiData.us_aqi), display: 'inline-block', boxShadow: `0 0 8px ${getBadgeColor(aqiData.us_aqi)}` }}></span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ffffff' }}>
                AQI {aqiData.us_aqi}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
