// ✅ Requirement 1: useEffect, useSelector, useDispatch
import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideToast } from '../../store/slices/uiSlice';

const COLORS = {
  success: { bg: '#4caf50', icon: '✓' },
  error: { bg: '#f44336', icon: '✕' },
  info: { bg: '#2196f3', icon: 'ℹ' },
};

export default function Toast() {
  const toast = useSelector((s) => s.ui.toast);
  const dispatch = useDispatch();

  // ✅ Requirement 1: useEffect — auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dispatch(hideToast()), 3000);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;

  const style = COLORS[toast.type] || COLORS.info;

  return (
    <div style={{
      position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
      background: style.bg, color: 'white', padding: '12px 24px',
      borderRadius: '8px', boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
      zIndex: 9999, display: 'flex', alignItems: 'center', gap: '10px',
      fontSize: '14px', fontWeight: 600, maxWidth: '400px', minWidth: '240px',
      animation: 'slideUp 0.3s ease',
    }}>
      <span style={{
        background: 'rgba(255,255,255,0.3)', borderRadius: '50%',
        width: '22px', height: '22px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '12px', flexShrink: 0,
      }}>
        {style.icon}
      </span>
      {toast.message}
      <style>{`@keyframes slideUp { from { opacity: 0; transform: translateX(-50%) translateY(20px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }`}</style>
    </div>
  );
}
