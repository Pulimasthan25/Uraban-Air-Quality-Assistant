import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('AeroShield Error Boundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          textAlign: 'center'
        }}>
          <div className="glass-panel" style={{ padding: '32px', maxWidth: '500px', borderLeft: '6px solid #ef4444' }}>
            <AlertTriangle size={36} color="#ef4444" style={{ margin: '0 auto 12px' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc', marginBottom: '8px' }}>
              Something went wrong
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '20px' }}>
              AeroShield encountered an unexpected display issue. Your telemetry session is preserved.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary"
              style={{ margin: '0 auto' }}
              aria-label="Reload Application"
            >
              <RefreshCw size={16} />
              <span>Reload AeroShield</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
