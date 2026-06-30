// ✅ Requirement 12: Jest tests for custom hooks
import { renderHook, act } from '@testing-library/react';
import { useDebounce, usePrevious } from '../hooks/useCart';

// ─── useDebounce tests ────────────────────────────────────────────────────────
describe('useDebounce custom hook', () => {
  jest.useFakeTimers();

  test('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 400));
    expect(result.current).toBe('hello');
  });

  test('debounces value update by specified delay', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 400 } }
    );

    // Change value
    rerender({ value: 'updated', delay: 400 });
    // Value should not change immediately
    expect(result.current).toBe('initial');

    // Advance timers by delay
    act(() => jest.advanceTimersByTime(400));
    expect(result.current).toBe('updated');
  });

  test('cancels previous timer when value changes rapidly', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 400),
      { initialProps: { value: 'a' } }
    );

    rerender({ value: 'ab' });
    act(() => jest.advanceTimersByTime(200)); // half the delay

    rerender({ value: 'abc' });
    act(() => jest.advanceTimersByTime(200)); // still not 400ms from 'abc'
    expect(result.current).toBe('a'); // still original

    act(() => jest.advanceTimersByTime(200)); // now 400ms from 'abc'
    expect(result.current).toBe('abc'); // final value
  });
});

// ─── usePrevious tests ────────────────────────────────────────────────────────
describe('usePrevious custom hook', () => {
  test('returns undefined on first render', () => {
    const { result } = renderHook(() => usePrevious(42));
    expect(result.current).toBeUndefined();
  });

  test('returns previous value after update', () => {
    const { result, rerender } = renderHook(
      ({ val }) => usePrevious(val),
      { initialProps: { val: 1 } }
    );
    rerender({ val: 2 });
    expect(result.current).toBe(1);

    rerender({ val: 3 });
    expect(result.current).toBe(2);
  });
});
