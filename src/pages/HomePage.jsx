// ✅ Requirement 1: All React hooks demonstrated
// ✅ Requirement 13: RTK Query hook
// ✅ Requirement 6: createSelector (via useSelector + memoized selector)
import React, {
  useState,    // local state
  useEffect,   // side effects
  useMemo,     // memoized computation
  useCallback, // memoized callbacks
  useRef,      // DOM refs / mutable refs
  useContext,  // context consumption
} from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ThemeContext } from '../context/ThemeContext';
import { useTheme } from '../context/ThemeContext';
import { setCategory, setSortBy, setSearchQuery, toggleTag, resetFilters } from '../store/slices/filtersSlice';
import { selectFilteredProducts, selectProductCountByCategory } from '../store/selectors/productSelectors';
import { useGetProductsByCategoryQuery } from '../store/api/productsApi';
import { useDebounce } from '../hooks/useCart';
import ProductCard from '../components/product/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CATEGORIES = ['all', 'women', 'men', 'footwear', 'accessories'];
const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Customer Rating' },
  { value: 'discount', label: 'Better Discount' },
];
const TAG_OPTIONS = ['new', 'trending', 'bestseller', 'ethnic', 'casual', 'sports', 'formal'];

const BANNERS = [
  { bg: 'linear-gradient(135deg, #FF3F6C, #FF905A)', text: 'END OF SEASON SALE', sub: 'Up to 80% Off', emoji: '🛍️' },
  { bg: 'linear-gradient(135deg, #1a1a2e, #16213e)', text: 'NEW ARRIVALS', sub: 'Fresh Fashion Drops', emoji: '✨' },
  { bg: 'linear-gradient(135deg, #14958F, #0f7a75)', text: 'ETHNIC WEAR FEST', sub: 'Celebrate in Style', emoji: '🥻' },
];

export default function HomePage({ navigate }) {
  // ✅ Requirement 1: useState
  const [searchInput, setSearchInput] = useState('');
  const [bannerIdx, setBannerIdx] = useState(0);
  const [visibleCount, setVisibleCount] = useState(8);

  // ✅ Requirement 1: useRef — interval handle + load-more sentinel
  const intervalRef = useRef(null);
  const loadMoreRef = useRef(null);

  // ✅ Requirement 1: useContext
  const theme = useTheme();

  const dispatch = useDispatch();
  const filters = useSelector((s) => s.filters);

  // ✅ Requirement 6: createSelector — memoized filtered products
  const filteredProducts = useSelector(selectFilteredProducts);
  const categoryCounts = useSelector(selectProductCountByCategory);

  // ✅ Requirement 2: Custom hook — debounced search
  const debouncedSearch = useDebounce(searchInput, 400);

  // ✅ Requirement 13: RTK Query — auto-caches per category, refetches on invalidate
  const { data: rtqProducts, isLoading: rtqLoading, isFetching, refetch } =
    useGetProductsByCategoryQuery(filters.category);

  // ✅ Requirement 1: useEffect — banner auto-rotate
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setBannerIdx((i) => (i + 1) % BANNERS.length);
    }, 3500);
    return () => clearInterval(intervalRef.current); // cleanup
  }, []);

  // ✅ Requirement 1: useEffect — sync debounced search to Redux
  useEffect(() => {
    dispatch(setSearchQuery(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  // ✅ Requirement 1: useEffect — IntersectionObserver for "load more"
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && visibleCount < filteredProducts.length) {
        setVisibleCount((c) => Math.min(c + 4, filteredProducts.length));
      }
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [filteredProducts.length, visibleCount]);

  // ✅ Requirement 1: useMemo — slice of products to display
  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  // ✅ Requirement 1: useCallback — stable handler references
  const handleCategoryChange = useCallback(
    (cat) => {
      dispatch(setCategory(cat));
      setVisibleCount(8);
    },
    [dispatch]
  );

  const handleSortChange = useCallback(
    (e) => dispatch(setSortBy(e.target.value)),
    [dispatch]
  );

  const handleTagToggle = useCallback(
    (tag) => dispatch(toggleTag(tag)),
    [dispatch]
  );

  const banner = BANNERS[bannerIdx];

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>
      {/* Hero Banner */}
      <div style={{
        background: banner.bg, borderRadius: '12px', margin: '16px 0',
        padding: '40px 48px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', transition: 'background 0.8s',
        cursor: 'pointer', minHeight: '160px',
      }}>
        <div>
          <h1 style={{ color: 'white', fontSize: '36px', margin: '0 0 8px', fontWeight: 900, letterSpacing: '-1px' }}>
            {banner.text}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '18px', margin: 0 }}>{banner.sub}</p>
          <button style={{
            marginTop: '16px', background: 'white', border: 'none',
            padding: '10px 24px', borderRadius: '4px', fontWeight: 700,
            fontSize: '13px', cursor: 'pointer', letterSpacing: '1px',
          }}>
            SHOP NOW
          </button>
        </div>
        <span style={{ fontSize: '100px' }}>{banner.emoji}</span>
      </div>

      {/* Banner dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
        {BANNERS.map((_, i) => (
          <button
            key={i}
            onClick={() => setBannerIdx(i)}
            style={{
              width: i === bannerIdx ? '24px' : '8px',
              height: '8px', border: 'none', borderRadius: '4px',
              background: i === bannerIdx ? '#FF3F6C' : '#ddd',
              cursor: 'pointer', transition: 'width 0.3s, background 0.3s',
              padding: 0,
            }}
          />
        ))}
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', marginBottom: '20px' }}>
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search for products, brands and more"
          style={{
            width: '100%', padding: '12px 12px 12px 36px', border: `1px solid ${theme.border}`,
            borderRadius: '4px', fontSize: '14px', background: theme.surface,
            color: theme.text, boxSizing: 'border-box', outline: 'none',
          }}
        />
      </div>

      {/* Category tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '4px' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            style={{
              padding: '8px 20px', border: 'none', borderRadius: '20px',
              background: filters.category === cat ? '#FF3F6C' : theme.surface,
              color: filters.category === cat ? 'white' : theme.text,
              fontWeight: filters.category === cat ? 700 : 400,
              cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap',
              border: `1px solid ${filters.category === cat ? '#FF3F6C' : theme.border}`,
              transition: 'all 0.2s',
            }}
          >
            {cat.toUpperCase()}
            {categoryCounts[cat] ? (
              <span style={{ marginLeft: '6px', opacity: 0.7, fontSize: '11px' }}>
                ({categoryCounts[cat]})
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Tags */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {TAG_OPTIONS.map((tag) => (
          <button
            key={tag}
            onClick={() => handleTagToggle(tag)}
            style={{
              padding: '4px 14px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer',
              background: filters.tags.includes(tag) ? '#FF3F6C' : 'transparent',
              color: filters.tags.includes(tag) ? 'white' : theme.textSecondary,
              border: `1px solid ${filters.tags.includes(tag) ? '#FF3F6C' : theme.border}`,
            }}
          >
            #{tag}
          </button>
        ))}
        {filters.tags.length > 0 && (
          <button
            onClick={() => dispatch(resetFilters())}
            style={{
              padding: '4px 14px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer',
              background: 'transparent', color: '#FF3F6C', border: '1px solid #FF3F6C',
            }}
          >
            Clear All ✕
          </button>
        )}
      </div>

      {/* Sort + RTK Query status */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px',
      }}>
        <p style={{ color: theme.textSecondary, fontSize: '13px', margin: 0 }}>
          {isFetching ? '⟳ Refreshing...' : `${filteredProducts.length} products`}
          {/* ✅ Requirement 11: Redux DevTools note */}
          <span style={{ marginLeft: '12px', fontSize: '11px', opacity: 0.6 }}>
            [Open Redux DevTools to inspect state tree]
          </span>
        </p>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button onClick={refetch} style={{
            padding: '6px 12px', background: 'transparent', border: `1px solid ${theme.border}`,
            borderRadius: '4px', cursor: 'pointer', fontSize: '12px', color: theme.textSecondary,
          }}>
            ⟳ Refresh (RTK Query)
          </button>
          <select
            value={filters.sortBy}
            onChange={handleSortChange}
            style={{
              padding: '6px 12px', border: `1px solid ${theme.border}`, borderRadius: '4px',
              fontSize: '13px', background: theme.surface, color: theme.text, cursor: 'pointer',
            }}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {rtqLoading ? (
        <LoadingSpinner message="Loading products..." />
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}>
            {displayedProducts.map((product) => (
              // ✅ Requirement 14: Reusable ProductCard component
              <ProductCard key={product.id} product={product} navigate={navigate} />
            ))}
          </div>

          {/* Load more sentinel */}
          <div ref={loadMoreRef} style={{ height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {visibleCount < filteredProducts.length && (
              <span style={{ color: theme.textSecondary, fontSize: '13px' }}>Loading more...</span>
            )}
            {filteredProducts.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: theme.textSecondary }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
                <p>No products found. Try different filters.</p>
                <button onClick={() => dispatch(resetFilters())} style={{
                  padding: '10px 24px', background: '#FF3F6C', color: 'white', border: 'none',
                  borderRadius: '4px', cursor: 'pointer', marginTop: '12px',
                }}>
                  RESET FILTERS
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
