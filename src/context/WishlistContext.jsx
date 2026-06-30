// ✅ Requirement 8: Context API — WishlistContext with useReducer
import React, { createContext, useContext, useReducer, useCallback } from 'react';

const WishlistContext = createContext(null);

function wishlistReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return state.some((p) => p.id === action.payload.id)
        ? state
        : [...state, action.payload];
    case 'REMOVE':
      return state.filter((p) => p.id !== action.payload);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

export function WishlistProvider({ children }) {
  const [wishlist, dispatch] = useReducer(wishlistReducer, []);

  const addToWishlist = useCallback(
    (product) => dispatch({ type: 'ADD', payload: product }),
    []
  );
  const removeFromWishlist = useCallback(
    (id) => dispatch({ type: 'REMOVE', payload: id }),
    []
  );
  const isInWishlist = useCallback(
    (id) => wishlist.some((p) => p.id === id),
    [wishlist]
  );
  const clearWishlist = useCallback(() => dispatch({ type: 'CLEAR' }), []);

  return (
    <WishlistContext.Provider
      value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, clearWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
