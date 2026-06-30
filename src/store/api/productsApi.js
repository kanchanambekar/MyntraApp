// ✅ Requirement 13: RTK Query — createApi + fetchBaseQuery
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { PRODUCTS } from '../slices/productsSlice';

// RTK Query handles caching, invalidation, re-fetching automatically
export const productsApi = createApi({
  reducerPath: 'productsApi',
  // In real app: baseUrl: 'https://api.myntra.com'
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Product', 'Category'],
  endpoints: (builder) => ({
    // GET /products
    getProducts: builder.query({
      // Simulate API fetch with local data
      queryFn: async (arg) => {
        await new Promise((r) => setTimeout(r, 400));
        return { data: PRODUCTS };
      },
      providesTags: ['Product'],
    }),

    // GET /products/:id
    getProductById: builder.query({
      queryFn: async (id) => {
        await new Promise((r) => setTimeout(r, 200));
        const product = PRODUCTS.find((p) => p.id === id);
        return product
          ? { data: product }
          : { error: { status: 404, error: 'Product not found' } };
      },
      providesTags: (result, error, id) => [{ type: 'Product', id }],
    }),

    // GET /products?category=:cat
    getProductsByCategory: builder.query({
      queryFn: async (category) => {
        await new Promise((r) => setTimeout(r, 300));
        const filtered =
          category === 'all'
            ? PRODUCTS
            : PRODUCTS.filter((p) => p.category === category);
        return { data: filtered };
      },
      providesTags: (result, error, category) => [{ type: 'Category', id: category }],
    }),

    // POST /wishlist (mutation example)
    addToWishlistApi: builder.mutation({
      queryFn: async (product) => {
        await new Promise((r) => setTimeout(r, 200));
        return { data: { success: true, productId: product.id } };
      },
      invalidatesTags: ['Product'],
    }),
  }),
});

// ✅ Auto-generated hooks from RTK Query
export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetProductsByCategoryQuery,
  useAddToWishlistApiMutation,
} = productsApi;
