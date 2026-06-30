// ✅ Requirement 7: configureStore
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './slices/cartSlice';
import productsReducer from './slices/productsSlice';
import filtersReducer from './slices/filtersSlice';
import uiReducer from './slices/uiSlice';
import { productsApi } from './api/productsApi';

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    products: productsReducer,
    filters: filtersReducer,
    ui: uiReducer,
    // ✅ Requirement 13: RTK Query reducer
    [productsApi.reducerPath]: productsApi.reducer,
  },
  // ✅ Requirement 13: RTK Query middleware (caching, invalidation, polling)
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(productsApi.middleware),
  // ✅ Requirement 11: Redux DevTools (enabled by default in development)
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
