import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import CartDrawer from '../cart/CartDrawer';
import SearchModal from '../ui/SearchModal';
import WhatsAppFloat from '../ui/WhatsAppFloat';
import BackToTop from '../ui/BackToTop';

const Layout = ({ children }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  // Global Scroll Reveal Animation
  useEffect(() => {
    if (isAdmin) return;

    // Add base class to all sections that don't already have it
    const sections = document.querySelectorAll('section:not(.scroll-reveal)');
    sections.forEach(s => s.classList.add('scroll-reveal'));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('section').forEach(s => observer.observe(s));

    return () => observer.disconnect();
  }, [location.pathname, isAdmin]);

  if (isAdmin) {
    return (
      <>
        <main id="MainContent" tabIndex={-1} style={{ minHeight: '100vh', background: '#F8FAF8' }}>
          {children}
        </main>
        <CartDrawer />
      </>
    );
  }

  const isAuthPage = location.pathname.startsWith('/account/login');
  const isOrdersPage = location.pathname === '/account/orders';

  return (
    <>
      {!isAuthPage && <AnnouncementBar />}
      {!isAuthPage && <Header onSearchOpen={() => setSearchOpen(true)} />}
      <main id="MainContent" tabIndex={-1}>
        {children}
      </main>
      {!isAuthPage && !isOrdersPage && <Footer />}
      <CartDrawer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <WhatsAppFloat />
      <BackToTop />
    </>
  );
};

export default Layout;
