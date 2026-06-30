// ✅ Requirement 4: createSlice (reducers + actions)
// ✅ Requirement 5: createAsyncThunk
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// ✅ Requirement 5: createAsyncThunk — async cart operations
export const applyCoupon = createAsyncThunk(
  'cart/applyCoupon',
  async (couponCode, { rejectWithValue }) => {
    try {
      // Simulated API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      const validCoupons = {
        MYNTRA10: 10,
        SAVE20: 20,
        FIRST50: 50,
      };
      if (validCoupons[couponCode.toUpperCase()]) {
        return {
          code: couponCode.toUpperCase(),
          discount: validCoupons[couponCode.toUpperCase()],
        };
      }
      return rejectWithValue('Invalid coupon code');
    } catch (err) {
      return rejectWithValue('Network error');
    }
  }
);

export const checkoutOrder = createAsyncThunk(
  'cart/checkoutOrder',
  async (orderData, { getState, rejectWithValue }) => {
    try {
      const { cart } = getState();
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const orderId = `MYN-${Date.now()}`;
      return { orderId, items: cart.items, total: cart.total };
    } catch (err) {
      return rejectWithValue('Checkout failed. Please try again.');
    }
  }
);

const initialState = {
  items: [],
  total: 0,
  itemCount: 0,
  coupon: null,
  couponStatus: 'idle', // idle | loading | succeeded | failed
  couponError: null,
  checkoutStatus: 'idle',
  orderId: null,
};

// ✅ Requirement 4: createSlice with reducers and auto-generated actions
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;
      const existing = state.items.find(
        (item) => item.id === product.id && item.size === product.size
      );
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ ...product, quantity: 1 });
      }
      state.itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
      state.total = state.items.reduce(
        (sum, i) => sum + i.price * i.quantity,
        0
      );
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (item) => !(item.id === action.payload.id && item.size === action.payload.size)
      );
      state.itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
      state.total = state.items.reduce(
        (sum, i) => sum + i.price * i.quantity,
        0
      );
    },
    updateQuantity: (state, action) => {
      const { id, size, quantity } = action.payload;
      const item = state.items.find((i) => i.id === id && i.size === size);
      if (item) {
        item.quantity = quantity;
        if (quantity === 0) {
          state.items = state.items.filter(
            (i) => !(i.id === id && i.size === size)
          );
        }
      }
      state.itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
      state.total = state.items.reduce(
        (sum, i) => sum + i.price * i.quantity,
        0
      );
    },
    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      state.itemCount = 0;
      state.coupon = null;
      state.checkoutStatus = 'idle';
      state.orderId = null;
    },
    removeCoupon: (state) => {
      state.coupon = null;
      state.couponStatus = 'idle';
      state.couponError = null;
    },
  },
  // ✅ Requirement 5: Handle async thunk lifecycle
  extraReducers: (builder) => {
    builder
      // applyCoupon
      .addCase(applyCoupon.pending, (state) => {
        state.couponStatus = 'loading';
        state.couponError = null;
      })
      .addCase(applyCoupon.fulfilled, (state, action) => {
        state.couponStatus = 'succeeded';
        state.coupon = action.payload;
      })
      .addCase(applyCoupon.rejected, (state, action) => {
        state.couponStatus = 'failed';
        state.couponError = action.payload;
      })
      // checkoutOrder
      .addCase(checkoutOrder.pending, (state) => {
        state.checkoutStatus = 'loading';
      })
      .addCase(checkoutOrder.fulfilled, (state, action) => {
        state.checkoutStatus = 'succeeded';
        state.orderId = action.payload.orderId;
        state.items = [];
        state.itemCount = 0;
        state.total = 0;
        state.coupon = null;
      })
      .addCase(checkoutOrder.rejected, (state, action) => {
        state.checkoutStatus = 'failed';
      });
  },
});

// ✅ Auto-generated action creators
export const { addToCart, removeFromCart, updateQuantity, clearCart, removeCoupon } =
  cartSlice.actions;

export default cartSlice.reducer;
