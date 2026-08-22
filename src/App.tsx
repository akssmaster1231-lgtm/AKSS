import { useState, useEffect } from 'react';
import { CartProvider, useCart } from '@/cart-context';
import { AuthProvider } from '@/auth-context';
import { I18nProvider } from '@/i18n';
import Header from '@/components/Header';
import BottomNav, { type TabId } from '@/components/BottomNav';
import HomePage from '@/pages/HomePage';
import ProductDetail from '@/pages/ProductDetail';
import PlayPage from '@/pages/PlayPage';
import CategoriesPage from '@/pages/CategoriesPage';
import AccountPage from '@/pages/AccountPage';
import CartPage from '@/pages/CartPage';
import AuthPage from '@/pages/AuthPage';
import SellerRegistration from '@/pages/SellerRegistration';
import SellerDashboard from '@/pages/SellerDashboard';
import BuyNowCheckout from '@/pages/BuyNowCheckout';
import OrdersPage from '@/pages/OrdersPage';
import AdminPanel from '@/pages/AdminPanel';
import type { Product } from '@/types';

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [initialCategory, setInitialCategory] = useState<string | undefined>(undefined);
  const [showAuth, setShowAuth] = useState(false);
  const [showSellerReg, setShowSellerReg] = useState(false);
  const [showSellerDashboard, setShowSellerDashboard] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [buyNowProduct, setBuyNowProduct] = useState<Product | null>(null);
  const { cartCount } = useCart();

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleCategoryClick = (categoryId: string) => {
    setInitialCategory(categoryId);
    setActiveTab('categories');
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (activeTab !== 'home') setActiveTab('home');
  };

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    setSelectedProduct(null);
    if (tab === 'home') setSearchQuery('');
  };

  useEffect(() => {
    if (selectedProduct) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedProduct]);

  return (
    <div className="min-h-screen bg-gray-100 max-w-2xl mx-auto relative">
      <Header
        onSearch={handleSearch}
        onCartClick={() => setActiveTab('cart')}
        onNavigateHome={() => {
          setActiveTab('home');
          setSearchQuery('');
          setSelectedProduct(null);
        }}
      />

      <main className="pb-16 min-h-[calc(100vh-60px)]">
        {activeTab === 'home' && (
          <HomePage
            searchQuery={searchQuery}
            onProductClick={handleProductClick}
            onCategoryClick={handleCategoryClick}
          />
        )}
        {activeTab === 'play' && <PlayPage onProductClick={handleProductClick} />}
        {activeTab === 'categories' && (
          <CategoriesPage
            onProductClick={handleProductClick}
            initialCategory={initialCategory}
          />
        )}
        {activeTab === 'account' && (
          <AccountPage
            onLogout={() => setActiveTab('home')}
            onLogin={() => setShowAuth(true)}
            onSellOnAKSelling={() => setShowSellerReg(true)}
            onSellerDashboard={() => setShowSellerDashboard(true)}
            onOrders={() => setShowOrders(true)}
            onAdminPanel={() => setShowAdmin(true)}
          />
        )}
        {activeTab === 'cart' && (
          <CartPage
            onProductClick={handleProductClick}
            onContinueShopping={() => setActiveTab('home')}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} cartCount={cartCount} />

      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          onBack={() => setSelectedProduct(null)}
          onBuyNow={() => {
            setBuyNowProduct(selectedProduct);
            setSelectedProduct(null);
          }}
          onGoToCart={() => {
            setSelectedProduct(null);
            setActiveTab('cart');
          }}
        />
      )}

      {buyNowProduct && (
        <BuyNowCheckout
          product={buyNowProduct}
          quantity={1}
          onBack={() => setBuyNowProduct(null)}
          onSuccess={() => {
            setBuyNowProduct(null);
            setActiveTab('home');
          }}
        />
      )}

      {showAuth && (
        <AuthPage
          onClose={() => setShowAuth(false)}
          onSuccess={() => setShowAuth(false)}
        />
      )}

      {showSellerReg && (
        <SellerRegistration
          onBack={() => setShowSellerReg(false)}
          onOpenDashboard={() => {
            setShowSellerReg(false);
            setShowSellerDashboard(true);
          }}
        />
      )}

      {showSellerDashboard && (
        <SellerDashboard onBack={() => setShowSellerDashboard(false)} />
      )}

      {showOrders && (
        <OrdersPage onBack={() => setShowOrders(false)} />
      )}

      {showAdmin && (
        <AdminPanel onBack={() => setShowAdmin(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
