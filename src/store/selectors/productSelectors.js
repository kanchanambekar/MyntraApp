// ✅ Requirement 6: createSelector — memoized derived state
import { createSelector } from '@reduxjs/toolkit';

// Base selectors
const selectAllProducts = (state) => state.products.items;
const selectFilters = (state) => state.filters;
const selectCartItems = (state) => state.cart.items;
const selectCartTotal = (state) => state.cart.total;
const selectCoupon = (state) => state.cart.coupon;

// ✅ Memoized selector: filtered + sorted products
// Only recomputes when products or filters change
export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectFilters],
  (products, filters) => {
    let result = [...products];

    // Filter by category
    if (filters.category !== 'all') {
      result = result.filter((p) => p.category === filters.category);
    }

    // Filter by price range
    result = result.filter(
      (p) => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
    );

    // Filter by search query
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Filter by tags
    if (filters.tags.length > 0) {
      result = result.filter((p) =>
        filters.tags.some((tag) => p.tags.includes(tag))
      );
    }

    // Sort
    switch (filters.sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        result.sort(
          (a, b) =>
            (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp
        );
        break;
      default: // popularity
        result.sort((a, b) => b.reviews - a.reviews);
    }

    return result;
  }
);

// ✅ Memoized: cart summary with coupon applied
export const selectCartSummary = createSelector(
  [selectCartItems, selectCartTotal, selectCoupon],
  (items, total, coupon) => {
    const discount = coupon ? Math.round((total * coupon.discount) / 100) : 0;
    const delivery = total > 799 ? 0 : 49;
    const finalAmount = total - discount + delivery;
    return {
      subtotal: total,
      discount,
      delivery,
      finalAmount,
      couponCode: coupon?.code || null,
      couponPercent: coupon?.discount || 0,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      savings: total > 0 ? items.reduce((sum, i) => sum + (i.mrp - i.price) * i.quantity, 0) : 0,
    };
  }
);

// ✅ Memoized: product count by category
export const selectProductCountByCategory = createSelector(
  [selectAllProducts],
  (products) => {
    const counts = { all: products.length };
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }
);

// ✅ Memoized: check if product is in cart
export const makeSelectIsInCart = (productId, size) =>
  createSelector([selectCartItems], (items) =>
    items.some((item) => item.id === productId && item.size === size)
  );
