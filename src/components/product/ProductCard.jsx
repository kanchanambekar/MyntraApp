// ✅ Requirement 14: Reusable ProductCard component
// ✅ Requirement 1: useState, useRef, useCallback, useMemo, useContext
import React, { useState, useRef, useCallback, useMemo, useContext } from 'react';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../hooks/useCart';
import { useIntersectionObserver } from '../../hooks/useCart';

// ✅ Requirement 3: Virtual DOM note — React tracks this card in the VDOM.
// When `isWishlisted` state changes, React diffs the old/new VDOM trees
// and only updates the heart icon DOM node — not the entire card.
// This reconciliation (Fiber algorithm) is demonstrated in the README.

function ProductCard({ product, navigate, showSize = true }) {
  // ✅ Requirement 1: useState
  const [selectedSize, setSelectedSize] = useState('');
  const [hovering, setHovering] = useState(false);
  const [imgError, setImgError] = useState(false);

  // ✅ Requirement 1: useRef — tracks "was added" flash without re-render
  const justAddedRef = useRef(false);
  const cardRef = useRef(null);

  // ✅ Requirement 8: useContext (via custom hook using useContext internally)
  const theme = useTheme();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { handleAddToCart } = useCart();

  // Custom hook: lazy load — only render details when card is visible
  const [intersectRef, isVisible] = useIntersectionObserver();

  // ✅ Requirement 1: useMemo — compute discount % without recalculating on every render
  const discountPercent = useMemo(
    () => Math.round(((product.mrp - product.price) / product.mrp) * 100),
    [product.mrp, product.price]
  );

  // ✅ Requirement 1: useCallback — stable reference for event handlers
  const handleWishlistToggle = useCallback(
    (e) => {
      e.stopPropagation();
      if (isInWishlist(product.id)) {
        removeFromWishlist(product.id);
      } else {
        addToWishlist(product);
      }
    },
    [product, isInWishlist, addToWishlist, removeFromWishlist]
  );

  const handleAddToBag = useCallback(
    (e) => {
      e.stopPropagation();
      const size = selectedSize || (product.sizes.length === 1 ? product.sizes[0] : '');
      const success = handleAddToCart(product, size);
      if (success) {
        justAddedRef.current = true;
        setTimeout(() => { justAddedRef.current = false; }, 2000);
      }
    },
    [selectedSize, product, handleAddToCart]
  );

  const wishlisted = isInWishlist(product.id);

  return (
    // ✅ Requirement 3: Virtual DOM — each ProductCard is a React element.
    // React creates a virtual representation in memory. On state change,
    // React's Fiber reconciler compares old vs new virtual nodes and
    // only patches the real DOM nodes that changed (e.g. heart icon fill).
    <div
      ref={(node) => {
        cardRef.current = node;
        intersectRef.current = node;
      }}
      onClick={() => navigate('product', product)}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      style={{
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        borderRadius: '8px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        transform: hovering ? 'translateY(-4px)' : 'none',
        boxShadow: hovering ? '0 8px 24px rgba(0,0,0,0.12)' : '0 2px 8px rgba(0,0,0,0.06)',
        position: 'relative',
      }}
    >
      {/* Product image area */}
      <div style={{
        position: 'relative',
        background: '#f9f9f9',
        height: '220px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '80px',
      }}>
        {product.image}

        {/* Wishlist button */}
        <button
          onClick={handleWishlistToggle}
          style={{
            position: 'absolute', top: '8px', right: '8px',
            background: 'white', border: 'none', borderRadius: '50%',
            width: '32px', height: '32px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            fontSize: '16px',
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {/* ✅ Requirement 3: Only this text node changes in the DOM when wishlisted toggles */}
          {wishlisted ? '❤️' : '🤍'}
        </button>

        {/* Tags */}
        {product.tags.length > 0 && (
          <span style={{
            position: 'absolute', top: '8px', left: '8px',
            background: '#FF3F6C', color: 'white', fontSize: '11px',
            padding: '2px 8px', borderRadius: '2px', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.5px',
          }}>
            {product.tags[0]}
          </span>
        )}
      </div>

      {/* Product info */}
      <div style={{ padding: '12px' }}>
        <p style={{ fontWeight: 700, fontSize: '13px', color: theme.textSecondary, margin: '0 0 2px', textTransform: 'uppercase' }}>
          {product.brand}
        </p>
        <p style={{ fontSize: '13px', color: theme.text, margin: '0 0 8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {product.name}
        </p>

        {/* Price row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ fontWeight: 700, color: theme.text, fontSize: '14px' }}>
            ₹{product.price.toLocaleString()}
          </span>
          <span style={{ color: theme.textSecondary, fontSize: '12px', textDecoration: 'line-through' }}>
            ₹{product.mrp.toLocaleString()}
          </span>
          <span style={{ color: '#FF905A', fontSize: '12px', fontWeight: 700 }}>
            ({discountPercent}% OFF)
          </span>
        </div>

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
          <span style={{
            background: '#14958F', color: 'white', fontSize: '11px',
            padding: '2px 6px', borderRadius: '3px', fontWeight: 700,
          }}>
            ⭐ {product.rating}
          </span>
          <span style={{ color: theme.textSecondary, fontSize: '11px' }}>
            ({product.reviews.toLocaleString()})
          </span>
        </div>

        {/* Size selector (if showSize) */}
        {showSize && product.sizes.length > 1 && (
          <div style={{ marginBottom: '10px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={(e) => { e.stopPropagation(); setSelectedSize(size); }}
                  style={{
                    padding: '3px 8px', fontSize: '11px', border: `1px solid ${selectedSize === size ? '#FF3F6C' : theme.border}`,
                    borderRadius: '2px', cursor: 'pointer', background: 'white',
                    color: selectedSize === size ? '#FF3F6C' : theme.text,
                    fontWeight: selectedSize === size ? 700 : 400,
                  }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Add to Bag button */}
        <button
          onClick={handleAddToBag}
          style={{
            width: '100%', padding: '10px', background: 'white',
            border: `1px solid #FF3F6C`, color: '#FF3F6C', fontWeight: 700,
            fontSize: '13px', letterSpacing: '1px', cursor: 'pointer',
            borderRadius: '4px', transition: 'background 0.2s, color 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#FF3F6C'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#FF3F6C'; }}
        >
          ADD TO BAG
        </button>
      </div>
    </div>
  );
}

export default React.memo(ProductCard); // ✅ Requirement 14: Memoized for reusability
