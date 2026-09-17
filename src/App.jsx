import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import Preloader from './components/ui/Preloader';

// Keep HomePage eager for instantaneous first paint of the site
import HomePage from './pages/HomePage';

// Lazy-load all other pages on demand
const CollectionPage = lazy(() => import('./pages/CollectionPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const BlogListPage = lazy(() => import('./pages/BlogListPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const StorePage = lazy(() => import('./pages/StorePage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const GardenServicesPage = lazy(() => import('./pages/GardenServicesPage'));
const OffersPage = lazy(() => import('./pages/OffersPage'));
const DrGreenPage = lazy(() => import('./pages/DrGreenPage'));
const PlantSubscriptionPage = lazy(() => import('./pages/PlantSubscriptionPage'));
const CorporateGiftingPage = lazy(() => import('./pages/CorporateGiftingPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const GiftingPage = lazy(() => import('./pages/GiftingPage'));
const CareGuidePage = lazy(() => import('./pages/CareGuidePage'));
const PolicyPage = lazy(() => import('./pages/PolicyPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AccountSecurityPage = lazy(() => import('./pages/AccountSecurityPage'));
const AccountAddressesPage = lazy(() => import('./pages/AccountAddressesPage'));
const ShippingPolicyPage = lazy(() => import('./pages/ShippingPolicyPage'));
const RefundPolicyPage = lazy(() => import('./pages/RefundPolicyPage'));
const CancellationPolicyPage = lazy(() => import('./pages/CancellationPolicyPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const DisclaimerPage = lazy(() => import('./pages/DisclaimerPage'));

const PageFallback = () => (
  <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ width: 36, height: 36, border: '3px solid #E2E8F0', borderTopColor: '#059669', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
  </div>
);

const App = () => (
  <>
    <Preloader />
    <BrowserRouter>
      <ScrollToTop />
    <LanguageProvider>
    <ToastProvider>
      <CartProvider>
        <WishlistProvider>
          <AuthProvider>
            <Layout>
            <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Home */}
              <Route path="/" element={<HomePage />} />

              {/* Collections */}
              <Route path="/collections/:slug" element={<CollectionPage />} />

              {/* Products */}
              <Route path="/products/:slug" element={<ProductPage />} />

              {/* Cart & Checkout */}
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />

              {/* Admin Panel */}
              <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminPage /></ProtectedRoute>} />

              {/* Blog */}
              <Route path="/pages/blogs" element={<BlogListPage />} />
              <Route path="/blogs/:category/:slug" element={<BlogPostPage />} />

              {/* Pages */}
              <Route path="/pages/about-us" element={<AboutPage />} />
              <Route path="/pages/our-stores" element={<StorePage />} />
              <Route path="/pages/gifting" element={<GiftingPage />} />
              <Route path="/pages/Sunttekagro-garden-services" element={<GardenServicesPage />} />
              <Route path="/pages/offers" element={<OffersPage />} />
              <Route path="/pages/dr-green" element={<DrGreenPage />} />
              <Route path="/pages/plant_subscription" element={<PlantSubscriptionPage />} />
              <Route path="/pages/corporate-gifting" element={<CorporateGiftingPage />} />
              <Route path="/pages/care-guide" element={<CareGuidePage />} />
              <Route path="/pages/policies" element={<PolicyPage />} />
              <Route path="/pages/shipping-policy" element={<ShippingPolicyPage />} />
              <Route path="/pages/refund-policy" element={<RefundPolicyPage />} />
              <Route path="/pages/cancellation-policy" element={<CancellationPolicyPage />} />
              <Route path="/pages/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/pages/terms" element={<TermsPage />} />
              <Route path="/pages/disclaimer" element={<DisclaimerPage />} />
              <Route path="/pages/contacts" element={<ContactPage />} />

              {/* Account */}
              <Route path="/account/login" element={<LoginPage />} />
              <Route path="/account/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
              <Route path="/account/security" element={<ProtectedRoute><AccountSecurityPage /></ProtectedRoute>} />
              <Route path="/account/addresses" element={<ProtectedRoute><AccountAddressesPage /></ProtectedRoute>} />

              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

              {/* Wishlist */}
              <Route path="/wishlist" element={<WishlistPage />} />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            </Suspense>
            </Layout>
          </AuthProvider>
        </WishlistProvider>
      </CartProvider>
    </ToastProvider>
    </LanguageProvider>
  </BrowserRouter>
  </>
);

export default App;
