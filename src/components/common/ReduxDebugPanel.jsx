// ✅ Requirement 11: React-Redux Debugging Guide
// This component renders in the app as an info panel for debugging

import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useTheme } from '../../context/ThemeContext';
import { showToast } from '../../store/slices/uiSlice';
import { setCategory } from '../../store/slices/filtersSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { PRODUCTS } from '../../store/slices/productsSlice';

/**
 * Redux Debugging Techniques used in this project:
 *
 * 1. Redux DevTools Extension (Chrome/Firefox)
 *    - Install: https://chrome.google.com/webstore/detail/redux-devtools
 *    - Enabled via: configureStore({ devTools: process.env.NODE_ENV !== 'production' })
 *    - Features: Action log, State diff, Time-travel, Dispatch from console
 *
 * 2. console.log in reducers (dev only)
 *    - Redux Toolkit uses Immer; log draft state with: console.log(JSON.parse(JSON.stringify(state)))
 *
 * 3. RTK Query cache inspection
 *    - In DevTools → productsApi.queries → see cached requests and cache tags
 *
 * 4. useSelector with fine-grained selectors
 *    - Avoid selecting entire state; use createSelector to prevent over-rendering
 *    - Bad:  const state = useSelector(s => s)       ← re-renders on any change
 *    - Good: const total = useSelector(s => s.cart.total) ← re-renders only when total changes
 *
 * 5. React DevTools Profiler
 *    - Highlights which components re-render and why
 *    - Combined with React.memo catches unnecessary renders
 */

export default function ReduxDebugPanel() {
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  const dispatch = useDispatch();

  // Fine-grained selectors (Req 11 best practice)
  const cartCount = useSelector((s) => s.cart.itemCount);
  const cartTotal = useSelector((s) => s.cart.total);
  const currentCategory = useSelector((s) => s.filters.category);
  const productsCount = useSelector((s) => s.products.items.length);
  const couponStatus = useSelector((s) => s.cart.couponStatus);

  const dispatchTestAction = () => {
    dispatch(addToCart({ ...PRODUCTS[0], size: 'M' }));
    dispatch(showToast({ message: 'Test action dispatched! Check Redux DevTools.', type: 'info' }));
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          position: 'fixed', bottom: '80px', right: '20px', zIndex: 1000,
          background: '#764ABC', color: 'white', border: 'none',
          borderRadius: '50%', width: '44px', height: '44px',
          cursor: 'pointer', fontSize: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        }}
        title="Open Redux Debug Panel"
      >
        🔮
      </button>
    );
  }

  return (
    <div style={{
      position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000,
      background: '#1b1b1b', color: '#e0e0e0', borderRadius: '12px',
      padding: '16px', width: '300px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      fontFamily: 'monospace', fontSize: '12px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <span style={{ color: '#764ABC', fontWeight: 700, fontSize: '13px' }}>🔮 Redux State Inspector</span>
        <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '16px' }}>✕</button>
      </div>

      {/* Live state */}
      <div style={{ background: '#2d2d2d', borderRadius: '8px', padding: '10px', marginBottom: '10px' }}>
        <div style={{ color: '#888', marginBottom: '6px', fontSize: '11px', letterSpacing: '0.5px' }}>LIVE STATE</div>
        {[
          ['cart.itemCount', cartCount],
          ['cart.total', `₹${cartTotal}`],
          ['cart.couponStatus', couponStatus],
          ['filters.category', currentCategory],
          ['products.items.length', productsCount],
        ].map(([key, val]) => (
          <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', borderBottom: '1px solid #333' }}>
            <span style={{ color: '#9CDCFE' }}>{key}</span>
            <span style={{ color: '#CE9178' }}>{String(val)}</span>
          </div>
        ))}
      </div>

      {/* Dispatch test action */}
      <button
        onClick={dispatchTestAction}
        style={{
          width: '100%', padding: '8px', background: '#764ABC', color: 'white',
          border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 700,
          marginBottom: '8px', fontSize: '12px',
        }}
      >
        Dispatch Test Action →
      </button>

      <div style={{ color: '#666', fontSize: '10px', lineHeight: 1.6 }}>
        Install <span style={{ color: '#764ABC' }}>Redux DevTools</span> extension to see full action log, time-travel debug, and state diffs.
      </div>
    </div>
  );
}
