// ✅ Requirement 5: createAsyncThunk (applyCoupon, checkoutOrder)
// ✅ Requirement 6: createSelector (selectCartSummary)
import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectCartSummary } from '../store/selectors/productSelectors';
import { applyCoupon, checkoutOrder, removeCoupon } from '../store/slices/cartSlice';
import { useCart } from '../hooks/useCart';
import { useTheme } from '../context/ThemeContext';

export default function CartPage({ navigate }) {
  const dispatch = useDispatch();
  const theme = useTheme();
  const { items, handleRemove, handleUpdateQuantity } = useCart();

  // ✅ Requirement 6: memoized cart summary selector
  const summary = useSelector(selectCartSummary);
  const couponStatus = useSelector((s) => s.cart.couponStatus);
  const couponError = useSelector((s) => s.cart.couponError);
  const checkoutStatus = useSelector((s) => s.cart.checkoutStatus);
  const orderId = useSelector((s) => s.cart.orderId);

  const [couponInput, setCouponInput] = useState('');

  // ✅ Requirement 5: Dispatching createAsyncThunk
  const handleApplyCoupon = useCallback(() => {
    if (couponInput.trim()) dispatch(applyCoupon(couponInput.trim()));
  }, [couponInput, dispatch]);

  const handleCheckout = useCallback(() => {
    dispatch(checkoutOrder({ items }));
  }, [dispatch, items]);

  if (orderId) {
    return (
      <div style={{ maxWidth: '600px', margin: '60px auto', textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '80px', marginBottom: '16px' }}>🎉</div>
        <h2 style={{ color: '#FF3F6C', fontSize: '28px' }}>Order Placed!</h2>
        <p style={{ color: theme.textSecondary, fontSize: '16px' }}>
          Your order <strong>{orderId}</strong> has been placed successfully.
        </p>
        <button
          onClick={() => navigate('home')}
          style={{
            marginTop: '20px', background: '#FF3F6C', color: 'white', border: 'none',
            padding: '12px 32px', borderRadius: '4px', fontSize: '15px', fontWeight: 700, cursor: 'pointer',
          }}
        >
          CONTINUE SHOPPING
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '60px auto', textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '80px', marginBottom: '16px' }}>🛍️</div>
        <h2 style={{ color: theme.text }}>Your bag is empty</h2>
        <p style={{ color: theme.textSecondary }}>Add items to it now.</p>
        <button
          onClick={() => navigate('home')}
          style={{
            background: '#FF3F6C', color: 'white', border: 'none',
            padding: '12px 32px', borderRadius: '4px', fontWeight: 700, cursor: 'pointer',
          }}
        >
          SHOP NOW
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 16px' }}>
      <h2 style={{ color: theme.text, marginBottom: '24px', fontSize: '20px', fontWeight: 700 }}>
        My Bag ({summary.itemCount} items)
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px' }}>
        {/* Cart Items */}
        <div>
          {items.map((item) => (
            <div key={`${item.id}-${item.size}`} style={{
              background: theme.surface, border: `1px solid ${theme.border}`,
              borderRadius: '8px', padding: '16px', marginBottom: '12px',
              display: 'flex', gap: '16px', alignItems: 'flex-start',
            }}>
              {/* Emoji image */}
              <div style={{
                width: '90px', height: '90px', background: '#f9f9f9', borderRadius: '6px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', flexShrink: 0,
              }}>
                {item.image}
              </div>

              {/* Details */}
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, color: theme.textSecondary, fontSize: '12px', margin: '0 0 2px', textTransform: 'uppercase' }}>
                  {item.brand}
                </p>
                <p style={{ fontSize: '14px', color: theme.text, margin: '0 0 6px' }}>{item.name}</p>
                <p style={{ fontSize: '12px', color: theme.textSecondary, margin: '0 0 10px' }}>
                  Size: <strong>{item.size}</strong>
                </p>

                {/* Quantity */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button
                    onClick={() => handleUpdateQuantity(item.id, item.size, item.quantity - 1)}
                    style={qtyBtnStyle}
                  >−</button>
                  <span style={{ fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleUpdateQuantity(item.id, item.size, item.quantity + 1)}
                    style={qtyBtnStyle}
                  >+</button>
                </div>
              </div>

              {/* Price + Remove */}
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontWeight: 700, color: theme.text, margin: '0 0 4px' }}>
                  ₹{(item.price * item.quantity).toLocaleString()}
                </p>
                <p style={{ fontSize: '12px', color: theme.textSecondary, textDecoration: 'line-through', margin: '0 0 10px' }}>
                  ₹{(item.mrp * item.quantity).toLocaleString()}
                </p>
                <button
                  onClick={() => handleRemove(item.id, item.size)}
                  style={{
                    background: 'none', border: 'none', color: '#FF3F6C',
                    fontSize: '12px', cursor: 'pointer', fontWeight: 600,
                  }}
                >
                  REMOVE
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Price Details */}
        <div>
          {/* Coupon */}
          <div style={{
            background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: '8px', padding: '16px', marginBottom: '16px',
          }}>
            <p style={{ fontWeight: 700, color: theme.text, marginBottom: '12px', fontSize: '14px' }}>
              APPLY COUPON
            </p>

            {summary.couponCode ? (
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: '#e8f5e9', padding: '10px 14px', borderRadius: '4px',
                border: '1px solid #4caf50',
              }}>
                <span style={{ color: '#2e7d32', fontWeight: 700, fontSize: '14px' }}>
                  ✓ {summary.couponCode} applied! {summary.couponPercent}% off
                </span>
                <button
                  onClick={() => dispatch(removeCoupon())}
                  style={{ background: 'none', border: 'none', color: '#c62828', cursor: 'pointer', fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  style={{
                    flex: 1, padding: '8px 12px', border: `1px solid ${theme.border}`,
                    borderRadius: '4px', fontSize: '13px',
                  }}
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={couponStatus === 'loading' || !couponInput}
                  style={{
                    padding: '8px 16px', background: '#FF3F6C', color: 'white', border: 'none',
                    borderRadius: '4px', fontWeight: 700, cursor: 'pointer', fontSize: '13px',
                    opacity: !couponInput ? 0.6 : 1,
                  }}
                >
                  {couponStatus === 'loading' ? '...' : 'APPLY'}
                </button>
              </div>
            )}
            {couponError && (
              <p style={{ color: '#c62828', fontSize: '12px', margin: '8px 0 0' }}>✗ {couponError}</p>
            )}
            <p style={{ fontSize: '11px', color: theme.textSecondary, marginTop: '8px' }}>
              Try: MYNTRA10, SAVE20, FIRST50
            </p>
          </div>

          {/* Price breakdown */}
          <div style={{
            background: theme.surface, border: `1px solid ${theme.border}`,
            borderRadius: '8px', padding: '16px',
          }}>
            <p style={{ fontWeight: 700, color: theme.text, marginBottom: '16px', fontSize: '14px', letterSpacing: '0.5px' }}>
              PRICE DETAILS
            </p>
            {[
              { label: `Price (${summary.itemCount} items)`, value: `₹${summary.subtotal.toLocaleString()}` },
              { label: 'Discount', value: `-₹${summary.discount.toLocaleString()}`, color: '#4caf50' },
              { label: 'You saved on MRP', value: `-₹${summary.savings.toLocaleString()}`, color: '#4caf50' },
              { label: 'Delivery Charges', value: summary.delivery === 0 ? 'FREE' : `₹${summary.delivery}`, color: summary.delivery === 0 ? '#4caf50' : theme.text },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontSize: '14px', color: theme.textSecondary }}>{label}</span>
                <span style={{ fontSize: '14px', color: color || theme.text, fontWeight: color ? 700 : 400 }}>{value}</span>
              </div>
            ))}
            <div style={{ borderTop: `1px dashed ${theme.border}`, paddingTop: '12px', marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '16px', fontWeight: 700, color: theme.text }}>Total Amount</span>
                <span style={{ fontSize: '16px', fontWeight: 700, color: theme.text }}>
                  ₹{summary.finalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* ✅ Requirement 5: createAsyncThunk dispatch */}
            <button
              onClick={handleCheckout}
              disabled={checkoutStatus === 'loading'}
              style={{
                width: '100%', marginTop: '16px', padding: '14px',
                background: checkoutStatus === 'loading' ? '#ccc' : '#FF3F6C',
                color: 'white', border: 'none', borderRadius: '4px',
                fontWeight: 700, fontSize: '14px', cursor: checkoutStatus === 'loading' ? 'not-allowed' : 'pointer',
                letterSpacing: '1px',
              }}
            >
              {checkoutStatus === 'loading' ? 'PLACING ORDER...' : 'PLACE ORDER'}
            </button>

            <p style={{ textAlign: 'center', color: theme.textSecondary, fontSize: '11px', marginTop: '10px' }}>
              🔒 Safe and Secure Payments
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const qtyBtnStyle = {
  width: '28px', height: '28px', border: '1px solid #ccc', borderRadius: '4px',
  background: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '16px',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
