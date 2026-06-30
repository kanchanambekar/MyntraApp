import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toast: null, // { message, type: 'success'|'error'|'info' }
    isCartOpen: false,
  },
  reducers: {
    showToast: (state, action) => {
      state.toast = action.payload;
    },
    hideToast: (state) => {
      state.toast = null;
    },
    toggleCart: (state) => {
      state.isCartOpen = !state.isCartOpen;
    },
  },
});

export const { showToast, hideToast, toggleCart } = uiSlice.actions;
export default uiSlice.reducer;
