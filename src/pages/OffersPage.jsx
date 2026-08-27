import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tag, ArrowRight, Copy, CheckCircle } from 'lucide-react';
import { apiFetch } from '../api/axios';
import { coupons } from '../data/coupons';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ui/ProductCard';

const offersList = [
  {
    id: 1,
    title: '10% OFF on Orders Above ₹1,499',
    desc: 'Use code Sunttekagro10 at checkout. Valid on all fertilizers, seeds, and pots.',
    code: 'Sunttekagro10',
    badge: 'Popular',
    badgeColor: '#E8773E',
    bg: 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)',
    borderColor: '#FFB74D'
  },
  {
    id: 2,
    title: '15% OFF on Orders Above ₹1,999',
    desc: 'Use code PLANT15 at checkout. Maximum savings for fertilizer lovers.',
    code: 'PLANT15',
    badge: 'Best Savings',
    badgeColor: '#2D5A27',
    bg: 'linear-gradient(135deg, #EEF7EC 0%, #C5E8C0 100%)',
    borderColor: '#7BAF6E'
  },
  {
    id: 3,
    title: '20% OFF for New Fertilizer Parents',
    desc: 'Use code WELCOME20 on your order above ₹999.',
    code: 'WELCOME20',
    badge: 'New User',
    badgeColor: '#4A7C59',
    bg: 'linear-gradient(135deg, #F0FFF4 0%, #D4EDDA 100%)',
    borderColor: '#4A7C59'
  },
  {
    id: 4,
    title: 'Free Delivery on Orders Above ₹499',
    desc: 'Shop for ₹499 or more and get free home delivery across India. No code needed.',
    code: 'AUTO',
    badge: 'Always On',
    badgeColor: '#2B7FAD',
    bg: 'linear-gradient(135deg, #E8F4FD 0%, #BEE3F8 100%)',
    borderColor: '#4299E1'
  }
];

const OffersPage = () => {
  const [products, setProducts] = useState([]);
  
  useEffect(() => {
    apiFetch('/products')
      .then(data => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch(console.error);
  }, []);

  const discountedProducts = products.filter(p => p.mrp && p.mrp > p.price).slice(0, 8);

  const { showToast } = useToast();
  const navigate = useNavigate();
  const [copiedCode, setCopiedCode] = useState(null);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast(`🎉 Coupon code ${code} copied to clipboard!`, 'cart');
    setTimeout(() => setCopiedCode(null), 3000);
  };

  return (
    <div style={{ background: 'var(--off-white)', minHeight: '80vh' }}>
      {/* Hero */}
      <div style={{
        width: '100vw',
        height: 'clamp(400px, 50vh, 600px)',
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
        {/* Background Image */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'url(/images/offers.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0,
          zIndex: 1,
          animation: 'revealFromBottom 1s cubic-bezier(0.25, 1, 0.5, 1) forwards'
        }} />

        {/* Dark Overlay for Text Readability */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10, 28, 18, 0.5)',
          zIndex: 1,
          opacity: 0,
          animation: 'revealOverlay 1s cubic-bezier(0.25, 1, 0.5, 1) forwards'
        }} />

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'left', color: '#FFF', padding: '0 24px 0 clamp(24px, 8vw, 120px)', maxWidth: 800, opacity: 0, animation: 'revealText 1s cubic-bezier(0.25, 1, 0.5, 1) 0.2s forwards' }}>
          <span style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '6px 18px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600, display: 'inline-block', marginBottom: 16 }}>
            ⚡ Exclusive Coupon Codes & Deals
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
            Deals That Make You Happy
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.1rem', maxWidth: 480, margin: '0' }}>
            Click to copy any coupon code and apply it instantly at checkout!
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: 'clamp(32px,5vw,60px) var(--container-padding)' }}>

        {/* Offer Cards */}
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, marginBottom: 24, color: 'var(--text-dark)' }}>
          Active Coupon Codes
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 56 }} className="offers-grid">
          {offersList.map(offer => (
            <div
              key={offer.id}
              style={{
                background: offer.bg,
                borderRadius: 'var(--radius-xl)',
                padding: 'clamp(16px, 3vw, 28px) clamp(16px, 4vw, 32px)',
                border: `2px solid ${offer.borderColor}`,
                position: 'relative',
                overflow: 'hidden',
                transition: 'transform 0.4s ease, box-shadow 0.4s ease'
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.08)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ position: 'absolute', top: 16, right: 16 }}>
                <span style={{ background: offer.badgeColor, color: '#fff', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em' }}>
                  {offer.badge}
                </span>
              </div>

              <Tag size={28} color={offer.badgeColor} style={{ marginBottom: 12 }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1rem, 3vw, 1.2rem)', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 10, paddingRight: 'clamp(8px, 15%, 80px)' }}>
                {offer.title}
              </h3>
              <p style={{ color: 'var(--text-medium)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 20 }}>
                {offer.desc}
              </p>

              {offer.code !== 'AUTO' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleCopyCode(offer.code)}
                    style={{
                      background: 'rgba(0,0,0,0.06)',
                      border: `1.5px dashed ${offer.badgeColor}`,
                      borderRadius: 8,
                      padding: 'clamp(4px, 1.5vw, 8px) clamp(8px, 2vw, 16px)',
                      fontFamily: 'monospace',
                      fontWeight: 800,
                      fontSize: 'clamp(0.85rem, 2vw, 1.1rem)',
                      letterSpacing: '0.1em',
                      color: offer.badgeColor,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8
                    }}
                    title="Click to copy code"
                  >
                    {copiedCode === offer.code ? <CheckCircle size={16} color="var(--green-primary)" /> : <Copy size={16} />}
                    {copiedCode === offer.code ? 'COPIED!' : offer.code}
                  </button>
                  <Link to="/collections/fertilizers" className="btn btn-primary btn-sm">
                    Shop Fertilizers <ArrowRight size={14} />
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--green-primary)', fontWeight: 600 }}>✅ Auto-applied at checkout</span>
                  <Link to="/collections/fertilizers" className="btn btn-primary btn-sm">
                    Shop Fertilizers <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Discounted Products */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 6 }}>
              🔥 On Sale Right Now
            </h2>
            <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Grab these before they sell out</p>
          </div>
          <Link to="/collections/fertilizers" className="view-all-link">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }} className="offers-products-grid">
          {discountedProducts.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes revealFromBottom {
          0% { opacity: 0; transform: translateY(50px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes revealOverlay {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes revealText {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 1024px) { .offers-products-grid { grid-template-columns: repeat(2, 1fr) !important; } }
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
          .offers-grid {
            display: flex !important;
            overflow-x: auto !important;
            scroll-snap-type: x mandatory;
            padding-bottom: 8px;
            margin-left: -16px;
            margin-right: -16px;
            padding-left: 16px;
            padding-right: 16px;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }
          .offers-grid::-webkit-scrollbar {
            display: none;
          }
          .offers-grid > div {
            min-width: 85% !important;
            flex: 0 0 85%;
            scroll-snap-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default OffersPage;
