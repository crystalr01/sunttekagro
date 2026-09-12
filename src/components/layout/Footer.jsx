import { Link, useNavigate, useLocation } from 'react-router-dom';
import { MessageCircle, Phone, Mail, Leaf, MapPin } from 'lucide-react';
import InstagramLogo, { INSTAGRAM_URL } from '../ui/InstagramLogo';

const InstagramIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const FacebookIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const YoutubeIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </svg>
);

const TwitterIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const footerShop = [
  // { name: 'Fertilizers', href: '/collections/fertilizers' },
  // { name: 'Seeds', href: '/collections/seeds' },
  // { name: 'Pots & Fertilizers', href: '/collections/fertilizers' },
  { name: 'Best Sellers', href: '/collections/most-loved' },
  { name: 'New Arrivals', href: '/collections/new-arrivals' },
  { name: 'Fertilizers', href: '/collections/fertilizers' },
  // { name: 'Fertilizer Care', href: '/collections/fertilizer-care' },
];

const footerServices = [
  // { name: 'Gifting', href: '/pages/gifting' },
  // { name: 'Gift Cards', href: '/products/Sunttekagro-gift-card' },
  // { name: 'Corporate Gifts', href: '/pages/corporate-gifting' },
  { name: 'Blog', href: '/pages/blogs' },
  { name: 'Offers', href: '/pages/offers' },
  // { name: 'Garden Services', href: '/pages/Sunttekagro-garden-services' },
  { name: 'Locate Store', href: '/pages/our-stores' },
];

const footerAbout = [
  { name: 'Our Story', href: '/pages/about-us' },
  { name: 'Contact Us', href: '/pages/contacts' },
  { name: 'Locate Stores', href: '/pages/our-stores' },
  // { name: 'Own Grown', href: '/pages/owngrown' },
  // { name: 'Fertilizer Parent Rewards Club', href: '/pages/fertilizer-parent-club' },
];

const footerHelp = [
  { name: 'Store Policies', href: '/pages/policies' },
  { name: 'FAQ', href: '/#faq' },
  { name: 'Contact', href: '/pages/contacts' }
];

const footerLegal = [
  { name: 'Privacy Policy', href: '/pages/privacy-policy' },
  { name: 'Terms & Conditions', href: '/pages/terms' },
  { name: 'Shipping Policy', href: '/pages/shipping-policy' },
  { name: 'Refund Policy', href: '/pages/refund-policy' },
  { name: 'Cancellation Policy', href: '/pages/cancellation-policy' },
  { name: 'Disclaimer', href: '/pages/disclaimer' },
];

const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleHashLink = (e, href) => {
    e.preventDefault();
    if (location.pathname === '/') {
      const id = href.replace('/#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(href);
    }
  };

  return (
    <footer style={{
      width: '100vw',
      position: 'relative',
      left: '50%',
      right: '50%',
      marginLeft: '-50vw',
      marginRight: '-50vw',
      background: '#08170F',
      color: '#FFF',
      padding: '0',
      fontFamily: 'var(--font-sans)',
      borderTop: '1px solid rgba(255,255,255,0.05)'
    }} role="contentinfo">

      {/* Features Bar (Marquee) */}
      <div style={{ background: '#E8612C' }}>
        <div className="marquee-container" style={{ padding: '12px 0', fontSize: '0.95rem', fontWeight: 600, color: '#FFF' }}>
          <div className="marquee-track">
            {/* First set */}
            <div className="marquee-item"><span>🌿</span> Premium Quality</div>
            <div className="marquee-item"><span>💳</span> Secure Payments</div>
            <div className="marquee-item"><span>🚚</span> Fast Delivery</div>
            <div className="marquee-item"><span>🏆</span> 100% Satisfaction</div>
            {/* Duplicate set for seamless loop */}
            <div className="marquee-item"><span>🌿</span> Premium Quality</div>
            <div className="marquee-item"><span>💳</span> Secure Payments</div>
            <div className="marquee-item"><span>🚚</span> Fast Delivery</div>
            <div className="marquee-item"><span>🏆</span> 100% Satisfaction</div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div style={{ width: '100%', padding: 'clamp(16px, 2vw, 24px) var(--container-padding)' }}>
        <div className="premium-footer-grid">

          {/* Brand Column */}
          {/* Brand Column */}
          <div style={{ display: 'flex', flexDirection: 'column', paddingRight: 'clamp(0px, 4vw, 40px)' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', marginBottom: 16 }}>
              <img
                src="/logo.png"
                alt="Sunttekagro Logo"
                style={{ height: 85, width: 'auto', objectFit: 'contain' }}
              />
            </Link>
            <p style={{ color: '#A0B3A8', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 16, maxWidth: 320 }}>
              India's #1 online fertilizer store. Making gardening easy, accessible, and joyful for everyone — from your first fertilizer to a full jungle.
            </p>

            {/* Social Links */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Sunttekagro on Instagram"
                title="Follow us on Instagram"
                className="footer-social-link"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none'
                }}
              >
                <InstagramLogo size={28} />
              </a>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h3 className="premium-footer-title"> </h3>
            {/* <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {footerShop.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">
                  {l.name}
                </Link>
              ))}
            </div> */}
          </div>

          <div>
            <h3 className="premium-footer-title">CATEGORIES</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {footerServices.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">
                  {l.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="premium-footer-title">ABOUT US</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {footerAbout.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">
                  {l.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="premium-footer-title">HELP</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {footerHelp.map((l, i) => {
                const linkContent = <>{l.name}</>;
                if (l.href.startsWith('http')) {
                  return <a key={i} href={l.href} className="premium-footer-link" target="_blank" rel="noreferrer">{linkContent}</a>;
                } else if (l.href.startsWith('/#')) {
                  return <a key={i} href={l.href} onClick={(e) => handleHashLink(e, l.href)} className="premium-footer-link">{linkContent}</a>;
                } else {
                  return <Link key={i} to={l.href} className="premium-footer-link">{linkContent}</Link>;
                }
              })}
            </div>
          </div>

          <div>
            <h3 className="premium-footer-title">LEGAL</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {footerLegal.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">{l.name}</Link>
              ))}
            </div>
          </div>

          {/* New Contact Cards Column */}
          <div className="footer-contact-column">
            <div className="contact-cards-container">
              <div className="contact-card-pill">
                <MapPin size={18} color="#FF6A00" style={{ flexShrink: 0 }} />
                <span style={{ lineHeight: 1.4 }}>SUNTTEK AGRICULTURE PRODUCTS, 100 footi Road, Visharambhag Sangli</span>
              </div>
              <a href="tel:+919372219396" className="contact-card-pill">
                <Phone size={18} color="#FF6A00" style={{ flexShrink: 0 }} />
                <span>+91 9372219396</span>
              </a>
              <a href="mailto:Sunttekindia@gmail.com" className="contact-card-pill">
                <Mail size={18} color="#FF6A00" style={{ flexShrink: 0 }} />
                <span>Sunttekindia@gmail.com</span>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: '#050E09' }}>
        <div style={{ width: '100%', padding: '16px clamp(16px, 4vw, 32px)', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <p style={{ color: '#A0B3A8', fontSize: '0.85rem', margin: 0 }}>
            © 2026 <span style={{ color: '#FF6A00' }}>Sunttekagro</span>. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <Link to="/pages/privacy-policy" className="premium-legal-link">Privacy Policy</Link>
            <span style={{ color: '#6A7D72', fontSize: '0.6rem' }}>●</span>
            <Link to="/pages/terms" className="premium-legal-link">Terms & Conditions</Link>
            <span style={{ color: '#6A7D72', fontSize: '0.6rem' }}>●</span>
            <Link to="/pages/refund-policy" className="premium-legal-link">Refund Policy</Link>
            <span style={{ color: '#6A7D72', fontSize: '0.6rem' }}>●</span>
            <Link to="/pages/shipping-policy" className="premium-legal-link">Shipping</Link>
            <span style={{ color: '#6A7D72', fontSize: '0.6rem' }}>●</span>
            <Link to="/pages/cancellation-policy" className="premium-legal-link">Cancellation</Link>
          </div>
        </div>
      </div>

      <style>{`
      .premium-footer-grid {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1fr;
        gap: 16px clamp(24px, 3vw, 40px);
      }
      .premium-footer-title {
        color: #FFF;
        font-size: 1.1rem;
        font-weight: 700;
        margin: 0 0 16px 0;
        letter-spacing: 0.02em;
      }
      .premium-footer-link {
        color: #A0B3A8;
        text-decoration: none;
        font-size: 0.95rem;
        transition: color 0.2s;
        display: inline-block;
      }
      .premium-footer-link:hover {
        color: #E8612C;
      }
      .footer-social-link {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        background: rgba(255,255,255,0.05);
        color: #A0B3A8;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
      }
      .footer-social-link:hover {
        background: rgba(255,255,255,0.14) !important;
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(225,48,108,0.35);
      }
      .footer-contact-column {
        grid-column: 1 / -1;
        margin-top: 0;
      }
      .contact-cards-container {
        display: flex;
        flex-direction: row;
        gap: 16px;
        flex-wrap: wrap;
        justify-content: center;
      }
      .contact-card-pill {
        display: flex;
        align-items: center;
        gap: 12px;
        color: #E4EBE7;
        font-size: 0.95rem;
        text-decoration: none;
        transition: all 0.3s ease;
      }
      .contact-card-pill:hover {
        color: #E8612C;
      }
      .premium-legal-link {
        color: #6A7D72;
        text-decoration: none;
        font-size: 0.85rem;
        transition: color 0.2s;
      }
      .premium-legal-link:hover {
        color: #FFF;
      }
      @media (max-width: 1100px) {
        .premium-footer-grid {
          grid-template-columns: 1fr 1fr 1fr 1fr;
        }
      }
      @media (max-width: 992px) {
        .premium-footer-grid {
          grid-template-columns: 1fr 1fr 1fr;
        }
        .contact-cards-container {
          flex-direction: column !important;
        }
      }
      @media (max-width: 768px) {
        .features-bar-container {
          flex-wrap: nowrap !important;
          justify-content: flex-start !important;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .features-bar-container::-webkit-scrollbar {
          display: none;
        }
        .features-bar-container > div {
          flex-shrink: 0;
          white-space: nowrap;
        }
      }
      @media (max-width: 576px) {
        .premium-footer-grid {
          grid-template-columns: 1fr 1fr;
          gap: 32px 16px;
        }
        .premium-footer-grid > div:first-child {
          grid-column: 1 / -1;
          padding-right: 0 !important;
          margin-bottom: 8px;
        }
        .premium-footer-grid > div > div {
          gap: 12px !important;
        }
        .premium-footer-title {
          font-size: 0.95rem !important;
          margin-bottom: 16px !important;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        .premium-footer-link {
          font-size: 0.85rem !important;
        }
        .footer-social-link {
          width: 34px !important;
          height: 34px !important;
        }
        .footer-contact-link {
          font-size: 0.85rem !important;
        }
        .premium-footer-grid > div:first-child p {
          font-size: 0.85rem !important;
          line-height: 1.5 !important;
          margin-bottom: 24px !important;
        }
      }
    `}</style>
    </footer>
  );
};

export default Footer;
