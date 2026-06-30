// ✅ Requirement 9: React Error Boundaries (must be class component)
import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  // Lifecycle: catch errors from any child component
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // In production: send to Sentry/Datadog
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', minHeight: '400px', padding: '2rem',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛍️</div>
          <h2 style={{ color: '#FF3F6C', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
            Oops! Something went wrong
          </h2>
          <p style={{ color: '#666', marginBottom: '1rem', maxWidth: '400px' }}>
            {this.state.error?.message || 'An unexpected error occurred.'}
          </p>
          {process.env.NODE_ENV === 'development' && (
            <details style={{
              textAlign: 'left', background: '#f5f5f5', padding: '1rem',
              borderRadius: '8px', marginBottom: '1rem', maxWidth: '600px',
              width: '100%', fontSize: '12px', color: '#333',
            }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
                Stack Trace (dev only)
              </summary>
              <pre style={{ overflow: 'auto', marginTop: '0.5rem' }}>
                {this.state.errorInfo?.componentStack}
              </pre>
            </details>
          )}
          <button
            onClick={this.handleReset}
            style={{
              background: '#FF3F6C', color: '#fff', border: 'none',
              padding: '10px 24px', borderRadius: '4px', cursor: 'pointer',
              fontSize: '14px', fontWeight: 700, letterSpacing: '0.5px',
            }}
          >
            TRY AGAIN
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
