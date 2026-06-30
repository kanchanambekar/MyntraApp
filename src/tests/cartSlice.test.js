// ✅ Requirement 12: Jest + React Testing Library test cases

// ─── 1. cartSlice.test.js ─────────────────────────────────────────────────────
// Test: cartSlice reducers (Requirement 4)

import cartReducer, {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
} from '../store/slices/cartSlice';

describe('cartSlice reducers', () => {
  const initialState = {
    items: [],
    total: 0,
    itemCount: 0,
    coupon: null,
    couponStatus: 'idle',
    couponError: null,
    checkoutStatus: 'idle',
    orderId: null,
  };

  const sampleProduct = {
    id: 1,
    name: 'Floral Wrap Dress',
    brand: 'H&M',
    price: 1299,
    mrp: 2499,
    image: '👗',
    size: 'M',
  };

  test('should return initial state', () => {
    expect(cartReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  test('addToCart: adds new item to cart', () => {
    const state = cartReducer(initialState, addToCart(sampleProduct));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(1);
    expect(state.itemCount).toBe(1);
    expect(state.total).toBe(1299);
  });

  test('addToCart: increments quantity for duplicate item+size', () => {
    let state = cartReducer(initialState, addToCart(sampleProduct));
    state = cartReducer(state, addToCart(sampleProduct));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
    expect(state.total).toBe(2598);
  });

  test('addToCart: adds different size as separate item', () => {
    let state = cartReducer(initialState, addToCart(sampleProduct));
    state = cartReducer(state, addToCart({ ...sampleProduct, size: 'L' }));
    expect(state.items).toHaveLength(2);
  });

  test('removeFromCart: removes item by id+size', () => {
    let state = cartReducer(initialState, addToCart(sampleProduct));
    state = cartReducer(state, removeFromCart({ id: 1, size: 'M' }));
    expect(state.items).toHaveLength(0);
    expect(state.total).toBe(0);
    expect(state.itemCount).toBe(0);
  });

  test('updateQuantity: updates item quantity', () => {
    let state = cartReducer(initialState, addToCart(sampleProduct));
    state = cartReducer(state, updateQuantity({ id: 1, size: 'M', quantity: 3 }));
    expect(state.items[0].quantity).toBe(3);
    expect(state.total).toBe(3897);
  });

  test('updateQuantity(0): removes item from cart', () => {
    let state = cartReducer(initialState, addToCart(sampleProduct));
    state = cartReducer(state, updateQuantity({ id: 1, size: 'M', quantity: 0 }));
    expect(state.items).toHaveLength(0);
  });

  test('clearCart: empties the cart', () => {
    let state = cartReducer(initialState, addToCart(sampleProduct));
    state = cartReducer(state, clearCart());
    expect(state.items).toHaveLength(0);
    expect(state.total).toBe(0);
  });
});


// ─── 2. applyCoupon AsyncThunk tests ─────────────────────────────────────────
import { applyCoupon } from '../store/slices/cartSlice';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer2 from '../store/slices/cartSlice';

describe('applyCoupon asyncThunk', () => {
  let store;
  beforeEach(() => {
    store = configureStore({ reducer: { cart: cartReducer2 } });
  });

  test('valid coupon: sets coupon in state', async () => {
    await store.dispatch(applyCoupon('MYNTRA10'));
    const state = store.getState().cart;
    expect(state.couponStatus).toBe('succeeded');
    expect(state.coupon).toEqual({ code: 'MYNTRA10', discount: 10 });
  });

  test('invalid coupon: sets error state', async () => {
    await store.dispatch(applyCoupon('INVALID'));
    const state = store.getState().cart;
    expect(state.couponStatus).toBe('failed');
    expect(state.couponError).toBe('Invalid coupon code');
  });
});


// ─── 3. Selector tests (Requirement 6) ───────────────────────────────────────
import { selectFilteredProducts, selectCartSummary } from '../store/selectors/productSelectors';

describe('selectFilteredProducts (createSelector)', () => {
  const baseState = {
    products: {
      items: [
        { id: 1, name: 'Dress', brand: 'H&M', category: 'women', price: 1299, mrp: 2499, rating: 4.2, reviews: 100, tags: ['new'] },
        { id: 2, name: 'Chinos', brand: 'Roadster', category: 'men', price: 899, mrp: 1799, rating: 4.5, reviews: 200, tags: [] },
        { id: 3, name: 'Shoes', brand: 'Nike', category: 'footwear', price: 3999, mrp: 5999, rating: 4.7, reviews: 50, tags: ['trending'] },
      ],
    },
    filters: {
      category: 'all',
      priceRange: [0, 10000],
      sortBy: 'popularity',
      searchQuery: '',
      tags: [],
    },
  };

  test('returns all products when no filters applied', () => {
    const result = selectFilteredProducts(baseState);
    expect(result).toHaveLength(3);
  });

  test('filters by category', () => {
    const state = { ...baseState, filters: { ...baseState.filters, category: 'women' } };
    const result = selectFilteredProducts(state);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Dress');
  });

  test('filters by search query', () => {
    const state = { ...baseState, filters: { ...baseState.filters, searchQuery: 'Nike' } };
    const result = selectFilteredProducts(state);
    expect(result).toHaveLength(1);
    expect(result[0].brand).toBe('Nike');
  });

  test('sorts by price-low', () => {
    const state = { ...baseState, filters: { ...baseState.filters, sortBy: 'price-low' } };
    const result = selectFilteredProducts(state);
    expect(result[0].price).toBe(899);
    expect(result[2].price).toBe(3999);
  });

  test('filters by price range', () => {
    const state = { ...baseState, filters: { ...baseState.filters, priceRange: [500, 1500] } };
    const result = selectFilteredProducts(state);
    expect(result).toHaveLength(2);
  });

  test('is memoized — returns same reference when state unchanged', () => {
    const result1 = selectFilteredProducts(baseState);
    const result2 = selectFilteredProducts(baseState);
    expect(result1).toBe(result2); // reference equality — memoized!
  });
});

describe('selectCartSummary (createSelector)', () => {
  const baseCartState = {
    cart: {
      items: [
        { id: 1, price: 1000, mrp: 2000, quantity: 2, size: 'M' },
      ],
      total: 2000,
      coupon: null,
    },
  };

  test('calculates subtotal correctly', () => {
    const summary = selectCartSummary(baseCartState);
    expect(summary.subtotal).toBe(2000);
  });

  test('applies free delivery above ₹799', () => {
    const summary = selectCartSummary(baseCartState);
    expect(summary.delivery).toBe(0);
  });

  test('applies coupon discount', () => {
    const state = { cart: { ...baseCartState.cart, coupon: { code: 'SAVE20', discount: 20 } } };
    const summary = selectCartSummary(state);
    expect(summary.discount).toBe(400); // 20% of 2000
    expect(summary.finalAmount).toBe(1600);
  });

  test('calculates MRP savings', () => {
    const summary = selectCartSummary(baseCartState);
    expect(summary.savings).toBe(2000); // (2000-1000) * 2
  });
});
