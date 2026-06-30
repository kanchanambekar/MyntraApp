// ✅ Requirement 2: Custom Hooks
// ✅ Requirement 1: Uses useState, useEffect, useCallback, useRef inside custom hooks

import { useState, useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart, updateQuantity } from '../store/slices/cartSlice';
import { showToast } from '../store/slices/uiSlice';

// ─── Custom Hook 1: useCart ───────────────────────────────────────────────────
// Encapsulates all cart operations
export function useCart() {
  const dispatch = useDispatch();
  const { items, total, itemCount, checkoutStatus } = useSelector((s) => s.cart);

  const handleAddToCart = useCallback(
    (product, size) => {
      if (!size) {
        dispatch(showToast({ message: 'Please select a size', type: 'error' }));
        return false;
      }
      dispatch(addToCart({ ...product, size }));
      dispatch(showToast({ message: `${product.name} added to bag!`, type: 'success' }));
      return true;
    },
    [dispatch]
  );

  const handleRemove = useCallback(
    (id, size) => {
      dispatch(removeFromCart({ id, size }));
      dispatch(showToast({ message: 'Item removed from bag', type: 'info' }));
    },
    [dispatch]
  );

  const handleUpdateQuantity = useCallback(
    (id, size, quantity) => {
      dispatch(updateQuantity({ id, size, quantity }));
    },
    [dispatch]
  );

  return { items, total, itemCount, checkoutStatus, handleAddToCart, handleRemove, handleUpdateQuantity };
}

// ─── Custom Hook 2: useDebounce ───────────────────────────────────────────────
// Debounces a value (used for search input)
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer); // Cleanup on unmount or value change
  }, [value, delay]);

  return debouncedValue;
}

// ─── Custom Hook 3: useIntersectionObserver ───────────────────────────────────
// Detects when an element enters viewport (infinite scroll / lazy load)
export function useIntersectionObserver(options = {}) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, { threshold: 0.1, ...options });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, isIntersecting];
}

// ─── Custom Hook 4: useLocalStorage ──────────────────────────────────────────
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue];
}

// ─── Custom Hook 5: usePrevious ───────────────────────────────────────────────
// Returns the previous value of a state (demonstrates useRef for non-rendering storage)
export function usePrevious(value) {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
}
