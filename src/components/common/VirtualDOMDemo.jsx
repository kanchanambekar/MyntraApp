/**
 * ✅ Requirement 3: Virtual DOM & Reconciliation — Implementation Notes
 *
 * This file explains how Virtual DOM and Reconciliation work in this codebase.
 * The actual implementation is spread across all components.
 *
 * ─── WHAT IS VIRTUAL DOM? ────────────────────────────────────────────────────
 *
 * React maintains an in-memory lightweight copy of the real DOM called the
 * Virtual DOM (VDOM). When state or props change, React:
 *
 *  1. Creates a NEW Virtual DOM tree (re-render)
 *  2. Diffs it against the PREVIOUS Virtual DOM tree (reconciliation)
 *  3. Computes the minimal set of real DOM changes (patch)
 *  4. Applies ONLY those changes to the real DOM (commit)
 *
 * This avoids expensive full DOM repaints.
 *
 * ─── RECONCILIATION IN THIS APP ─────────────────────────────────────────────
 *
 * Example 1 — ProductCard wishlist toggle:
 *
 *   // Before toggle: ❤️ is 🤍 (virtual node: { type: 'span', children: '🤍' })
 *   // User clicks wishlist button → state changes
 *   // React diffs: only the text node inside the button changed
 *   // Real DOM patch: textNode.nodeValue = '❤️'
 *   // Everything else in ProductCard is UNTOUCHED
 *
 * Example 2 — Product Grid filtering:
 *
 *   // Before: 12 ProductCard nodes in VDOM
 *   // User selects "women" filter → filteredProducts = 5 items
 *   // React reconciler uses KEY prop (product.id) to:
 *   //   - Reuse existing DOM nodes for products that stayed
 *   //   - Unmount DOM nodes for products that were removed
 *   //   - Mount new DOM nodes for new products
 *   //   ← KEY prop is critical for efficient reconciliation!
 *
 * Example 3 — Cart quantity update:
 *
 *   // Redux state: cart.items[0].quantity = 1 → 2
 *   // CartPage re-renders, but React.memo on ProductCard prevents re-render
 *   // Only the quantity <span> in CartPage gets a real DOM update
 *
 * ─── FIBER ARCHITECTURE ──────────────────────────────────────────────────────
 *
 * React 16+ uses "Fiber" — a reimplementation of the reconciler.
 * Fiber makes reconciliation interruptible (time-sliced):
 *
 *   Phase 1 — Render/Reconcile (async, interruptible):
 *     - React traverses the component tree
 *     - Compares old fibers vs new fibers (diffing)
 *     - Builds a "work in progress" tree
 *     - Can be paused/resumed for high-priority updates (Concurrent Mode)
 *
 *   Phase 2 — Commit (sync, not interruptible):
 *     - React applies all DOM mutations at once
 *     - Runs useEffect cleanups and new effects
 *     - Runs ref callbacks
 *
 * ─── KEY OPTIMIZATION PATTERNS IN THIS APP ──────────────────────────────────
 *
 *  1. React.memo(ProductCard) — prevents re-render if props are same reference
 *     → Works with useCallback(handleAddToCart) to keep handler references stable
 *
 *  2. key={product.id} on list items — enables efficient reconciliation
 *     React maps old tree nodes to new tree nodes by key.
 *     Without keys, React has to unmount/remount every shifted element.
 *
 *  3. useMemo(discountPercent) — prevents recomputing on every render
 *
 *  4. useCallback(handleWishlistToggle) — stable function reference
 *     Prevents child re-renders triggered by new function identity
 *
 *  5. createSelector (reselect) — memoizes Redux-derived state
 *     Selector only recomputes when its input selectors return new values
 *
 * ─── DEMO: Watch the Reconciliation Process ──────────────────────────────────
 *
 * To observe reconciliation in React DevTools:
 *   1. Open React DevTools → Profiler tab
 *   2. Enable "Highlight updates" checkbox
 *   3. Click a size in ProductCard — only that card's size row highlights
 *   4. Add to wishlist — only the heart icon highlights
 *   5. Filter products — only changed cards highlight
 *
 * This confirms that React is NOT re-rendering the entire page,
 * just the minimal VDOM diff nodes.
 */

// ─── Live Demo Component ──────────────────────────────────────────────────────
// This component demonstrates Virtual DOM diffing visually

import React, { useState, useCallback, memo } from 'react';

// Child — only re-renders when its specific prop changes
const VDOMChild = memo(({ label, value, color }) => {
  console.log(`[VDOM Reconciliation] Re-rendering: ${label}`); // observe in console
  return (
    <div style={{
      padding: '12px 16px', background: color, borderRadius: '8px',
      margin: '6px 0', display: 'flex', justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <span style={{ fontWeight: 600, color: '#333' }}>{label}</span>
      <span style={{
        background: 'white', padding: '4px 12px', borderRadius: '4px',
        fontWeight: 700, color: '#333',
      }}>{value}</span>
    </div>
  );
});

export default function VirtualDOMDemo() {
  const [counter, setCounter] = useState(0);
  const [name, setName] = useState('Kanchan');
  const [price, setPrice] = useState(1299);

  // Only the component whose prop changes will re-render
  const incrementCounter = useCallback(() => setCounter((c) => c + 1), []);
  const updatePrice = useCallback(() => setPrice((p) => p + 100), []);

  return (
    <div style={{ padding: '24px', background: 'white', borderRadius: '12px', border: '1px solid #eee' }}>
      <h3 style={{ color: '#FF3F6C', marginBottom: '4px' }}>Virtual DOM Reconciliation Demo</h3>
      <p style={{ color: '#666', fontSize: '13px', marginBottom: '16px' }}>
        Open browser console. Click buttons — only the changed child re-renders.
        <br />React Fiber diffs the VDOM and patches only the changed DOM nodes.
      </p>

      {/* React creates 3 virtual nodes here. On update, it diffs only changed ones */}
      <VDOMChild label="Counter" value={counter} color="#fff3e0" />
      <VDOMChild label="User Name" value={name} color="#e8f5e9" />
      <VDOMChild label="Product Price" value={`₹${price}`} color="#e3f2fd" />

      <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
        <button onClick={incrementCounter} style={demoBtnStyle}>
          +1 Counter (only Counter re-renders)
        </button>
        <button onClick={() => setName(n => n + '!')} style={demoBtnStyle}>
          Update Name (only Name re-renders)
        </button>
        <button onClick={updatePrice} style={demoBtnStyle}>
          +₹100 Price (only Price re-renders)
        </button>
      </div>

      <div style={{ marginTop: '16px', padding: '12px', background: '#f5f5f5', borderRadius: '8px', fontSize: '12px', color: '#555' }}>
        <strong>How it works:</strong> Each VDOMChild is wrapped in React.memo().
        React creates a new VDOM on every state change, diffs it with the old VDOM,
        and only commits changes to real DOM nodes that actually changed.
        The other two children are skipped — zero real DOM operations.
      </div>
    </div>
  );
}

const demoBtnStyle = {
  padding: '8px 16px', background: '#FF3F6C', color: 'white',
  border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
};
