// ✅ Requirement 1: useRef, useEffect, useState, useContext
import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useTheme } from '../../context/ThemeContext';
import { useWishlist } from '../../context/WishlistContext';

function Navbar({ navigate, currentPage }) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // ✅ Requirement 1: useRef — direct DOM access for focus management
  const searchRef = useRef(null);

  const theme = useTheme();
  const { wishlist } = useWishlist();
  const cartItemCount = useSelector((s) => s.cart.itemCount);

  // ✅ Requirement 1: useEffect — side effect: scroll listener
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll); // cleanup
  }, []);

  // ✅ Requirement 1: useEffect — focus search input when opened
  useEffect(() => {
    if (searchOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [searchOpen]);

  const navStyle = {
    position: 'sticky', top: 0, zIndex: 100,
    background: theme.surface,
    boxShadow: scrolled ? '0 2px 12px rgba(0,0,0,0.12)' : '0 1px 0 rgba(0,0,0,0.08)',
    transition: 'box-shadow 0.2s',
  };

  return (
    <nav style={navStyle}>
      {/* Top strip */}
      <div style={{
        background: '#FF3F6C', color: 'white', textAlign: 'center',
        fontSize: '11px', padding: '5px', fontWeight: 600, letterSpacing: '1px',
      }}>
        FREE DELIVERY ON ORDERS ABOVE ₹799 | USE CODE MYNTRA10 FOR 10% OFF
      </div>

      {/* Main nav */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', height: '60px', maxWidth: '1200px', margin: '0 auto',
      }}>
        {/* Logo */}
        <div
          onClick={() => navigate('home')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <span style={{
            fontSize: '26px', fontWeight: 900, color: '#FF3F6C',
            fontFamily: 'Georgia, serif', letterSpacing: '-1px',
          }}>
            myntra
          </span>
        </div>

        {/* Category nav */}
        <div style={{ display: 'flex', gap: '24px' }}>
          {['MEN', 'WOMEN', 'KIDS', 'HOME & LIVING', 'BEAUTY', 'STUDIO'].map((cat) => (
            <span
              key={cat}
              style={{
                fontSize: '13px', fontWeight: 700, color: theme.text,
                cursor: 'pointer', letterSpacing: '0.5px', padding: '4px 0',
                borderBottom: '2px solid transparent',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={(e) => (e.target.style.borderBottomColor = '#FF3F6C')}
              onMouseLeave={(e) => (e.target.style.borderBottomColor = 'transparent')}
            >
              {cat}
            </span>
          ))}
        </div>

        {/* Right icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* Search */}
          {searchOpen ? (
            <input
              ref={searchRef}
              placeholder="Search for products, brands..."
              onBlur={() => setSearchOpen(false)}
              style={{
                padding: '6px 12px', border: `1px solid ${theme.border}`,
                borderRadius: '4px', fontSize: '13px', outline: 'none', width: '220px',
              }}
            />
          ) : (
            <button onClick={() => setSearchOpen(true)} style={iconBtnStyle}>
              🔍
              <span style={iconLabelStyle}>Search</span>
            </button>
          )}

          {/* Profile */}
          <button style={iconBtnStyle}>
            👤
            <span style={iconLabelStyle}>Profile</span>
          </button>

          {/* Wishlist */}
          <button onClick={() => navigate('wishlist')} style={{
            ...iconBtnStyle,
            color: currentPage === 'wishlist' ? '#FF3F6C' : theme.text,
            position: 'relative',
          }}>
            ❤️
            <span style={iconLabelStyle}>Wishlist</span>
            {wishlist.length > 0 && (
              <span style={badgeStyle}>{wishlist.length}</span>
            )}
          </button>

          {/* Cart Bag */}
          <button onClick={() => navigate('cart')} style={{
            ...iconBtnStyle,
            color: currentPage === 'cart' ? '#FF3F6C' : theme.text,
            position: 'relative',
          }}>
            🛍️
            <span style={iconLabelStyle}>Bag</span>
            {cartItemCount > 0 && (
              <span style={badgeStyle}>{cartItemCount}</span>
            )}
          </button>

          {/* Theme toggle */}
          <button
            onClick={theme.toggleTheme}
            style={{ ...iconBtnStyle, fontSize: '18px' }}
            title="Toggle theme"
          >
            {theme.isDark ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </nav>
  );
}

const iconBtnStyle = {
  display: 'flex', flexDirection: 'column', alignItems: 'center',
  background: 'none', border: 'none', cursor: 'pointer',
  fontSize: '20px', gap: '2px', padding: '4px', borderRadius: '4px',
};

const iconLabelStyle = {
  fontSize: '10px', fontWeight: 600, letterSpacing: '0.5px',
  color: '#333', textTransform: 'uppercase',
};

const badgeStyle = {
  position: 'absolute', top: '-2px', right: '-2px',
  background: '#FF3F6C', color: 'white', borderRadius: '50%',
  width: '16px', height: '16px', fontSize: '10px',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontWeight: 700,
};

export default Navbar;
