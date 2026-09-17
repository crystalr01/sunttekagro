import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, User, Heart, ChevronDown, Menu, X, Leaf, ShoppingBag, LogOut, Sprout, BookOpen, Tag, MapPin, Star, Sparkles, Circle, ChevronRight, Phone, ShieldCheck, Truck, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/LanguageContext';
import LanguageSelector from '../ui/LanguageSelector';
import { navigationData } from '../../data/navigation';
import PlantFinderModal from '../ui/PlantFinderModal';
import InstagramLogo, { INSTAGRAM_URL } from '../ui/InstagramLogo';

const getNavIcon = (label) => {
  const l = label.toLowerCase();
  if (l.includes('fertilizer')) return <Sprout size={16} />;
  if (l.includes('blog') || l.includes('story')) return <BookOpen size={16} />;
  if (l.includes('offer') || l.includes('sale')) return <Tag size={16} />;
  if (l.includes('store') || l.includes('locate')) return <MapPin size={16} />;
  if (l.includes('order')) return <ShoppingBag size={16} />;
  if (l.includes('best') || l.includes('top')) return <Star size={16} />;
  if (l.includes('new') || l.includes('arrival')) return <Sparkles size={16} />;
  return <Circle size={16} />;
};

const translateNavLabel = (label, t) => {
  if (!label) return '';
  const l = label.toLowerCase();
  if (l === 'home') return t('nav.home', 'Home');
  if (l === 'fertilizers') return t('nav.fertilizers', 'Fertilizers');
  if (l.includes('best') || l.includes('seller')) return t('nav.bestsellers', 'Best Sellers');
  if (l.includes('offer') || l.includes('combo') || l.includes('sale')) return t('nav.offers', 'Offers & Combos');
  if (l.includes('store') || l.includes('locate')) return t('nav.storeLocator', 'Store Locator');
  if (l.includes('our store')) return t('nav.ourStores', 'Our Stores');
  if (l.includes('story') || l.includes('about')) return t('nav.aboutUs', 'Our Story');
  if (l.includes('blog')) return t('nav.blogs', 'Blogs');
  if (l.includes('track')) return t('nav.trackOrder', 'Track Order');
  if (l.includes('garden')) return t('nav.gardenServices', 'Garden Services');
  if (l.includes('gifting')) return t('nav.corporateGifting', 'Corporate Gifting');
  if (l.includes('order')) return t('nav.myOrders', 'My Orders');
  if (l.includes('wishlist')) return t('nav.wishlist', 'Wishlist');
  return label;
};

const Header = ({ onSearchOpen }) => {
  const { t } = useTranslation();
  const { totalItems, toggleCart } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [plantFinderOpen, setPlantFinderOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [expandedMobileMenu, setExpandedMobileMenu] = useState(null);
  const [navItems, setNavItems] = useState(navigationData);
  const navigate = useNavigate();
  const location = useLocation();

  const displayNavItems = user ? [
    ...navItems.filter(item => item.label !== 'My Orders' && item.label !== 'Orders'),
    { label: 'My Orders', href: '/account/orders' }
  ] : navItems.filter(item => item.label !== 'My Orders' && item.label !== 'Orders');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_navigation');
      if (saved) {
        let parsed = JSON.parse(saved);
        if (!parsed.some(item => item.label === 'Fertilizers')) {
          parsed = [{ label: 'Fertilizers', href: '/collections/fertilizers' }, ...parsed];
          localStorage.setItem('Sunttekagro_admin_navigation', JSON.stringify(parsed));
        }
        setNavItems(parsed);
      }
    } catch { }
  }, []);

  useEffect(() => {
    setActiveDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchQuery(params.get('search') || '');
  }, [location.search]);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handler = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 10);

      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsHidden(true);
      } else if (currentScrollY < lastScrollY) {
        setIsHidden(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/collections/fertilizers?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      <header
        style={{
          background: '#FFFFFF',
          borderBottom: '1px solid #E8F0EC',
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          boxShadow: scrolled ? '0 4px 20px rgba(0,0,0,0.08)' : 'none',
          transition: 'transform 0.3s ease, box-shadow 0.25s ease',
          transform: isHidden ? 'translateY(-100%)' : 'translateY(0)'
        }}
        role="banner"
      >
        <div style={{ maxWidth: '100%', margin: '0 auto', padding: '0 var(--container-padding)' }}>

          {/* TIER 1: Top Bar (Logo + Wide Search Bar + Utilities) */}
          <div className="header-top-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, padding: '8px 0' }}>

            {/* Official Sunttekagro Logo */}
            <Link to="/" className="header-logo-link" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flexShrink: 0 }}>
              <img
                src="/logo.png"
                alt="Sunttekagro Logo"
                style={{ height: 64, width: 'auto', objectFit: 'contain' }}
              />
            </Link>

            {/* Wide Center Search Bar with Orange Submit Button (Exact Match Image) */}
            <form className="header-search-form" onSubmit={handleSearchSubmit} style={{ flex: 1, maxWidth: 680, position: 'relative' }}>
              <div style={{
                background: '#FFFFFF',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                height: 42,
                border: '1.5px solid #FFE4D6',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
              }}>
                <input
                  type="text"
                  placeholder={t('header.searchPlaceholder', 'Search for fertilizers, nutrients, seeds & more...')}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    fontSize: '0.86rem',
                    color: '#1E1E1E',
                    padding: '0 16px',
                    fontFamily: 'var(--font-primary)'
                  }}
                  id="Sunttekagro-search-input"
                />
                <button
                  type="submit"
                  style={{
                    width: 48,
                    height: '100%',
                    background: '#FF6A00',
                    color: '#FFFFFF',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  aria-label={t('common.search', 'Search')}
                >
                  <Search size={18} />
                </button>
              </div>
            </form>

            {/* Utility Icons (Language + Login / Register + Wishlist + Cart) */}
            <div className="header-utilities" style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>

              {/* Desktop Language Selector */}
              <div className="hide-on-mobile">
                <LanguageSelector variant="header" />
              </div>

              <div className="mobile-group-top" style={{ display: 'contents' }}>
                {user ? (
                  <div className="header-user" style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative' }}>
                    <button
                      onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                      className="header-login-btn"
                      style={{ border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      <User size={18} />
                      <span className="hide-on-mobile">{t('header.hiUser', { name: user.name ? user.name.split(' ')[0] : 'User' })}</span>
                    </button>

                    {profileDropdownOpen && (
                      <>
                        <div
                          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1100 }}
                          onClick={() => setProfileDropdownOpen(false)}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '100%',
                          right: 0,
                          marginTop: '8px',
                          background: '#FFF',
                          borderRadius: '12px',
                          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                          border: '1px solid #EEF2F6',
                          minWidth: '160px',
                          zIndex: 1101,
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column'
                        }}>
                          <Link
                            to="/profile"
                            style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: '#1E293B', fontSize: '0.85rem', fontWeight: 600, transition: 'background 0.2s' }}
                            onClick={() => setProfileDropdownOpen(false)}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <User size={16} /> {t('header.myProfile', 'My Profile')}
                          </Link>
                          <div style={{ height: '1px', background: '#EEF2F6' }}></div>
                          <button
                            onClick={() => { logout(); setProfileDropdownOpen(false); }}
                            style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#DC2626', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', textAlign: 'left', transition: 'background 0.2s', width: '100%' }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#FEF2F2'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <LogOut size={16} /> {t('header.logout', 'Logout')}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <Link className="header-login-btn header-user" to="/account/login">
                    <User size={18} />
                    <span className="hide-on-mobile">{t('header.loginRegister', 'Login / Register')}</span>
                  </Link>
                )}

                {/* Mobile menu button */}
                <button
                  className="header-menu mobile-menu-btn"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open menu"
                  style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#1E1E1E', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Menu size={24} />
                </button>
              </div>

              <div className="mobile-group-bottom" style={{ display: 'contents' }}>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow on Instagram"
                  title="Follow us on Instagram @sunttekagricultureproducts"
                  className="header-instagram-btn"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none',
                    transition: 'transform 0.2s ease',
                    cursor: 'pointer',
                    padding: 0
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.12)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  <InstagramLogo size={26} />
                </a>

                <Link className="header-wishlist" to="/wishlist" aria-label="Wishlist" style={{ color: 'var(--text-dark)', display: 'flex', alignItems: 'center', position: 'relative' }}>
                  <Heart size={22} />
                  {wishlistItems.length > 0 && (
                    <span style={{ position: 'absolute', top: -6, right: -6, background: 'var(--green-primary)', color: 'var(--white)', fontSize: '0.65rem', fontWeight: 700, width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {wishlistItems.length}
                    </span>
                  )}
                </Link>

                <button
                  type="button"
                  className="header-cart"
                  onClick={toggleCart}
                  aria-label="Shopping Cart"
                  style={{
                    background: 'var(--bg-cream)',
                    color: 'var(--green-primary)',
                    border: '1.5px solid var(--border)',
                    borderRadius: 'var(--radius-full)',
                    padding: '8px 16px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    position: 'relative'
                  }}
                  id="header-cart-btn"
                >
                  <ShoppingBag size={18} color="var(--green-primary)" />
                  <span className="hide-on-mobile" style={{ color: 'var(--text-dark)' }}>{t('header.cart', 'Cart')}</span>
                  <span className="cart-badge" style={{ background: 'var(--green-primary)', color: 'var(--white)', fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: 10 }}>
                    {totalItems}
                  </span>
                </button>
              </div>

            </div>

          </div>
        </div>

        {/* TIER 2: Bottom Navigation Bar (Centered Category Links) */}
        <nav className="header-nav-bottom" style={{ borderTop: '1px solid #EEF3F0', padding: '8px 0', display: 'flex', justifyContent: 'center', position: 'relative', background: '#FAFAFA', width: '100%' }} aria-label="Main category links">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center', position: 'relative', background: '#FFFFFF', padding: '4px 6px', borderRadius: '100px', boxShadow: '0 4px 16px rgba(0,0,0,0.04), inset 0 0 0 1px rgba(0,0,0,0.02)' }} className="header-category-links">
            {displayNavItems.map((item, idx) => (
              <div
                key={idx}
                className="nav-item"
                style={{ position: 'relative', flexShrink: 0 }}
                onMouseEnter={() => setActiveDropdown(idx)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                {item.megaMenu ? (
                  <>
                    <Link
                      to={item.href}
                      className={`cat-nav-link ${activeDropdown === idx || (location.pathname.startsWith(item.href) && item.href !== '/') || location.pathname === item.href ? 'active-tab' : ''}`}
                      onClick={() => setActiveDropdown(null)}
                    >
                      {getNavIcon(item.label)}
                      <span>{translateNavLabel(item.label, t)}</span>
                      <ChevronDown size={14} style={{ opacity: 0.5, marginLeft: -4 }} />
                    </Link>
                    <div
                      className={`mega-menu ${activeDropdown === idx ? 'is-active' : ''} ${item.columns.length > 2 ? 'mega-menu-wide' : 'mega-menu-narrow'}`}
                      role="menu"
                    >
                      {item.columns.map((col, ci) => (
                        <div key={ci} className="mega-menu-col">
                          <div className="mega-menu-col-title">{col.title}</div>
                          {col.links.map((link, li) => (
                            <Link
                              key={li}
                              to={link.href}
                              className="mega-menu-link"
                              role="menuitem"
                              onClick={() => setActiveDropdown(null)}
                            >
                              {link.name}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <Link
                    to={item.href}
                    className={`cat-nav-link ${activeDropdown === idx || (location.pathname.startsWith(item.href) && item.href !== '/') || location.pathname === item.href ? 'active-tab' : ''}`}
                  >
                    {getNavIcon(item.label)}
                    <span>{translateNavLabel(item.label, t)}</span>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </nav>
      </header>

      {/* Mobile Menu Drawer */}
      <div
        className={`cart-overlay${mobileOpen ? ' open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
        style={{ zIndex: 1199, backdropFilter: 'blur(4px)', background: 'rgba(15, 23, 42, 0.6)' }}
      />
      <nav
        className={`mobile-menu${mobileOpen ? ' open' : ''}`}
        aria-label="Mobile navigation"
        style={{
          width: 320,
          maxWidth: '85vw',
          height: '100vh',
          background: '#FFFFFF',
          boxShadow: '12px 0 40px rgba(0,0,0,0.18)',
          display: 'flex',
          flexDirection: 'column',
          borderTopRightRadius: 24,
          borderBottomRightRadius: 24,
          overflow: 'hidden'
        }}
      >
        {/* Drawer Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #EEF2F6', background: '#FFFFFF' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }} onClick={() => setMobileOpen(false)}>
            <img
              src="/logo.png"
              alt="Sunttekagro Logo"
              style={{ height: 48, width: 'auto', objectFit: 'contain' }}
            />
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            aria-label={t('common.close', 'Close menu')}
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: '#F1F5F9',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#334155',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Mobile Language Selector */}
        <div style={{ padding: '8px 16px 0 16px' }}>
          <LanguageSelector variant="mobile" />
        </div>

        {/* User Status Card Header */}
        <div style={{ padding: '12px 16px 8px 16px' }}>
          {user ? (
            <div style={{
              background: 'linear-gradient(135deg, #0B3C2D 0%, #16523C 100%)',
              borderRadius: 16,
              padding: '16px',
              color: '#FFFFFF',
              boxShadow: '0 8px 20px rgba(11, 60, 45, 0.2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#FF6A00', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontWeight: 800, fontSize: '1.1rem', boxShadow: '0 4px 10px rgba(255, 106, 0, 0.3)' }}>
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.72rem', color: '#A0B3A8', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Logged In</span>
                  <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFFFFF' }}>{user.name || 'Valued Customer'}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to="/profile" onClick={() => setMobileOpen(false)} style={{ flex: 1, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', color: '#FFF', padding: '8px 12px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', textAlign: 'center', border: '1px solid rgba(255,255,255,0.2)' }}>
                  {t('header.myProfile', 'My Profile')}
                </Link>
                <button onClick={() => { logout(); setMobileOpen(false); }} style={{ background: '#FEF2F2', color: '#DC2626', border: 'none', padding: '8px 12px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <LogOut size={14} /> {t('header.logout', 'Logout')}
                </button>
              </div>
            </div>
          ) : (
            <div style={{
              background: 'linear-gradient(135deg, #0B4736 0%, #12241E 100%)',
              borderRadius: 16,
              padding: '16px',
              color: '#FFFFFF',
              boxShadow: '0 8px 20px rgba(11, 71, 54, 0.2)'
            }}>
              <span style={{ fontSize: '0.74rem', color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 800 }}>{t('announcement.welcome', 'Welcome to Sunttekagro')}</span>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '4px 0 10px 0', color: '#FFF' }}>{t('hero.title', 'Shop Quality Fertilizers')}</h4>
              <Link
                to="/account/login"
                onClick={() => setMobileOpen(false)}
                style={{
                  background: '#FF6A00',
                  color: '#FFFFFF',
                  padding: '10px 18px',
                  borderRadius: 50,
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(255,106,0,0.3)'
                }}
              >
                <User size={16} /> {t('header.loginRegister', 'Login / Register')}
              </Link>
            </div>
          )}
        </div>

        {/* Scrollable Navigation Body */}
        <div style={{ padding: '8px 16px 20px 16px', flex: 1, overflowY: 'auto' }}>

          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#94A3B8', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12, paddingLeft: 8 }}>
            {t('nav.home', 'Main Menu')}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {displayNavItems.map((item, idx) => {
              const isActive = location.pathname === item.href || (location.pathname.startsWith(item.href) && item.href !== '/');
              return (
                <div key={idx}>
                  {item.megaMenu ? (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: expandedMobileMenu === idx ? '#F8FAFC' : 'transparent',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        border: '1px solid #F1F5F9'
                      }}
                      onClick={() => setExpandedMobileMenu(prev => prev === idx ? null : idx)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 10, background: '#F0FDF4', color: '#0B3C2D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {getNavIcon(item.label)}
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1E293B' }}>{translateNavLabel(item.label, t)}</span>
                      </div>
                      <ChevronDown size={18} style={{ transform: expandedMobileMenu === idx ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease', color: '#FF6A00' }} />
                    </div>
                  ) : (
                    <Link
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: isActive ? '#FFF7ED' : 'transparent',
                        color: isActive ? '#FF6A00' : '#1E293B',
                        textDecoration: 'none',
                        transition: 'all 0.2s ease',
                        border: isActive ? '1px solid #FFEDD5' : '1px solid #F1F5F9'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 10, background: isActive ? '#FF6A00' : '#F0FDF4', color: isActive ? '#FFFFFF' : '#0B3C2D', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: isActive ? '0 4px 10px rgba(255,106,0,0.25)' : 'none' }}>
                          {getNavIcon(item.label)}
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{translateNavLabel(item.label, t)}</span>
                      </div>
                      <ChevronRight size={16} style={{ color: isActive ? '#FF6A00' : '#CBD5E1' }} />
                    </Link>
                  )}

                  {item.megaMenu && (
                    <div style={{
                      display: 'grid',
                      gridTemplateRows: expandedMobileMenu === idx ? '1fr' : '0fr',
                      transition: 'grid-template-rows 0.3s ease-out'
                    }}>
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ paddingLeft: 20, marginTop: 6, marginBottom: 6, display: 'flex', flexDirection: 'column', gap: 8, borderLeft: '2px solid #FF6A00' }}>
                          {item.columns.flatMap(col => col.links).map((link, li) => (
                            <Link
                              key={li}
                              to={link.href}
                              style={{ fontSize: '0.9rem', color: '#475569', textDecoration: 'none', padding: '6px 12px', borderRadius: 8, transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                              onClick={() => setMobileOpen(false)}
                            >
                              <span>{link.name}</span>
                              <ChevronRight size={14} style={{ color: '#CBD5E1' }} />
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick Utility Section */}
          <div style={{ marginTop: 24 }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#94A3B8', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12, paddingLeft: 8 }}>
              Quick Services
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: user ? '1fr 1fr' : '1fr', gap: 10 }}>
              <Link
                to="/pages/our-stores"
                onClick={() => setMobileOpen(false)}
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  padding: '12px',
                  borderRadius: 12,
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: user ? 'flex-start' : 'center',
                  flexDirection: user ? 'column' : 'row',
                  gap: user ? 6 : 12
                }}
              >
                <div style={{
                  width: user ? 'auto' : 36,
                  height: user ? 'auto' : 36,
                  borderRadius: 10,
                  background: user ? 'transparent' : '#FFF7ED',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <MapPin size={18} color="#FF6A00" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1E293B' }}>Sangli Store</span>
                  <span style={{ fontSize: '0.7rem', color: '#64748B' }}>100 Footi Rd</span>
                </div>
              </Link>

              {user && (
                <Link
                  to="/account/orders"
                  onClick={() => setMobileOpen(false)}
                  style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '12px', borderRadius: 12, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}
                >
                  <Truck size={18} color="#0B4736" />
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1E293B' }}>Track Order</span>
                  <span style={{ fontSize: '0.7rem', color: '#64748B' }}>Live updates</span>
                </Link>
              )}

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                style={{ background: '#FFF5F7', border: '1px solid #FFE4E6', padding: '12px', borderRadius: 12, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, gridColumn: user ? 'span 2' : '1' }}
              >
                <InstagramLogo size={24} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#9D174D' }}>Follow Us on Instagram</div>
                  <div style={{ fontSize: '0.72rem', color: '#BE185D' }}>@sunttekagricultureproducts</div>
                </div>
              </a>

              <a
                href="tel:+919372219396"
                style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '12px', borderRadius: 12, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 6, gridColumn: user ? 'span 2' : '1' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={18} color="#059669" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1E293B' }}>Helpline Support</span>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 700 }}>+91 9372219396</span>
              </a>
            </div>
          </div>

        </div>

        {/* Drawer Footer */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid #F1F5F9', background: '#FAFAFA', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>© 2026 Sunttekagro</span>
            <span style={{ fontSize: '0.72rem', background: '#E2E8F0', color: '#475569', padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>v2.0</span>
          </div>
        </div>
      </nav>

      {/* Fertilizer Finder Modal */}
      <PlantFinderModal isOpen={plantFinderOpen} onClose={() => setPlantFinderOpen(false)} />

      <style>{`
        #Sunttekagro-search-input:focus {
          outline: none !important;
          box-shadow: none !important;
        }
        #Sunttekagro-search-input:-webkit-autofill,
        #Sunttekagro-search-input:-webkit-autofill:hover, 
        #Sunttekagro-search-input:-webkit-autofill:focus, 
        #Sunttekagro-search-input:-webkit-autofill:active {
            -webkit-box-shadow: 0 0 0 30px white inset !important;
            -webkit-text-fill-color: #1E1E1E !important;
            transition: background-color 5000s ease-in-out 0s;
        }
        .cat-nav-link {
          font-size: 0.82rem;
          font-weight: 700;
          color: #475569;
          text-transform: capitalize;
          padding: 6px 16px;
          text-decoration: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          align-items: center;
          gap: 8px;
          border-radius: 100px;
        }
        
        .cat-nav-link:hover {
          color: #0B3C2D;
          background: #F1F5F9;
        }

        .cat-nav-link.active-tab {
          color: #FF6A00 !important;
          background: rgba(255, 106, 0, 0.08);
        }

        .cat-nav-link svg {
          color: inherit;
        }
        .mega-menu-link:hover { color: #FF6A00 !important; font-weight: 600; }
        .mobile-sublink:hover { color: #FF6A00 !important; font-weight: 600; }
        .header-login-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          font-size: 0.85rem;
          font-weight: 700;
          white-space: nowrap;
          background: linear-gradient(135deg, #FF6A00 0%, #E85D00 100%);
          color: #FFFFFF !important;
          padding: 8px 20px;
          border-radius: 50px;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(255, 106, 0, 0.25);
        }
        .header-login-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(255, 106, 0, 0.35);
        }
        .header-login-btn svg {
          color: #FFFFFF !important;
        }
        @media (max-width: 900px) {
          .header-login-btn {
            padding: 8px !important;
            border-radius: 50% !important;
          }
          .header-login-btn span.hide-on-mobile {
            display: none !important;
          }
        }
        @media (max-width: 900px) {
          .mobile-menu-btn { display: flex !important; }
          .header-category-links { display: none !important; }
          .header-top-bar {
            display: grid !important;
            grid-template-columns: 1fr auto auto;
            grid-template-areas: 
              "logo mobile-top mobile-top"
              "search search mobile-bot";
            gap: 12px 14px !important;
            align-items: center;
          }
          .header-utilities {
            display: contents !important;
          }
          .mobile-group-top {
            display: flex !important;
            grid-area: mobile-top;
            justify-self: end;
            align-items: center;
            gap: 16px;
          }
          .mobile-group-bottom {
            display: flex !important;
            grid-area: mobile-bot;
            justify-self: end;
            align-items: center;
            gap: 16px;
          }
          .header-logo-link { grid-area: logo; justify-self: start; }
          .header-search-form { grid-area: search; width: 100%; max-width: 100% !important; }
          
          .header-user, .header-wishlist, .header-cart, .header-instagram-btn, .header-menu { grid-area: auto; justify-self: auto; }

          .hide-on-mobile {
            display: none !important;
          }
          #header-cart-btn {
            padding: 6px 10px !important;
          }
          .header-logout-btn {
            padding: 6px 10px !important;
          }
        }

        /* Extra small devices (phones, 480px and down) */
        @media (max-width: 480px) {
          .header-top-bar {
            gap: 10px 6px !important;
          }
          .header-logo-link {
            transform: scale(0.9);
            transform-origin: left center;
          }
          #Sunttekagro-search-input {
            font-size: 0.75rem !important;
            padding: 0 10px !important;
          }
          #header-cart-btn {
            padding: 4px 8px !important;
          }
        }
      `}</style>
    </>
  );
};

export default Header;
