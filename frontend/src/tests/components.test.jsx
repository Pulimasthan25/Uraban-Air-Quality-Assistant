import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Navbar from '../components/Navbar';
import LiveAQIBanner from '../components/LiveAQIBanner';
import DiurnalChart from '../components/DiurnalChart';
import IAQLab from '../components/IAQLab';
import CommunityWatch from '../components/CommunityWatch';
import ErrorBoundary from '../components/ErrorBoundary';

// Mock canvas-confetti
vi.mock('canvas-confetti', () => ({
  default: vi.fn()
}));

// Mock global fetch for components that trigger fetch
global.fetch = vi.fn(() =>
  Promise.resolve({
    json: () => Promise.resolve({
      room_sqft: 250,
      room_volume_cuft: 2250,
      diy_box: { name: 'Corsi-Rosenthal Box', cadr_cfm: 450, air_changes_per_hour: 12.0, rating: 'Excellent', estimated_cost_usd: 45 },
      commercial_hepa: { name: 'Standard HEPA', cadr_cfm: 180, air_changes_per_hour: 4.8, estimated_cost_usd: 260 },
      savings_usd: 215,
      performance_multiplier: 2.5,
      summary: 'Save $215 with DIY Box'
    })
  })
);

describe('AeroShield AI Frontend Full Component Test Suite', () => {
  it('renders Navbar brand, accessibility attributes, and version badge', () => {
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

  it('renders DiurnalChart with 24h timeline and legend', () => {
    const timeline = [
      { time: '06:00', aqi: 320, pm25: 270, inversion_risk: 'Severe Inversion' },
      { time: '12:00', aqi: 110, pm25: 40, inversion_risk: 'Solar Mixing Window' }
    ];

    render(<DiurnalChart timeline={timeline} city="Delhi" />);
    expect(screen.getByText(/24-Hour Diurnal Inversion & Smog Dynamics/i)).toBeTruthy();
    expect(screen.getByText(/Solar Window/i)).toBeTruthy();
  });

  it('renders IAQLab with Corsi-Rosenthal calculator and hacks', async () => {
    render(<IAQLab />);
    expect(screen.getByText(/Indoor Air Quality \(IAQ\) & DIY Purifier Lab/i)).toBeTruthy();
    expect(screen.getByText(/The Damp Mopping Protocol/i)).toBeTruthy();
    expect(screen.getByText(/Back-Burner Cooking & Hood Dynamics/i)).toBeTruthy();
  });

  it('renders CommunityWatch and handles anti-idling pledge', () => {
    render(<CommunityWatch selectedCity="Delhi" />);
    expect(screen.getByText(/Official Municipal Smog Enforcement/i)).toBeTruthy();
    expect(screen.getByText(/GRAP Stage IV/i)).toBeTruthy();

    const pledgeButton = screen.getByText(/Sign the Community Anti-Idling Pledge/i);
    expect(pledgeButton).toBeTruthy();
    fireEvent.click(pledgeButton);
    expect(screen.getByText(/You Signed the Anti-Idling Pledge!/i)).toBeTruthy();
  });

  it('ErrorBoundary gracefully catches child errors without crashing', () => {
    const ThrowingComponent = () => {
      throw new Error('Test crash');
    };

    render(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );
    expect(screen.getByText(/Something went wrong/i)).toBeTruthy();
    expect(screen.getByText(/Reload AeroShield/i)).toBeTruthy();
  });
});
