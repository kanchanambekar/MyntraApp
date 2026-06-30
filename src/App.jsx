import React, { Suspense, lazy } from 'react';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { ThemeProvider } from './context/ThemeContext';
import { WishlistProvider } from './context/WishlistContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import Navbar from './components/layout/Navbar';
import LoadingSpinner from './components/common/LoadingSpinner';
import Toast from './components/common/Toast';
import ReduxDebugPanel from './components/common/ReduxDebugPanel';

// ✅ Requirement 10: Code Splitting via React.lazy
const HomePage = lazy(() => import('./pages/HomePage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));

// ✅ Requirement 9: React Router simulation using state
function AppRouter() {
  const [currentPage, setCurrentPage] = React.useState('home');
  const [selectedProduct, setSelectedProduct] = React.useState(null);

  const navigate = (page, data = null) => {
    setCurrentPage(page);
    if (data) setSelectedProduct(data);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', fontFamily: 'Assistant, sans-serif' }}>
      <Navbar navigate={navigate} currentPage={currentPage} />

      {/* ✅ Requirement 9: Suspense for lazy-loaded pages */}
      <Suspense fallback={<LoadingSpinner message="Loading page..." />}>
        {/* ✅ Requirement 9: ErrorBoundary wraps each page */}
        <ErrorBoundary>
          {currentPage === 'home' && <HomePage navigate={navigate} />}
          {currentPage === 'cart' && <CartPage navigate={navigate} />}
          {currentPage === 'wishlist' && <WishlistPage navigate={navigate} />}
          {currentPage === 'product' && (
            <ProductDetailPage product={selectedProduct} navigate={navigate} />
          )}
        </ErrorBoundary>
      </Suspense>

      <Toast />
      {/* ✅ Requirement 11: Redux debugging panel */}
      <ReduxDebugPanel />
    </div>
  );
}

// ✅ Root: Provider wraps everything
export default function App() {
  return (
    <Provider store={store}>
      {/* ✅ Requirement 8: Context API wrapping */}
      <ThemeProvider>
        <WishlistProvider>
          <AppRouter />
        </WishlistProvider>
      </ThemeProvider>
    </Provider>
  );
}
