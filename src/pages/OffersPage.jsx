import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tag, ArrowRight, Copy, CheckCircle, Gift, Sparkles, Flame, Check, HelpCircle, ShoppingCart } from 'lucide-react';
import { apiFetch } from '../api/axios';
import { getAdminCoupons } from '../data/coupons';
import { findProductForOffer } from '../data/offers';
import { getAllProducts } from '../data/products';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../context/LanguageContext';
import ProductCard from '../components/ui/ProductCard';

const defaultPromotionalOffers = [
  {
    id: 'offer-gm-126-b1g1',
    tag: 'BUY 1 GET 1 FREE',
    title: 'GREENO MEALL GARDEN @126',
    subtitle: 'Courier charges Rs 45 within State/Other state 60 per kg',
    desc: 'Buy 1 Get 1 Free - Courier charges Rs 45 within State/Other state 60 per kg',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 1,
    getQty: 1,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-126-b2g3',
    tag: 'BUY 2 GET 3 FREE',
    title: 'GREENO MEALL GARDEN @126',
    subtitle: 'Courier charges Rs 33 within State/Other state 45 per kg',
    desc: 'Buy 2 Get 3 Free - Courier charges Rs 33 within State/Other state 45 per kg',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 2,
    getQty: 3,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-126-b3g4',
    tag: 'BUY 3 GET 4 FREE',
    title: 'GREENO MEALL GARDEN @126',
    subtitle: 'Courier charges Rs 33 within State/Other state 45 per kg',
    desc: 'Buy 3 Get 4 Free - Courier charges Rs 33 within State/Other state 45 per kg',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 3,
    getQty: 4,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-249-b1g1',
    tag: 'BUY 1 GET 1 FREE',
    title: 'GREENO MEALL GARDEN @249',
    subtitle: 'Free home delivery all over india',
    desc: 'Buy 1 Get 1 Free - Free home delivery all over india',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 1,
    getQty: 1,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-249-b2g3',
    tag: 'BUY 2 GET 3 FREE',
    title: 'GREENO MEALL GARDEN @249',
    subtitle: 'Free home delivery all over india',
    desc: 'Buy 2 Get 3 Free - Free home delivery all over india',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 2,
    getQty: 3,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-249-b3g4',
    tag: 'BUY 3 GET 4 FREE',
    title: 'GREENO MEALL GARDEN @249',
    subtitle: 'Free home delivery all over India',
    desc: 'Buy 3 Get 4 Free - Free home delivery all over india',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 3,
    getQty: 4,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-mr-510-b1g1',
    tag: 'BUY 1 GET 1 FREE',
    title: 'Max Root 500 GM @ 510',
    subtitle: 'Free Home delivery all over india',
    desc: 'Buy 1 Get 1 Free - Free Home delivery all over india',
    img: '/images/Max-root.png',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 1,
    getQty: 1,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-mr-510-b2g3',
    tag: 'BUY 2 GET 3 FREE',
    title: 'Max Root 500 GM @ 510',
    subtitle: 'Free Home delivery all over india',
    desc: 'Buy 2 Get 3 Free - Free Home delivery all over india',
    img: '/images/Max-root.png',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 2,
    getQty: 3,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-mr-510-b3g4',
    tag: 'BUY 3 GET 4 FREE',
    title: 'Max Root 500 GM @ 510',
    subtitle: 'Free home delivery all over india',
    desc: 'Buy 3 Get 4 Free - Free home delivery all over india',
    img: '/images/Max-root.png',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 3,
    getQty: 4,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 1,
    tag: 'BUY ANY BUNDLE',
    title: 'Buy Any 4 @ ₹799',
    subtitle: 'WITH GROPOT INCLUDED',
    desc: 'Pick any 4 high-yield liquid or organic fertilizer packs and receive a free GroPot container.',
    badge: 'Best Value',
    badgeColor: '#E8773E',
    img: '/images/bundle_offer_1.png',
    link: '/collections/fertilizers',
    discount: 'Save ₹350'
  },
  {
    id: 2,
    tag: 'KRISH POT SPECIAL',
    title: 'Buy Any 4 @ ₹999',
    subtitle: 'WITH KRISH POT INCLUDED',
    desc: 'Bestseller combo: choose any 4 items and receive Krish Pot at no additional cost.',
    badge: 'Popular',
    badgeColor: '#2D5A27',
    img: '/images/bundle_offer_2.png',
    link: '/collections/fertilizers',
    discount: 'Save ₹450'
  },
  {
    id: 3,
    tag: 'LAGOS POT COMBO',
    title: 'Buy Any 4 @ ₹1,199',
    subtitle: 'WITH LAGOS POT INCLUDED',
    desc: 'Premium care bundle: 4 high-performance plant nutrition packs paired with designer Lagos Pot.',
    badge: 'Super Saver',
    badgeColor: '#7C3AED',
    img: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=800&h=600&fit=crop',
    link: '/collections/fertilizers',
    discount: 'Save ₹600'
  },
  {
    id: 4,
    tag: 'FREE SHIPPING',
    title: 'Free Delivery on Orders Above ₹499',
    subtitle: 'NO COUPON CODE NEEDED',
    desc: 'Order ₹499 or more and enjoy complimentary home delivery across India. Applied automatically at checkout.',
    badge: 'Always Active',
    badgeColor: '#0284C7',
    img: '/images/fertilizers-banner.png',
    link: '/collections/fertilizers',
    discount: 'Free Delivery'
  }
];

const OffersPage = () => {
  const { t, language } = useTranslation();
  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [offersLoading, setOffersLoading] = useState(true);
  const [couponsList, setCouponsList] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'offers' | 'coupons' | 'sale'
  const [copiedCode, setCopiedCode] = useState(null);

  const { showToast } = useToast();
  const { addToCart, items, updateQuantity } = useCart();
  const navigate = useNavigate();

  // Load products
  useEffect(() => {
    apiFetch('/products')
      .then(data => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch(console.error);
  }, []);

  const [appliedOfferId, setAppliedOfferId] = useState(() => {
    try {
      const raw = localStorage.getItem('sunttekagro_applied_offer');
      if (raw) {
        if (raw.startsWith('{')) {
          const parsed = JSON.parse(raw);
          return String(parsed?.offer?.id || parsed?.id || '');
        }
        return String(raw);
      }
    } catch {}
    return '';
  });

  // Load admin offers and coupons
  useEffect(() => {
    const sortOffers = (list) => {
      const resolveBogo = (o) => {
        let b = parseInt(o.buyQty, 10);
        let g = parseInt(o.getQty, 10);
        const m = `${o.tag || ''} ${o.title || ''}`.match(/BUY\s*(\d+)\s*GET\s*(\d+)/i);
        if (m) {
          if (!b || !g || (b === 1 && g === 1 && (parseInt(m[1], 10) !== 1 || parseInt(m[2], 10) !== 1))) {
            b = parseInt(m[1], 10);
            g = parseInt(m[2], 10);
          }
        }
        return {
          buy: Math.max(1, b || 1),
          get: Math.max(1, g || 1)
        };
      };

      return [...list].sort((a, b) => {
        // Priority rank: 1 = 1st position, 2 = 2nd position, etc. Lowest rank at top!
        const prioA = (a.priority && a.priority > 0) ? parseInt(a.priority, 10) : 999999;
        const prioB = (b.priority && b.priority > 0) ? parseInt(b.priority, 10) : 999999;
        if (prioA !== prioB) return prioA - prioB;

        const isBogoA = a.discountType === 'BOGO' || a.discountType === 'BUY_X_GET_Y';
        const isBogoB = b.discountType === 'BOGO' || b.discountType === 'BUY_X_GET_Y';
        if (isBogoA && !isBogoB) return -1;
        if (!isBogoA && isBogoB) return 1;
        if (isBogoA && isBogoB) {
          const numA = resolveBogo(a);
          const numB = resolveBogo(b);
          if (numA.buy !== numB.buy) return numA.buy - numB.buy;
          return numA.get - numB.get;
        }
        return 0;
      });
    };

    const tryFallbackOffers = () => {
      try {
        const savedOffers = localStorage.getItem('Sunttekagro_admin_offers');
        if (savedOffers) {
          const parsed = JSON.parse(savedOffers);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setOffers(sortOffers(parsed.filter(o => o.isActive !== false)));
            return;
          }
        }
      } catch (e) {
        console.error('Error loading admin offers:', e);
      }
      setOffers([]);
    };

    setOffersLoading(true);
    // 1. Promotional Offers from API or fallback
    apiFetch('/offers?activeOnly=true')
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setOffers(sortOffers(data));
        } else {
          tryFallbackOffers();
        }
      })
      .catch(() => {
        tryFallbackOffers();
      })
      .finally(() => {
        setOffersLoading(false);
      });

    // 2. Active Coupons
    try {
      const activeCoupons = getAdminCoupons();
      if (Array.isArray(activeCoupons) && activeCoupons.length > 0) {
        setCouponsList(activeCoupons);
      }
    } catch (e) {
      console.error('Error loading coupons:', e);
    }
  }, []);

  const handleApplyOffer = (offer) => {
    const isBogo = offer.discountType === 'BOGO' || offer.discountType === 'BUY_X_GET_Y';
    const buyQty = Math.max(1, parseInt(offer.buyQty, 10) || 1);
    const getQty = Math.max(1, parseInt(offer.getQty, 10) || 1);
    const bundleSize = isBogo ? (buyQty + getQty) : 1;

    const catalogList = (Array.isArray(products) && products.length > 0) ? products : getAllProducts();
    const targetProduct = findProductForOffer(offer, catalogList) || catalogList[0];

    if (targetProduct) {
      const matchVariant = targetProduct.variants?.[0] || null;
      const existing = (items || []).find(it => !it.isFreeGift && String(it.id) === String(targetProduct.id) && it.variant?.id === matchVariant?.id);
      if (existing && updateQuantity) {
        updateQuantity(existing.id, existing.variant?.id, bundleSize);
      } else if (addToCart) {
        addToCart(targetProduct, bundleSize, matchVariant);
      }
    }

    try {
      localStorage.setItem('sunttekagro_applied_offer', JSON.stringify({ offer, discount: 0 }));
      window.dispatchEvent(new Event('offer_updated'));
    } catch {
      try {
        localStorage.setItem('sunttekagro_applied_offer', String(offer.id));
        window.dispatchEvent(new Event('offer_updated'));
      } catch (e) {}
    }
    setAppliedOfferId(String(offer.id));
    showToast(`🎁 ${offer.title} — ${bundleSize}x ${targetProduct?.name || 'items'} added to cart!`, 'cart');
  };

  const discountedProducts = products.filter(p => p.mrp && p.mrp > p.price).slice(0, 8);

  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast(`🎉 Coupon code "${code}" copied! Paste at checkout for discount.`, 'cart');
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const couponColorMap = [
    { bg: 'linear-gradient(135deg, #FFF8E7 0%, #FFECC7 100%)', border: '#F59E0B', badgeBg: '#D97706', textColor: '#92400E' },
    { bg: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)', border: '#4ADE80', badgeBg: '#16A34A', textColor: '#166534' },
    { bg: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)', border: '#38BDF8', badgeBg: '#0284C7', textColor: '#075985' },
    { bg: 'linear-gradient(135deg, #FAF5FF 0%, #F3E8FF 100%)', border: '#C084FC', badgeBg: '#9333EA', textColor: '#6B21A8' },
  ];

  return (
    <div style={{ background: 'var(--off-white)', minHeight: '80vh' }}>
      {/* Hero Banner */}
      <div style={{
        width: '100vw',
        height: 'clamp(380px, 48vh, 520px)',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        background: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        overflow: 'hidden'
      }}>
        {/* Background Image with Integrated Gradient */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'linear-gradient(90deg, rgba(8, 22, 15, 0.94) 0%, rgba(8, 22, 15, 0.78) 36%, rgba(8, 22, 15, 0.25) 55%, transparent 72%), url(/pro_img/shop-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'right center',
          zIndex: 1
        }} />

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'left', color: '#FFF', padding: '0 24px 0 clamp(24px, 8vw, 120px)', maxWidth: 800, opacity: 0, animation: 'revealText 1s cubic-bezier(0.25, 1, 0.5, 1) 0.2s forwards' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)', color: '#fff', padding: '6px 18px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 600, marginBottom: 16 }}>
            <Sparkles size={15} color="#FBBF24" /> {t('offersPage.badge', 'Special Offers & Discount Coupons Hub')}
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', fontWeight: 800, color: '#fff', marginBottom: 14, lineHeight: 1.15 }}>
            {t('offersPage.title', 'Best Deals & Coupons For Maximum Harvest')}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.05rem', maxWidth: 520, margin: '0 0 20px 0', lineHeight: 1.5 }}>
            {t('offersPage.subtitle', 'Discover our curated promotional offers and copy exclusive discount coupons to save on your orders!')}
          </p>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                setActiveFilter('offers');
                document.getElementById('promotions-content')?.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                background: 'var(--green-primary)',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: 8,
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 4px 14px rgba(0,0,0,0.2)'
              }}
            >
              <Gift size={16} /> {t('offersPage.viewOffers', 'View Offers ({count})', { count: offers.length })}
            </button>
            <button
              onClick={() => {
                setActiveFilter('coupons');
                document.getElementById('promotions-content')?.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                background: 'rgba(255,255,255,0.92)',
                color: 'var(--text-dark)',
                border: 'none',
                padding: '10px 20px',
                borderRadius: 8,
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <Tag size={16} color="#D97706" /> {t('offersPage.viewCoupons', 'View Coupons ({count})', { count: couponsList.length })}
            </button>
          </div>
        </div>
      </div>

      <div id="promotions-content" className="container" style={{ padding: 'clamp(28px,4vw,50px) var(--container-padding)' }}>

        {/* Category Navigation Tabs */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          overflowX: 'auto',
          paddingBottom: 12,
          marginBottom: 36,
          borderBottom: '1px solid var(--border-light)',
          scrollbarWidth: 'none'
        }} className="filter-tab-bar">
          <button
            onClick={() => setActiveFilter('all')}
            style={{
              padding: '10px 20px',
              borderRadius: 'var(--radius-full)',
              border: activeFilter === 'all' ? '2px solid var(--green-primary)' : '1px solid var(--border-light)',
              background: activeFilter === 'all' ? 'var(--green-primary)' : '#FFFFFF',
              color: activeFilter === 'all' ? '#FFFFFF' : 'var(--text-dark)',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease',
              boxShadow: activeFilter === 'all' ? '0 4px 12px rgba(45,90,39,0.25)' : 'none'
            }}
          >
            <Sparkles size={16} /> {t('offersPage.allPromotions', 'All Promotions ({count})', { count: offers.length + couponsList.length })}
          </button>

          <button
            onClick={() => setActiveFilter('offers')}
            style={{
              padding: '10px 20px',
              borderRadius: 'var(--radius-full)',
              border: activeFilter === 'offers' ? '2px solid #E8773E' : '1px solid var(--border-light)',
              background: activeFilter === 'offers' ? '#E8773E' : '#FFFFFF',
              color: activeFilter === 'offers' ? '#FFFFFF' : 'var(--text-dark)',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease',
              boxShadow: activeFilter === 'offers' ? '0 4px 12px rgba(232,119,62,0.25)' : 'none'
            }}
          >
            <Gift size={16} /> {t('offersPage.specialOffers', '🎁 Special Offers ({count})', { count: offers.length })}
          </button>

          <button
            onClick={() => setActiveFilter('coupons')}
            style={{
              padding: '10px 20px',
              borderRadius: 'var(--radius-full)',
              border: activeFilter === 'coupons' ? '2px solid #0284C7' : '1px solid var(--border-light)',
              background: activeFilter === 'coupons' ? '#0284C7' : '#FFFFFF',
              color: activeFilter === 'coupons' ? '#FFFFFF' : 'var(--text-dark)',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease',
              boxShadow: activeFilter === 'coupons' ? '0 4px 12px rgba(2,132,199,0.25)' : 'none'
            }}
          >
            <Tag size={16} /> {t('offersPage.couponCodes', '🎟️ Coupon Codes ({count})', { count: couponsList.length })}
          </button>

          <button
            onClick={() => setActiveFilter('sale')}
            style={{
              padding: '10px 20px',
              borderRadius: 'var(--radius-full)',
              border: activeFilter === 'sale' ? '2px solid #DC2626' : '1px solid var(--border-light)',
              background: activeFilter === 'sale' ? '#DC2626' : '#FFFFFF',
              color: activeFilter === 'sale' ? '#FFFFFF' : 'var(--text-dark)',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease',
              boxShadow: activeFilter === 'sale' ? '0 4px 12px rgba(220,38,38,0.25)' : 'none'
            }}
          >
            <Flame size={16} /> {t('offersPage.onSale', '🔥 On Sale Products ({count})', { count: discountedProducts.length })}
          </button>
        </div>

        {/* SECTION 1: SPECIAL PROMOTIONAL OFFERS & BUNDLES */}
        {(activeFilter === 'all' || activeFilter === 'offers') && (
          <section style={{ marginBottom: 56 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#FEF3C7', color: '#92400E', padding: '4px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, marginBottom: 6 }}>
                  <Gift size={13} /> {t('offersPage.promotionalPacks', 'PROMOTIONAL PACKS & BUNDLES')}
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>
                  {t('offersPage.promotionalOffersTitle', '🎁 Special Promotional Offers')}
                </h2>
                <p style={{ color: 'var(--text-medium)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                  {t('offersPage.promotionalOffersDesc', 'Bundle deals, combo savings, and seasonal packages — no coupon code required!')}
                </p>
              </div>

              <Link to="/collections/fertilizers" className="view-all-link" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--green-primary)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {t('offersPage.shopAllFertilizers', 'Shop All Fertilizers')} <ArrowRight size={16} />
              </Link>
            </div>

            {offersLoading ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-medium)', background: '#F8FAFC', borderRadius: 16, border: '1px solid #E2E8F0' }}>
                <p style={{ fontSize: '0.92rem', margin: 0, fontWeight: 600 }}>{t('offersPage.loadingOffers', 'Loading active promotional offers from store...')}</p>
              </div>
            ) : offers.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-medium)', background: '#F8FAFC', borderRadius: 16, border: '1px solid #E2E8F0' }}>
                <p style={{ fontSize: '0.92rem', margin: 0, fontWeight: 600 }}>{t('offersPage.noOffers', 'No promotional offers currently active. Check back soon!')}</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18 }} className="offers-grid">
                {offers.map((offer, idx) => {
                  const isBogo = offer.discountType === 'BOGO' || offer.discountType === 'BUY_X_GET_Y';
                  let bQty = parseInt(offer.buyQty, 10);
                  let gQty = parseInt(offer.getQty, 10);
                  const tagMatch = `${offer.tag || ''} ${offer.title || ''}`.match(/BUY\s*(\d+)\s*GET\s*(\d+)/i);
                  if (tagMatch) {
                    if (!bQty || !gQty || (bQty === 1 && gQty === 1 && (parseInt(tagMatch[1], 10) !== 1 || parseInt(tagMatch[2], 10) !== 1))) {
                      bQty = parseInt(tagMatch[1], 10);
                      gQty = parseInt(tagMatch[2], 10);
                    }
                  }
                  bQty = Math.max(1, bQty || 1);
                  gQty = Math.max(1, gQty || 1);
                  const isApplied = Boolean(appliedOfferId && (String(appliedOfferId) === String(offer.id) || (offer.tag && String(appliedOfferId) === String(offer.tag))));

                  return (
                    <div
                      key={offer.id || idx}
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 16,
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        position: 'relative'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,0,0,0.08)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.04)'; }}
                    >
                      <div style={{ display: 'flex', flex: 1, flexDirection: 'row', minHeight: 180 }} className="offer-card-inner">
                        {/* Left: Visual Image or Gradient Banner */}
                        <div style={{
                          width: '38%',
                          minWidth: 140,
                          background: '#FFFFFF',
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          padding: 12,
                          borderRight: '1px solid #F1F5F9'
                        }}>
                          <img
                            src={offer.img || '/images/bundle_offer_1.png'}
                            alt={offer.title}
                            style={{
                              width: '100%',
                              height: '100%',
                              maxHeight: 180,
                              objectFit: 'contain',
                              background: '#FFFFFF',
                              display: 'block'
                            }}
                            onError={(e) => {
                              e.currentTarget.src = '/images/bundle_offer_1.png';
                            }}
                          />
                          <div style={{
                            position: 'absolute',
                            top: 10,
                            left: 10,
                            background: 'rgba(15, 23, 42, 0.85)',
                            backdropFilter: 'blur(4px)',
                            color: '#FFF',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 4,
                            letterSpacing: '0.04em'
                          }}>
                            {offer.tag || (isBogo ? `BUY ${bQty} GET ${gQty} FREE` : 'PROMO')}
                          </div>
                        </div>

                        {/* Right: Offer Info */}
                        <div style={{ padding: '20px 22px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                              <span style={{
                                background: isBogo
                                  ? '#ecfdf5'
                                  : (offer.discountType === 'FIXED' ? '#e0f2fe' : '#dcfce7'),
                                color: isBogo
                                  ? '#047857'
                                  : (offer.discountType === 'FIXED' ? '#0369a1' : '#15803d'),
                                border: isBogo ? '1px solid #a7f3d0' : 'none',
                                fontSize: '0.74rem',
                                fontWeight: 800,
                                padding: '3px 10px',
                                borderRadius: 'var(--radius-full)',
                                letterSpacing: '0.03em',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4
                              }}>
                                {isBogo
                                  ? `🎁 Buy ${bQty} Get ${gQty} FREE`
                                  : offer.discountType === 'FIXED' 
                                    ? `🏷️ Flat ₹${offer.discountValue} OFF` 
                                    : (offer.discountValue ? `🏷️ ${offer.discountValue}% OFF` : (offer.badge || 'Special Offer'))}
                              </span>
                              {offer.minSpend > 0 ? (
                                <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-medium)' }}>
                                  Min. ₹{offer.minSpend.toLocaleString('en-IN')}
                                </span>
                              ) : (
                                <span style={{ fontSize: '0.74rem', fontWeight: 600, color: '#16a34a' }}>
                                  No Minimum Spend
                                </span>
                              )}
                            </div>

                            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-dark)', margin: '0 0 4px 0', lineHeight: 1.3 }}>
                              {offer.title}
                            </h3>

                            {offer.subtitle && (
                              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#D97706', letterSpacing: '0.05em', marginBottom: 8 }}>
                                {offer.subtitle}
                              </div>
                            )}

                            <p style={{ color: 'var(--text-medium)', fontSize: '0.84rem', lineHeight: 1.5, margin: 0 }}>
                              {offer.desc || (
                                isBogo
                                  ? `Buy ${bQty}, get ${gQty} completely FREE! Discount automatically calculated at checkout.`
                                  : (offer.applyTo === 'SPECIFIC' ? 'Applicable on selected eligible fertilizers at checkout.' : 'Applicable on all eligible items at checkout.')
                              )}
                            </p>
                          </div>

                          <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                            {isApplied ? (
                              <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                background: '#ECFDF5',
                                color: '#059669',
                                border: '1px solid #A7F3D0',
                                padding: '6px 14px',
                                borderRadius: 6,
                                fontSize: '0.82rem',
                                fontWeight: 700
                              }}>
                                <Check size={14} /> {t('offersPage.offerActivated', 'Offer Activated!')}
                              </div>
                            ) : (
                              <button
                                onClick={() => handleApplyOffer(offer)}
                                className="btn btn-primary btn-sm"
                                style={{
                                  padding: '6px 14px',
                                  fontSize: '0.82rem',
                                  fontWeight: 700,
                                  borderRadius: 6,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6
                                }}
                              >
                                <Gift size={14} /> {t('offersPage.activateOffer', 'Add product')}
                              </button>
                            )}
                            <Link
                              to={offer.link || '/collections/fertilizers'}
                              style={{
                                fontSize: '0.82rem',
                                fontWeight: 600,
                                color: 'var(--green-primary)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4
                              }}
                            >
                              {t('offersPage.shopProducts', 'Shop Products')} <ArrowRight size={14} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* SECTION 2: EXCLUSIVE COUPON CODES */}
        {(activeFilter === 'all' || activeFilter === 'coupons') && (
          <section style={{ marginBottom: 56 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#EFF6FF', color: '#1D4ED8', padding: '4px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, marginBottom: 6 }}>
                  <Tag size={13} /> {t('offersPage.vouchersTitle', 'VOUCHERS & PROMO CODES')}
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>
                  {t('offersPage.exclusiveCouponsTitle', '🎟️ Exclusive Coupon Codes')}
                </h2>
                <p style={{ color: 'var(--text-medium)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                  {t('offersPage.exclusiveCouponsDesc', 'Click to copy any coupon code and paste it at checkout for instant savings!')}
                </p>
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-medium)', background: '#FFFFFF', border: '1px solid var(--border-light)', padding: '5px 14px', borderRadius: 20, fontWeight: 600 }}>
                  {t('offersPage.activeCodes', '{count} Active Codes', { count: couponsList.length })}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18 }} className="coupons-grid">
              {couponsList.map((coupon, idx) => {
                const colorTheme = couponColorMap[idx % couponColorMap.length];
                const isCopied = copiedCode === coupon.code;
                const isFreeShipping = coupon.type === 'shipping' || coupon.discountPercent === 0;

                return (
                  <div
                    key={coupon.code || idx}
                    style={{
                      background: colorTheme.bg,
                      borderRadius: 16,
                      border: `2px dashed ${colorTheme.border}`,
                      padding: 'clamp(18px, 2.5vw, 24px)',
                      position: 'relative',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.06)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    {/* Top row: Badge and Discount Value */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          background: colorTheme.badgeBg,
                          color: '#FFF',
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800
                        }}>
                          <Tag size={18} />
                        </div>
                        <div>
                          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: colorTheme.textColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            {coupon.badge || (isFreeShipping ? t('offersPage.freeDelivery', 'Free Delivery') : t('offersPage.discountVoucher', 'Discount Voucher'))}
                          </div>
                          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-dark)', lineHeight: 1.2 }}>
                            {isFreeShipping ? t('offersPage.freeShipping', 'FREE SHIPPING') : t('offersPage.percentOff', `${coupon.discountPercent}% OFF`, { percent: coupon.discountPercent })}
                          </div>
                        </div>
                      </div>

                      <span style={{
                        background: '#FFFFFF',
                        border: `1px solid ${colorTheme.border}`,
                        color: colorTheme.textColor,
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: '0.72rem',
                        fontWeight: 700
                      }}>
                        {coupon.minSpend > 0 ? t('offersPage.minOrder', `Min. ₹${coupon.minSpend}`, { amount: coupon.minSpend }) : t('offersPage.noMinOrder', 'No Min. Order')}
                      </span>
                    </div>

                    {/* Middle: Description */}
                    <p style={{ color: 'var(--text-dark)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: 18, fontWeight: 500 }}>
                      {coupon.description || (isFreeShipping ? 'Free home delivery on your complete order.' : `Enjoy ${coupon.discountPercent}% discount on fertilizers, seeds, and nutrients.`)}
                    </p>

                    {/* Bottom: Copy Code box & Action Button */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, background: '#FFFFFF', padding: '10px 14px', borderRadius: 10, border: '1px solid rgba(0,0,0,0.06)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 600 }}>{t('offersPage.codeLabel', 'CODE:')}</span>
                        <span style={{
                          fontFamily: 'monospace',
                          fontWeight: 800,
                          fontSize: '1rem',
                          letterSpacing: '0.08em',
                          color: colorTheme.textColor
                        }}>
                          {coupon.code}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          onClick={() => handleCopyCode(coupon.code)}
                          style={{
                            background: isCopied ? 'var(--green-primary)' : colorTheme.badgeBg,
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: 6,
                            padding: '6px 14px',
                            fontWeight: 700,
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            transition: 'all 0.2s ease'
                          }}
                          title="Click to copy coupon code"
                        >
                          {isCopied ? <CheckCircle size={14} /> : <Copy size={14} />}
                          {isCopied ? t('offersPage.copied', 'COPIED!') : t('offersPage.copyCode', 'COPY CODE')}
                        </button>
                        <Link
                          to="/collections/fertilizers"
                          style={{
                            color: 'var(--text-dark)',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            textDecoration: 'none',
                            padding: '4px 6px'
                          }}
                        >
                          {t('offersPage.apply', 'Apply')} <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 3: HOW TO APPLY OFFERS & COUPONS */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid var(--border-light)',
          padding: 'clamp(20px, 3vw, 32px)',
          marginBottom: 56,
          boxShadow: '0 2px 12px rgba(0,0,0,0.03)'
        }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <HelpCircle size={20} color="var(--green-primary)" /> {t('offersPage.howItWorksTitle', 'How Offers & Coupons Work')}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }} className="how-it-works-grid">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#FEF3C7', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.88rem', flexShrink: 0 }}>
                1
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)', marginBottom: 4 }}>{t('offersPage.step1Title', 'Select Items')}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-medium)', lineHeight: 1.4 }}>
                  {t('offersPage.step1Desc', 'Add your desired fertilizers, seeds, or garden boosters to your shopping cart.')}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#E0F2FE', color: '#0369A1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.88rem', flexShrink: 0 }}>
                2
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)', marginBottom: 4 }}>{t('offersPage.step2Title', 'Copy Coupon Code')}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-medium)', lineHeight: 1.4 }}>
                  {t('offersPage.step2Desc', 'Click "Copy Code" on any active coupon card above to save it to your clipboard.')}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#DCFCE7', color: '#15803D', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.88rem', flexShrink: 0 }}>
                3
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)', marginBottom: 4 }}>{t('offersPage.step3Title', 'Paste & Save')}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-medium)', lineHeight: 1.4 }}>
                  {t('offersPage.step3Desc', 'Paste the code in your cart or checkout page to watch your total order price drop!')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: DISCOUNTED PRODUCTS (ON SALE) */}
        {(activeFilter === 'all' || activeFilter === 'sale') && (
          <section>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#FEE2E2', color: '#B91C1C', padding: '4px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, marginBottom: 6 }}>
                  <Flame size={13} /> {t('offersPage.saleTag', 'LIMITED TIME DISCOUNTS')}
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>
                  {t('offersPage.saleTitle', '🔥 On Sale Right Now')}
                </h2>
                <p style={{ color: 'var(--text-medium)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                  {t('offersPage.saleDesc', 'Top fertilizers and agricultural essentials at direct markdown prices')}
                </p>
              </div>
              <Link to="/collections/fertilizers" className="view-all-link" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--green-primary)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {t('offersPage.viewAllSale', 'View All Sale Items')} <ArrowRight size={16} />
              </Link>
            </div>

            {discountedProducts.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }} className="offers-products-grid">
                {discountedProducts.map(p => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <div style={{
                background: '#FFFFFF',
                borderRadius: 12,
                padding: '36px 20px',
                textAlign: 'center',
                border: '1px solid var(--border-light)'
              }}>
                <p style={{ color: 'var(--text-medium)', margin: '0 0 12px 0' }}>Explore all available fertilizers in our catalog.</p>
                <Link to="/collections/fertilizers" className="btn btn-primary btn-sm">
                  Browse Catalog <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </section>
        )}
      </div>

      <style>{`
        @keyframes revealText {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 1024px) { 
          .offers-products-grid { grid-template-columns: repeat(2, 1fr) !important; } 
          .offers-grid, .coupons-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 768px) {
          .how-it-works-grid { grid-template-columns: 1fr !important; }
          .offer-card-inner { flex-direction: column !important; }
          .offer-card-inner > div:first-child { width: 100% !important; height: 160px !important; }
        }
        @media (max-width: 640px) { 
          .offers-products-grid { 
            grid-template-columns: repeat(2, 1fr) !important; 
            gap: 10px !important; 
            margin-left: -16px;
            margin-right: -16px;
            padding-left: 8px !important;
            padding-right: 8px !important;
            width: calc(100% + 32px);
          }
          .filter-tab-bar {
            margin-left: -16px;
            margin-right: -16px;
            padding-left: 16px;
            padding-right: 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default OffersPage;
