import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import Navbar from '../components/Navbar';
import LiveAQIBanner from '../components/LiveAQIBanner';
import DiurnalChart from '../components/DiurnalChart';

describe('AeroShield AI Frontend Component Suite', () => {
  it('renders Navbar brand and version badge', () => {
    render(
      <Navbar
        activeTab="assistant"
        setActiveTab={() => {}}
        selectedCity="Delhi"
        setSelectedCity={() => {}}
        cities={['Delhi', 'Lahore']}
        aqiData={{ us_aqi: 240 }}
      />
    );
    expect(screen.getByText(/AeroShield/i)).toBeTruthy();
    expect(screen.getByText(/GenAI 2.5/i)).toBeTruthy();
    expect(screen.getByText(/AQI 240/i)).toBeTruthy();
  });

  it('renders LiveAQIBanner with telemetry and safe window', () => {
    const mockAqi = {
      city: 'Delhi',
      us_aqi: 285,
      category: 'Hazardous (Severe Smog)',
      badge_color: '#7E0023',
      summary: 'Emergency health warnings. Keep all windows sealed.',
      live: true,
      pollutants: { pm2_5: 235.0, pm10: 340.0, no2: 68.0, so2: 24.0, co: 1200.0 },
      weather: { temperature_c: 14.5, relative_humidity_pct: 82, wind_speed_kmh: 3.2, boundary_layer_state: 'Trapped Thermal Inversion' },
      safe_windows: ['12:00 PM - 02:30 PM (Solar Radiation Peaks)'],
      danger_windows: ['06:00 AM - 09:30 AM (Cold Morning Inversion)', '07:30 PM - 11:00 PM (Night Inversion)']
    };

    render(<LiveAQIBanner aqiData={mockAqi} />);
    expect(screen.getByText('285')).toBeTruthy();
    expect(screen.getByText(/Hazardous/i)).toBeTruthy();
    expect(screen.getByText(/12:00 PM - 02:30 PM/i)).toBeTruthy();
  });

  it('renders DiurnalChart with 24h timeline', () => {
    const timeline = [
      { time: '06:00', aqi: 320, pm25: 270, inversion_risk: 'Severe Inversion' },
      { time: '12:00', aqi: 110, pm25: 40, inversion_risk: 'Solar Mixing Window' }
    ];

    render(<DiurnalChart timeline={timeline} city="Delhi" />);
    expect(screen.getByText(/24-Hour Diurnal Inversion & Smog Dynamics/i)).toBeTruthy();
    expect(screen.getByText(/Solar Window/i)).toBeTruthy();
  });
});
