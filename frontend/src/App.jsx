import React, { useState, useEffect } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import LiveAQIBanner from './components/LiveAQIBanner';
import DiurnalChart from './components/DiurnalChart';
import ChatAssistant from './components/ChatAssistant';
import RoutinePlanner from './components/RoutinePlanner';
import IAQLab from './components/IAQLab';
import VisionAuditor from './components/VisionAuditor';
import ImpactCalculatorView from './components/ImpactCalculatorView';
import CommunityWatch from './components/CommunityWatch';

export default function App() {
  const [activeTab, setActiveTab] = useState('assistant');
  const [cities, setCities] = useState([
    'Delhi', 'Lahore', 'Beijing', 'Salt Lake City', 'London', 'Krakow', 'Kathmandu', 'Mumbai'
  ]);
  const [selectedCity, setSelectedCity] = useState('Delhi');
  const [aqiData, setAqiData] = useState(null);
  const [loadingAQI, setLoadingAQI] = useState(false);

  const fetchAQIData = async (city) => {
    setLoadingAQI(true);
    try {
      const res = await fetch(`/api/aqi/live?city=${encodeURIComponent(city)}`);
      const data = await res.json();
      setAqiData(data);
    } catch (err) {
      console.error('Failed to load AQI:', err);
    } finally {
      setLoadingAQI(false);
    }
  };

  useEffect(() => {
    fetchAQIData(selectedCity);
  }, [selectedCity]);

  return (
    <ErrorBoundary>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        cities={cities}
        aqiData={aqiData}
      />

      {/* Main Body */}
      <main role="main" aria-label="AeroShield Dashboard" style={{ flex: 1, maxWidth: '1400px', width: '100%', margin: '0 auto', padding: '24px 24px 48px' }}>
        {/* Real-time Inversion Alert Banner */}
        <LiveAQIBanner aqiData={aqiData} />

        {/* 24-Hour Diurnal Inversion & Smog Dynamics Chart */}
        {aqiData && aqiData.hourly_timeline && (
          <DiurnalChart timeline={aqiData.hourly_timeline} city={selectedCity} />
        )}

        {/* Tab Content Panels */}
        {activeTab === 'assistant' && (
          <ChatAssistant selectedCity={selectedCity} aqiData={aqiData} />
        )}

        {activeTab === 'routines' && (
          <RoutinePlanner selectedCity={selectedCity} aqiData={aqiData} />
        )}

        {activeTab === 'iaq-lab' && (
          <IAQLab />
        )}

        {activeTab === 'vision' && (
          <VisionAuditor />
        )}

        {activeTab === 'impact' && (
          <ImpactCalculatorView aqiData={aqiData} />
        )}

        {activeTab === 'community' && (
          <CommunityWatch selectedCity={selectedCity} />
        )}
      </main>

      {/* Footer */}
      <footer role="contentinfo" aria-label="Platform Information" style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(9, 13, 22, 0.95)',
        padding: '24px',
        textAlign: 'center',
        fontSize: '0.8rem',
        color: '#64748b'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <strong style={{ color: '#94a3b8' }}>AeroShield AI</strong> — GenAI Urban Smog & Community Air Quality Navigator
          </div>
          <div>
            Powered by Google GenAI (Gemini 2.5) • Open-Meteo Atmospheric Physics • Berkeley Earth Exposure Metrics
          </div>
        </div>
      </footer>
    </div>
    </ErrorBoundary>
  );
}
