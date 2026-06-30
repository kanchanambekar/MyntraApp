// ✅ Requirement 4: createSlice for products
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Product catalogue data
export const PRODUCTS = [
  { id: 1, name: 'Floral Wrap Dress', brand: 'H&M', category: 'women', price: 1299, mrp: 2499, rating: 4.2, reviews: 1234, image: '👗', sizes: ['XS', 'S', 'M', 'L', 'XL'], tags: ['new', 'trending'] },
  { id: 2, name: 'Slim Fit Chinos', brand: 'Roadster', category: 'men', price: 899, mrp: 1799, rating: 4.5, reviews: 876, image: '👖', sizes: ['28', '30', '32', '34', '36'], tags: ['bestseller'] },
  { id: 3, name: 'Printed Kurta Set', brand: 'Libas', category: 'women', price: 1599, mrp: 2999, rating: 4.3, reviews: 654, image: '👘', sizes: ['S', 'M', 'L', 'XL', 'XXL'], tags: ['ethnic', 'new'] },
  { id: 4, name: 'Running Shoes', brand: 'Nike', category: 'footwear', price: 3999, mrp: 5999, rating: 4.7, reviews: 2341, image: '👟', sizes: ['6', '7', '8', '9', '10', '11'], tags: ['sports', 'trending'] },
  { id: 5, name: 'Oversized Hoodie', brand: 'Bewakoof', category: 'men', price: 799, mrp: 1499, rating: 4.1, reviews: 543, image: '🧥', sizes: ['S', 'M', 'L', 'XL'], tags: ['casual'] },
  { id: 6, name: 'Lehenga Choli', brand: 'Biba', category: 'women', price: 4999, mrp: 8999, rating: 4.6, reviews: 321, image: '🥻', sizes: ['S', 'M', 'L', 'XL'], tags: ['ethnic', 'bestseller'] },
  { id: 7, name: 'Leather Belt', brand: 'Fossil', category: 'accessories', price: 1299, mrp: 2499, rating: 4.4, reviews: 456, image: '👜', sizes: ['Free Size'], tags: [] },
  { id: 8, name: 'Formal Blazer', brand: 'Raymond', category: 'men', price: 3499, mrp: 6999, rating: 4.3, reviews: 234, image: '🥼', sizes: ['S', 'M', 'L', 'XL', 'XXL'], tags: ['formal', 'new'] },
  { id: 9, name: 'Denim Jacket', brand: 'ONLY', category: 'women', price: 2199, mrp: 3999, rating: 4.0, reviews: 789, image: '🧣', sizes: ['XS', 'S', 'M', 'L'], tags: ['casual', 'trending'] },
  { id: 10, name: 'Sports Watch', brand: 'Fastrack', category: 'accessories', price: 1999, mrp: 3499, rating: 4.5, reviews: 1876, image: '⌚', sizes: ['Free Size'], tags: ['sports'] },
  { id: 11, name: 'Palazzo Pants', brand: 'W', category: 'women', price: 799, mrp: 1599, rating: 4.2, reviews: 432, image: '🩱', sizes: ['S', 'M', 'L', 'XL', 'XXL'], tags: ['ethnic'] },
  { id: 12, name: 'Polo T-Shirt', brand: 'U.S. Polo', category: 'men', price: 699, mrp: 1299, rating: 4.4, reviews: 2345, image: '👕', sizes: ['S', 'M', 'L', 'XL', 'XXL'], tags: ['casual', 'bestseller'] },
];

// ✅ Requirement 5: createAsyncThunk for fetching products
export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return PRODUCTS;
    } catch (err) {
      return rejectWithValue('Failed to load products');
    }
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: PRODUCTS,
    status: 'idle',
    error: null,
  },
  reducers: {
    setProducts: (state, action) => {
      state.items = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { setProducts } = productsSlice.actions;
export default productsSlice.reducer;
