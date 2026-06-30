// ✅ Requirement 1: useState, useEffect, useRef, useMemo
// ✅ Requirement 13: RTK Query useGetProductByIdQuery
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useGetProductByIdQuery } from '../store/api/productsApi';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function ProductDetailPage({ product, navigate }) {
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [sizeError, setSizeError] = useState('');
  const addBtnRef = useRef(null);

  const theme = useTheme();
  const { handleAddToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  // ✅ Requirement 13: RTK Query — fetch by ID with automatic caching
  const { data: fetchedProduct, isLoading, isError } =
    useGetProductByIdQuery(product?.id, { skip: !product?.id });

  const p = fetchedProduct || product;
  const wishlisted = p ? isInWishlist(p.id) : false;

  // ✅ Requirement 1: useEffect — reset state when product changes
  useEffect(() => {
    setSelectedSize('');
    setSizeError('');
    window.scrollTo(0, 0);
  }, [product?.id]);

  // ✅ Requirement 1: useMemo — computed values
  const discountPercent = useMemo(
    () => p ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0,
    [p]
  );

  const TABS = useMemo(() => ({
    description: {
      label: 'Description',
      content: (
        <div style={{ lineHeight: 1.8, color: theme.textSecondary }}>
          <p>A stylish addition to your wardrobe from <strong>{p?.brand}</strong>. Made with premium quality material for all-day comfort and style.</p>
          <ul style={{ paddingLeft: '20px' }}>
            <li>Premium quality fabric</li>
            <li>Regular fit</li>
            <li>Machine washable</li>
            <li>Country of origin: India</li>
          </ul>
        </div>
      ),
    },
    reviews: {
      label: 'Reviews',
      content: (
        <div>
          {[
            { user: 'Priya S.', rating: 5, text: 'Amazing quality! Exactly as shown in the image.' },
            { user: 'Rahul M.', rating: 4, text: 'Good product, comfortable fit. Delivery was fast!' },
            { user: 'Anita K.', rating: 5, text: 'Love it! Will definitely buy more from this brand.' },
          ].map((review, i) => (
            <div key={i} style={{
              borderBottom: `1px solid ${theme.border}`, paddingBottom: '16px', marginBottom: '16px',
            }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{
                  background: '#14958F', color: 'white', padding: '2px 8px',
                  borderRadius: '3px', fontSize: '12px', fontWeight: 700,
                }}>
                  ⭐ {review.rating}
                </span>
                <span style={{ fontWeight: 600, fontSize: '14px', color: theme.text }}>{review.user}</span>
              </div>
              <p style={{ margin: 0, fontSize: '14px', color: theme.textSecondary }}>{review.text}</p>
            </div>
          ))}
        </div>
      ),
    },
  }), [p, theme]);

  const handleAddToBag = () => {
    if (!selectedSize && p.sizes.length > 1) {
      setSizeError('Please select a size');
      addBtnRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const size = selectedSize || p.sizes[0];
    handleAddToCart(p, size);
    setSizeError('');
  };

  if (isLoading) return <LoadingSpinner message="Loading product..." />;
  if (isError || !p) return (
    <div style={{ textAlign: 'center', padding: '60px' }}>
      <p>Product not found.</p>
      <button onClick={() => navigate('home')}>Back to Home</button>
    </div>
  );

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Breadcrumb */}
      <p style={{ color: theme.textSecondary, fontSize: '13px', marginBottom: '20px' }}>
        <span onClick={() => navigate('home')} style={{ cursor: 'pointer', color: '#FF3F6C' }}>Home</span>
        {' / '}{p.category}{' / '}{p.brand}{' / '}{p.name}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
        {/* Image */}
        <div style={{
          background: '#f9f9f9', borderRadius: '12px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          minHeight: '400px', fontSize: '140px', position: 'relative',
        }}>
          {p.image}
          <button
            onClick={() => wishlisted ? removeFromWishlist(p.id) : addToWishlist(p)}
            style={{
              position: 'absolute', top: '16px', right: '16px',
              background: 'white', border: 'none', borderRadius: '50%',
              width: '40px', height: '40px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}
          >
            {wishlisted ? '❤️' : '🤍'}
          </button>
        </div>

        {/* Details */}
        <div>
          <p style={{ fontWeight: 700, fontSize: '20px', color: theme.textSecondary, margin: '0 0 4px', textTransform: 'uppercase' }}>
            {p.brand}
          </p>
          <h1 style={{ fontSize: '22px', color: theme.text, margin: '0 0 16px', fontWeight: 400 }}>
            {p.name}
          </h1>

          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <span style={{
              background: '#14958F', color: 'white', padding: '4px 10px',
              borderRadius: '4px', fontSize: '13px', fontWeight: 700,
            }}>
              ⭐ {p.rating}
            </span>
            <span style={{ color: theme.textSecondary, fontSize: '14px' }}>
              | {p.reviews.toLocaleString()} ratings
            </span>
          </div>

          {/* Price */}
          <div style={{ background: '#f5f5f5', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
              <span style={{ fontSize: '28px', fontWeight: 700, color: theme.text }}>
                ₹{p.price.toLocaleString()}
              </span>
              <span style={{ fontSize: '16px', color: theme.textSecondary, textDecoration: 'line-through' }}>
                ₹{p.mrp.toLocaleString()}
              </span>
              <span style={{ fontSize: '16px', color: '#FF905A', fontWeight: 700 }}>
                ({discountPercent}% off)
              </span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#4caf50' }}>
              inclusive of all taxes
            </p>
          </div>

          {/* Size selector */}
          {p.sizes.length > 1 && (
            <div style={{ marginBottom: '20px' }}>
              <p style={{ fontWeight: 700, fontSize: '14px', color: theme.text, margin: '0 0 10px' }}>
                SELECT SIZE
                {sizeError && <span style={{ color: '#FF3F6C', fontWeight: 400, marginLeft: '12px', fontSize: '12px' }}>← {sizeError}</span>}
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {p.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => { setSelectedSize(size); setSizeError(''); }}
                    style={{
                      width: '52px', height: '52px', border: `2px solid ${selectedSize === size ? '#FF3F6C' : theme.border}`,
                      borderRadius: '50%', background: 'white', cursor: 'pointer',
                      fontWeight: selectedSize === size ? 700 : 400,
                      color: selectedSize === size ? '#FF3F6C' : theme.text,
                      fontSize: '13px',
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* CTA buttons */}
          <div ref={addBtnRef} style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
            <button
              onClick={handleAddToBag}
              style={{
                flex: 1, padding: '16px', background: '#FF3F6C', color: 'white',
                border: 'none', borderRadius: '4px', fontWeight: 700, fontSize: '14px',
                cursor: 'pointer', letterSpacing: '1px',
              }}
            >
              ADD TO BAG
            </button>
            <button
              onClick={() => wishlisted ? removeFromWishlist(p.id) : addToWishlist(p)}
              style={{
                flex: 1, padding: '16px', background: 'white', color: theme.text,
                border: `1px solid ${theme.border}`, borderRadius: '4px',
                fontWeight: 700, fontSize: '14px', cursor: 'pointer',
              }}
            >
              {wishlisted ? '❤️ WISHLISTED' : '🤍 WISHLIST'}
            </button>
          </div>

          {/* Delivery info */}
          <div style={{
            border: `1px solid ${theme.border}`, borderRadius: '8px', padding: '16px', marginBottom: '20px',
          }}>
            <p style={{ fontWeight: 700, color: theme.text, margin: '0 0 10px', fontSize: '14px' }}>
              DELIVERY OPTIONS
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: theme.textSecondary }}>
              <span>📦 Free Delivery on orders above ₹799</span>
              <span>🔄 Easy 30-day returns & exchange</span>
              <span>🛡️ 100% Authentic products</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ marginTop: '32px', borderTop: `1px solid ${theme.border}`, paddingTop: '24px' }}>
        <div style={{ display: 'flex', gap: '0', borderBottom: `1px solid ${theme.border}`, marginBottom: '20px' }}>
          {Object.entries(TABS).map(([key, { label }]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              style={{
                padding: '12px 24px', background: 'none', border: 'none', cursor: 'pointer',
                fontWeight: activeTab === key ? 700 : 400,
                color: activeTab === key ? '#FF3F6C' : theme.textSecondary,
                borderBottom: activeTab === key ? '2px solid #FF3F6C' : '2px solid transparent',
                fontSize: '14px', letterSpacing: '0.5px',
              }}
            >
              {label}
            </button>
          ))}
        </div>
        {TABS[activeTab]?.content}
      </div>
    </div>
  );
}
