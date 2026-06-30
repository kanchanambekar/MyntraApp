<<<<<<< HEAD
# 🛍️ Myntra Shopping Portal — React Full Stack Demo

A production-grade Myntra-style shopping portal demonstrating all 14 React + Redux patterns.

---

## 📁 Project Structure

```
src/
├── App.jsx                          # Root: Provider + Context + Suspense + Router
├── pages/
│   ├── HomePage.jsx                 # All hooks + RTK Query + Selectors
│   ├── CartPage.jsx                 # AsyncThunk + Selectors + createSlice
│   ├── ProductDetailPage.jsx        # RTK Query + useEffect + useMemo
│   └── WishlistPage.jsx             # Context API consumption
├── components/
│   ├── layout/Navbar.jsx            # useRef + useEffect + useContext
│   ├── product/ProductCard.jsx      # ALL hooks + useMemo + useCallback + React.memo
│   └── common/
│       ├── ErrorBoundary.jsx        # Class component + getDerivedStateFromError
│       ├── LoadingSpinner.jsx       # Suspense fallback
│       ├── Toast.jsx                # useEffect auto-dismiss
│       └── VirtualDOMDemo.jsx       # Live VDOM reconciliation demo
├── store/
│   ├── store.js                     # configureStore + RTK Query middleware
│   ├── slices/
│   │   ├── cartSlice.js             # createSlice + createAsyncThunk
│   │   ├── productsSlice.js         # createSlice + createAsyncThunk
│   │   ├── filtersSlice.js          # createSlice
│   │   └── uiSlice.js               # createSlice (toast)
│   ├── selectors/
│   │   └── productSelectors.js      # createSelector (memoized)
│   └── api/
│       └── productsApi.js           # createApi + RTK Query endpoints
├── hooks/
│   └── useCart.js                   # Custom hooks: useCart, useDebounce, useIntersectionObserver
├── context/
│   ├── ThemeContext.jsx              # Context API (ThemeProvider)
│   └── WishlistContext.jsx          # Context API (WishlistProvider + useReducer)
└── tests/
    ├── cartSlice.test.js            # Jest: reducer + asyncThunk + selector tests
    └── ProductCard.test.jsx         # RTL + jest.mock (Mockito equivalent)
```

---

## ✅ Requirements Coverage Map

| # | Requirement | File(s) |
|---|------------|---------|
| 1 | All React Hooks | `ProductCard.jsx`, `HomePage.jsx`, `Navbar.jsx` |
| 2 | Custom Hook | `useCart.js` (useCart, useDebounce, useIntersectionObserver) |
| 3 | Virtual DOM + Reconciliation | `VirtualDOMDemo.jsx`, `ProductCard.jsx` (React.memo + keys) |
| 4 | createSlice (reducers + actions) | `cartSlice.js`, `productsSlice.js`, `filtersSlice.js` |
| 5 | createAsyncThunk | `cartSlice.js` (applyCoupon, checkoutOrder), `productsSlice.js` |
| 6 | createSelector | `productSelectors.js` (selectFilteredProducts, selectCartSummary) |
| 7 | configureStore | `store.js` |
| 8 | Context API | `ThemeContext.jsx`, `WishlistContext.jsx` |
| 9 | Error Boundaries + Suspense | `ErrorBoundary.jsx`, `App.jsx` (React.lazy + Suspense) |
| 10 | Code Splitting | `App.jsx` (React.lazy for all pages) |
| 11 | Redux Debugging | `store.js` (devTools: true), comments in `HomePage.jsx` |
| 12 | Jest + Mockito (jest.mock) | `cartSlice.test.js`, `ProductCard.test.jsx` |
| 13 | RTK Query | `productsApi.js`, `HomePage.jsx`, `ProductDetailPage.jsx` |
| 14 | Component Reusability | `ProductCard.jsx` (React.memo), `LoadingSpinner.jsx`, `Toast.jsx` |

---

## 🪝 React Hooks — All 6 in One Component

### In `ProductCard.jsx`:
```jsx
const [selectedSize, setSelectedSize] = useState('');        // useState
const justAddedRef = useRef(null);                           // useRef
const theme = useTheme();                                    // useContext (via custom hook)
const discountPercent = useMemo(() => ..., [p.mrp, p.price]); // useMemo
const handleWishlist = useCallback(() => ..., [product]);    // useCallback
```

### In `HomePage.jsx`:
```jsx
useEffect(() => {                                            // useEffect
  intervalRef.current = setInterval(() => setBannerIdx(...), 3500);
  return () => clearInterval(intervalRef.current); // cleanup!
}, []);
```

---

## 🏪 Redux Toolkit Patterns

### createSlice (Requirement 4)
```js
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => { ... },     // Immer-powered mutation
    removeFromCart: (state, action) => { ... },
    updateQuantity: (state, action) => { ... },
  },
  extraReducers: (builder) => {                // Handle async thunks
    builder.addCase(applyCoupon.fulfilled, (state, action) => { ... })
  }
});
export const { addToCart, removeFromCart } = cartSlice.actions; // Auto-generated
```

### createAsyncThunk (Requirement 5)
```js
export const applyCoupon = createAsyncThunk(
  'cart/applyCoupon',
  async (couponCode, { rejectWithValue }) => {
    // pending → fulfilled → rejected lifecycle
    await api.validateCoupon(couponCode);
    return { code, discount };
  }
);
```

### createSelector (Requirement 6)
```js
export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectFilters],  // input selectors
  (products, filters) => {             // result function — only runs when inputs change
    return products.filter(...).sort(...);
  }
);
// Same reference returned when state didn't change → prevents re-renders
```

### RTK Query (Requirement 13)
```js
const { data, isLoading, isFetching, refetch } = useGetProductsByCategoryQuery('women');
// Automatic: caching, deduplication, background refetching, cache invalidation
```

---

## 🔍 Redux DevTools (Requirement 11)

1. Install **Redux DevTools Extension** in Chrome/Firefox
2. Run the app — open DevTools → Redux tab
3. You'll see:
   - Real-time action log: `cart/addToCart`, `cart/applyCoupon/pending`, etc.
   - State diff: before/after each action
   - Time-travel debugging: replay actions
   - **Action dispatch** from DevTools console

```js
// store.js
export const store = configureStore({
  devTools: process.env.NODE_ENV !== 'production', // Auto-enabled in dev
});
```

---

## 🧪 Running Tests (Requirement 12)

```bash
npm test                    # Run all tests
npm run test:coverage       # Coverage report
```

### Test patterns:
```js
// Reducer unit test (pure function)
test('addToCart adds item', () => {
  const state = cartReducer(undefined, addToCart(product));
  expect(state.items).toHaveLength(1);
});

// Async thunk test
test('valid coupon sets state', async () => {
  await store.dispatch(applyCoupon('MYNTRA10'));
  expect(store.getState().cart.coupon.discount).toBe(10);
});

// jest.mock() = Mockito equivalent in React
jest.mock('../hooks/useCart', () => ({
  useCart: () => ({ handleAddToCart: jest.fn() })
}));
```

---

## 🚀 Setup

```bash
npm install
npm start          # http://localhost:3000
npm test           # Run Jest tests
```

### Coupons to test:
- `MYNTRA10` → 10% off
- `SAVE20` → 20% off  
- `FIRST50` → 50% off

---

## 🔑 Key Design Decisions

1. **No React Router** — using state-based navigation for simplicity (real app: React Router v6)
2. **Emoji as images** — avoids external image hosting; replace with `<img>` tags in production
3. **Simulated API** — `queryFn` in RTK Query simulates server delay; replace with real `baseUrl`
4. **RTK Query + Redux** — both used intentionally to demonstrate both patterns; typically pick one
=======
# MyntraApp
Application similar to Myntra - Shopping portal
>>>>>>> f245ebbd0491c8fcf8d9b37ea773a511262a3d23
