// WishlistPage
import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';
import ProductCard from '../components/product/ProductCard';

export default function WishlistPage({ navigate }) {
  const { wishlist, clearWishlist } = useWishlist();
  const theme = useTheme();

  if (wishlist.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '60px auto', textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '80px', marginBottom: '16px' }}>❤️</div>
        <h2 style={{ color: theme.text }}>Your wishlist is empty</h2>
        <p style={{ color: theme.textSecondary }}>Save items you love and revisit them later!</p>
        <button
          onClick={() => navigate('home')}
          style={{
            background: '#FF3F6C', color: 'white', border: 'none',
            padding: '12px 32px', borderRadius: '4px', fontWeight: 700, cursor: 'pointer', marginTop: '16px',
          }}
        >
          START EXPLORING
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ color: theme.text, margin: 0 }}>My Wishlist ({wishlist.length})</h2>
        <button onClick={clearWishlist} style={{
          color: '#FF3F6C', background: 'none', border: '1px solid #FF3F6C',
          padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 700,
        }}>
          Clear All
        </button>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: '16px',
      }}>
        {wishlist.map((product) => (
          <ProductCard key={product.id} product={product} navigate={navigate} />
        ))}
      </div>
    </div>
  );
}
