// LoadingSpinner — Requirement 9 (Suspense fallback) + Requirement 14 (reusable)
import React from 'react';

export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', minHeight: '300px', gap: '16px',
    }}>
      <div style={{
        width: '48px', height: '48px', border: '4px solid #f3f3f3',
        borderTop: '4px solid #FF3F6C', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <p style={{ color: '#777', fontSize: '14px', margin: 0 }}>{message}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
