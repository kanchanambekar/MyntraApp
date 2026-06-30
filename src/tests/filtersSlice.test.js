// ✅ Requirement 12: Jest tests for filtersSlice
import filtersReducer, {
  setCategory,
  setSortBy,
  setSearchQuery,
  toggleTag,
  resetFilters,
  setPriceRange,
} from '../store/slices/filtersSlice';

describe('filtersSlice', () => {
  const initialState = {
    category: 'all',
    priceRange: [0, 10000],
    sortBy: 'popularity',
    searchQuery: '',
    tags: [],
  };

  test('returns initial state', () => {
    expect(filtersReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  test('setCategory updates category', () => {
    const state = filtersReducer(initialState, setCategory('women'));
    expect(state.category).toBe('women');
  });

  test('setSortBy updates sort', () => {
    const state = filtersReducer(initialState, setSortBy('price-low'));
    expect(state.sortBy).toBe('price-low');
  });

  test('setSearchQuery updates query', () => {
    const state = filtersReducer(initialState, setSearchQuery('Nike'));
    expect(state.searchQuery).toBe('Nike');
  });

  test('setPriceRange updates range', () => {
    const state = filtersReducer(initialState, setPriceRange([500, 5000]));
    expect(state.priceRange).toEqual([500, 5000]);
  });

  test('toggleTag adds tag when not present', () => {
    const state = filtersReducer(initialState, toggleTag('trending'));
    expect(state.tags).toContain('trending');
  });

  test('toggleTag removes tag when already present', () => {
    let state = filtersReducer(initialState, toggleTag('trending'));
    state = filtersReducer(state, toggleTag('trending'));
    expect(state.tags).not.toContain('trending');
  });

  test('resetFilters restores initial state', () => {
    let state = filtersReducer(initialState, setCategory('men'));
    state = filtersReducer(state, setSearchQuery('Nike'));
    state = filtersReducer(state, toggleTag('new'));
    state = filtersReducer(state, resetFilters());
    expect(state).toEqual(initialState);
  });
});
