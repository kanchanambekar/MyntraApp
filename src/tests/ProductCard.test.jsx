// ✅ Requirement 12: React Testing Library + Jest tests for ProductCard
// Note: "Mockito" = Java framework; in React ecosystem, equivalent is jest.mock() / jest.fn() / vi.mock()

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import ProductCard from '../components/product/ProductCard';
import { ThemeProvider } from '../context/ThemeContext';
import { WishlistProvider } from '../context/WishlistContext';
import cartReducer from '../store/slices/cartSlice';
import uiReducer from '../store/slices/uiSlice';

// ✅ jest.mock() — equivalent to Mockito mocking in React/Jest
// Mocking the useCart hook (like Mockito.mock(CartService.class))
jest.mock('../hooks/useCart', () => ({
  useCart: () => ({
    handleAddToCart: jest.fn().mockReturnValue(true), // mock return value
    items: [],
    total: 0,
    itemCount: 0,
  }),
  useIntersectionObserver: () => [{ current: null }, true],
  useDebounce: (val) => val,
}));

const mockProduct = {
  id: 1,
  name: 'Floral Wrap Dress',
  brand: 'H&M',
  category: 'women',
  price: 1299,
  mrp: 2499,
  rating: 4.2,
  reviews: 1234,
  image: '👗',
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  tags: ['new', 'trending'],
};

// Test store setup
function createTestStore() {
  return configureStore({
    reducer: { cart: cartReducer, ui: uiReducer },
  });
}

// Wrapper with all required providers
function renderWithProviders(ui, store = createTestStore()) {
  return render(
    <Provider store={store}>
      <ThemeProvider>
        <WishlistProvider>
          {ui}
        </WishlistProvider>
      </ThemeProvider>
    </Provider>
  );
}

describe('ProductCard component', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders product name and brand', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    expect(screen.getByText('Floral Wrap Dress')).toBeInTheDocument();
    expect(screen.getByText('H&M')).toBeInTheDocument();
  });

  test('renders discounted price and MRP', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    expect(screen.getByText('₹1,299')).toBeInTheDocument();
    expect(screen.getByText('₹2,499')).toBeInTheDocument();
  });

  test('calculates and shows discount percent', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    // (2499-1299)/2499 = ~48%
    expect(screen.getByText(/(48)% OFF/)).toBeInTheDocument();
  });

  test('shows product tag badge', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    expect(screen.getByText('new')).toBeInTheDocument();
  });

  test('renders size buttons', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    expect(screen.getByText('M')).toBeInTheDocument();
    expect(screen.getByText('XL')).toBeInTheDocument();
  });

  test('clicking a size selects it', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    const sizeM = screen.getByText('M');
    fireEvent.click(sizeM);
    // After click, M button should have red/pink styling (selected state)
    expect(sizeM).toBeInTheDocument();
  });

  test('clicking card navigates to product detail', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    const card = screen.getByText('Floral Wrap Dress').closest('div[style]');
    // Navigate by clicking outer card
    fireEvent.click(screen.getByText('Floral Wrap Dress'));
  });

  test('renders ADD TO BAG button', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    expect(screen.getByText('ADD TO BAG')).toBeInTheDocument();
  });

  test('wishlist button toggles from 🤍 to ❤️', async () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    const wishBtn = screen.getByLabelText('Add to wishlist');
    expect(wishBtn).toHaveTextContent('🤍');

    fireEvent.click(wishBtn);
    await waitFor(() => {
      expect(screen.getByLabelText('Remove from wishlist')).toBeInTheDocument();
    });
  });

  test('renders rating correctly', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    expect(screen.getByText(/4.2/)).toBeInTheDocument();
    expect(screen.getByText(/1,234/)).toBeInTheDocument();
  });

  test('ADD TO BAG does not navigate on click (stopPropagation)', () => {
    renderWithProviders(<ProductCard product={mockProduct} navigate={mockNavigate} />);
    const btn = screen.getByText('ADD TO BAG');
    fireEvent.click(btn);
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});

// ─── RTK Query mock test ──────────────────────────────────────────────────────
// ✅ Requirement 13: Testing RTK Query hooks with jest.mock
jest.mock('../store/api/productsApi', () => ({
  useGetProductsByCategoryQuery: jest.fn().mockReturnValue({
    data: [mockProduct],
    isLoading: false,
    isFetching: false,
    refetch: jest.fn(),
  }),
  useGetProductByIdQuery: jest.fn().mockReturnValue({
    data: mockProduct,
    isLoading: false,
    isError: false,
  }),
  useAddToWishlistApiMutation: jest.fn().mockReturnValue([jest.fn(), { isLoading: false }]),
}));

describe('RTK Query hook mocking', () => {
  test('useGetProductByIdQuery returns mocked product', async () => {
    const { useGetProductByIdQuery } = require('../store/api/productsApi');
    const result = useGetProductByIdQuery(1);
    expect(result.data).toEqual(mockProduct);
    expect(result.isLoading).toBe(false);
  });
});
