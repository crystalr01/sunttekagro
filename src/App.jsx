import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import Preloader from './components/ui/Preloader';
import HomePage from './pages/HomePage';
import CollectionPage from './pages/CollectionPage';
import ProductPage from './pages/ProductPage';
import BlogListPage from './pages/BlogListPage';
import BlogPostPage from './pages/BlogPostPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import StorePage from './pages/StorePage';
import WishlistPage from './pages/WishlistPage';
import GardenServicesPage from './pages/GardenServicesPage';
import OffersPage from './pages/OffersPage';
import DrGreenPage from './pages/DrGreenPage';
import PlantSubscriptionPage from './pages/PlantSubscriptionPage';
import CorporateGiftingPage from './pages/CorporateGiftingPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AdminPage from './pages/AdminPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import GiftingPage from './pages/GiftingPage';
import CareGuidePage from './pages/CareGuidePage';
import PolicyPage from './pages/PolicyPage';
import ContactPage from './pages/ContactPage';
import AccountSecurityPage from './pages/AccountSecurityPage';
import AccountAddressesPage from './pages/AccountAddressesPage';
import ShippingPolicyPage from './pages/ShippingPolicyPage';
import RefundPolicyPage from './pages/RefundPolicyPage';
import CancellationPolicyPage from './pages/CancellationPolicyPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import DisclaimerPage from './pages/DisclaimerPage';

 
const App = () => (
  <>
    <Preloader />
    <BrowserRouter>
      <ScrollToTop />
    <ToastProvider>
      <CartProvider>
        <WishlistProvider>
          <AuthProvider>
            <Layout>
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
            </Layout>
          </AuthProvider>
        </WishlistProvider>
      </CartProvider>
    </ToastProvider>
  </BrowserRouter>
  </>
);

export default App;
