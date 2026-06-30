// ✅ Requirement 4: Filters createSlice
import { createSlice } from '@reduxjs/toolkit';

const filtersSlice = createSlice({
  name: 'filters',
  initialState: {
    category: 'all',
    priceRange: [0, 10000],
    sortBy: 'popularity',
    searchQuery: '',
    tags: [],
  },
  reducers: {
    setCategory: (state, action) => { state.category = action.payload; },
    setPriceRange: (state, action) => { state.priceRange = action.payload; },
    setSortBy: (state, action) => { state.sortBy = action.payload; },
    setSearchQuery: (state, action) => { state.searchQuery = action.payload; },
    toggleTag: (state, action) => {
      const tag = action.payload;
      state.tags = state.tags.includes(tag)
        ? state.tags.filter(t => t !== tag)
        : [...state.tags, tag];
    },
    resetFilters: (state) => {
      state.category = 'all';
      state.priceRange = [0, 10000];
      state.sortBy = 'popularity';
      state.searchQuery = '';
      state.tags = [];
    },
  },
});

export const { setCategory, setPriceRange, setSortBy, setSearchQuery, toggleTag, resetFilters } =
  filtersSlice.actions;
export default filtersSlice.reducer;
