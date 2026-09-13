import { Link, useNavigate, useLocation } from 'react-router-dom';
import { MessageCircle, Phone, Mail, MapPin, ExternalLink, ShieldCheck } from 'lucide-react';
import InstagramLogo, { INSTAGRAM_URL } from '../ui/InstagramLogo';

const WhatsAppIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.031 2C6.496 2 2 6.497 2 12.034c0 1.954.561 3.778 1.531 5.32L2.094 22l4.821-1.424c1.474.877 3.208 1.385 5.116 1.385 5.535 0 10.031-4.497 10.031-10.034C22.062 6.497 17.566 2 12.031 2zm5.795 14.373c-.244.686-1.423 1.314-1.97 1.38-.522.062-1.205.088-3.923-1.034-3.473-1.436-5.719-4.996-5.895-5.231-.176-.235-1.411-1.879-1.411-3.585 0-1.706.892-2.548 1.209-2.898.318-.35.694-.438.925-.438.231 0 .463.003.664.013.212.01.498-.08.777.591.294.706 1.002 2.449 1.09 2.628.088.179.146.388.029.623-.117.235-.176.382-.352.588-.176.206-.37.46-.528.618-.176.176-.36.368-.155.721.205.353.914 1.508 1.961 2.44 1.347 1.199 2.482 1.571 2.835 1.748.353.176.559.147.765-.088.206-.235.882-1.03 1.117-1.383.235-.353.47-.294.794-.176.324.118 2.059 1.01 2.412 1.186.353.176.588.265.676.412.088.147.088.853-.156 1.539z" />
  </svg>
);

const footerCategories = [
  { name: 'Best Sellers', href: '/collections/most-loved' },
  { name: 'New Arrivals', href: '/collections/new-arrivals' },
  { name: 'Fertilizers', href: '/collections/fertilizers' },
  { name: 'Special Offers', href: '/pages/offers' },
];

const footerAbout = [
  { name: 'Our Story', href: '/pages/about-us' },
  { name: 'Blogs & Guides', href: '/pages/blogs' },
  { name: 'Locate Stores', href: '/pages/our-stores' },
  { name: 'Contact Us', href: '/pages/contacts' },
];

const footerHelp = [
  { name: 'Store Policies', href: '/pages/policies' },
  { name: 'FAQs', href: '/#faq' },
  { name: 'Shipping Policy', href: '/pages/shipping-policy' },
  { name: 'Customer Support', href: '/pages/contacts' },
];

const footerLegal = [
  { name: 'Privacy Policy', href: '/pages/privacy-policy' },
  { name: 'Terms & Conditions', href: '/pages/terms' },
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
      background: '#07150E',
      color: '#FFF',
      padding: '0',
      fontFamily: 'var(--font-sans)',
      borderTop: '1px solid rgba(255,255,255,0.06)'
    }} role="contentinfo">

      {/* Features Bar (Marquee) */}
      <div style={{ background: '#E8612C' }}>
        <div className="marquee-container" style={{ padding: '12px 0', fontSize: '0.92rem', fontWeight: 600, color: '#FFF' }}>
          <div className="marquee-track">
            <div className="marquee-item"><span>🌿</span> Premium Quality</div>
            <div className="marquee-item"><span>💳</span> Secure Payments</div>
            <div className="marquee-item"><span>🚚</span> Fast Delivery</div>
            <div className="marquee-item"><span>🏆</span> 100% Satisfaction</div>
            {/* Seamless loop duplicates */}
            <div className="marquee-item"><span>🌿</span> Premium Quality</div>
            <div className="marquee-item"><span>💳</span> Secure Payments</div>
            <div className="marquee-item"><span>🚚</span> Fast Delivery</div>
            <div className="marquee-item"><span>🏆</span> 100% Satisfaction</div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div style={{ width: '100%', padding: 'clamp(28px, 4vw, 48px) var(--container-padding)' }}>
        <div className="premium-footer-grid">

          {/* Brand Column */}
          <div className="footer-brand-col">
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none', marginBottom: 16 }}>
              <img
                src="/logo.png"
                alt="Sunttekagro Logo"
                style={{ height: 75, width: 'auto', objectFit: 'contain' }}
              />
            </Link>
            <p className="footer-brand-desc">
              India's #1 online fertilizer store. Making gardening easy, accessible, and joyful for everyone — from your first fertilizer to a full jungle.
            </p>

            {/* Social Links Row */}
            <div className="footer-social-row">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Sunttekagro on Instagram"
                title="Instagram"
                className="footer-social-btn instagram-btn"
              >
                <InstagramLogo size={22} />
              </a>

              <a
                href="https://wa.me/919372219396"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Sunttekagro on WhatsApp"
                title="WhatsApp Support"
                className="footer-social-btn whatsapp-btn"
              >
                <WhatsAppIcon size={20} />
              </a>

              <a
                href="tel:+919372219396"
                aria-label="Call Sunttek Customer Care"
                title="Call Support"
                className="footer-social-btn phone-btn"
              >
                <Phone size={18} color="#FF6A00" />
              </a>

              <a
                href="mailto:Sunttekindia@gmail.com"
                aria-label="Email Sunttek Agro"
                title="Email Us"
                className="footer-social-btn email-btn"
              >
                <Mail size={18} color="#FF6A00" />
              </a>
            </div>
          </div>

          {/* Column 1: Shop / Categories */}
          <div className="footer-links-col">
            <h3 className="premium-footer-title">CATEGORIES</h3>
            <div className="footer-links-list">
              {footerCategories.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">
                  {l.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Column 2: About Us */}
          <div className="footer-links-col">
            <h3 className="premium-footer-title">ABOUT US</h3>
            <div className="footer-links-list">
              {footerAbout.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">
                  {l.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Column 3: Help & Support */}
          <div className="footer-links-col">
            <h3 className="premium-footer-title">HELP</h3>
            <div className="footer-links-list">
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

          {/* Column 4: Legal & Policies */}
          <div className="footer-links-col">
            <h3 className="premium-footer-title">LEGAL</h3>
            <div className="footer-links-list">
              {footerLegal.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">{l.name}</Link>
              ))}
            </div>
          </div>

          {/* Contact Details Bar (Full Width Glassmorphic Card) */}
          <div className="footer-contact-column">
            <div className="contact-cards-container">
              <a
                href="https://maps.google.com/?q=SUNTTEK+AGRICULTURE+PRODUCTS+100+footi+Road+Vishrambag+Sangli"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-card-pill"
                title="View on Google Maps"
              >
                <div className="contact-pill-icon">
                  <MapPin size={18} color="#FF6A00" />
                </div>
                <div className="contact-pill-content">
                  <span className="contact-pill-label">Store Location</span>
                  <span className="contact-pill-value">SUNTTEK AGRICULTURE PRODUCTS, 100 footi Road, Vishrambag Sangli</span>
                </div>
              </a>

              <a href="tel:+919372219396" className="contact-card-pill" title="Call Us">
                <div className="contact-pill-icon">
                  <Phone size={18} color="#FF6A00" />
                </div>
                <div className="contact-pill-content">
                  <span className="contact-pill-label">Phone Support</span>
                  <span className="contact-pill-value">+91 9372219396</span>
                </div>
              </a>

              <a href="mailto:Sunttekindia@gmail.com" className="contact-card-pill" title="Email Us">
                <div className="contact-pill-icon">
                  <Mail size={18} color="#FF6A00" />
                </div>
                <div className="contact-pill-content">
                  <span className="contact-pill-label">Email Support</span>
                  <span className="contact-pill-value">Sunttekindia@gmail.com</span>
                </div>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: '#040C08' }}>
        <div className="footer-bottom-bar">
          <p style={{ color: '#889D91', fontSize: '0.86rem', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
            © 2026 <span style={{ color: '#FF6A00', fontWeight: 600 }}>Sunttekagro</span>. All rights reserved.
          </p>

          <div className="footer-bottom-links">
            <Link to="/pages/privacy-policy" className="premium-legal-link">Privacy Policy</Link>
            <span className="legal-dot">●</span>
            <Link to="/pages/terms" className="premium-legal-link">Terms & Conditions</Link>
            <span className="legal-dot">●</span>
            <Link to="/pages/refund-policy" className="premium-legal-link">Refund Policy</Link>
            <span className="legal-dot">●</span>
            <Link to="/pages/shipping-policy" className="premium-legal-link">Shipping</Link>
            <span className="legal-dot">●</span>
            <Link to="/pages/cancellation-policy" className="premium-legal-link">Cancellation</Link>
          </div>
        </div>
      </div>

      <style>{`
      .premium-footer-grid {
        display: grid;
        grid-template-columns: 2.2fr 1fr 1fr 1fr 1fr;
        gap: 32px clamp(20px, 3vw, 40px);
        align-items: start;
      }
      .footer-brand-col {
        display: flex;
        flex-direction: column;
        padding-right: clamp(0px, 3vw, 32px);
      }
      .footer-brand-desc {
        color: #9DB0A4;
        font-size: 0.92rem;
        line-height: 1.6;
        margin-bottom: 20px;
        max-width: 340px;
      }
      .footer-social-row {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .footer-social-btn {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: #FFF;
        text-decoration: none;
        transition: all 0.25s ease;
      }
      .footer-social-btn:hover {
        background: rgba(255, 255, 255, 0.12);
        transform: translateY(-2px);
        border-color: rgba(255, 255, 255, 0.25);
      }
      .footer-social-btn.whatsapp-btn:hover {
        color: #25D366;
        border-color: rgba(37, 211, 102, 0.4);
        box-shadow: 0 4px 14px rgba(37, 211, 102, 0.25);
      }
      .footer-social-btn.instagram-btn:hover {
        box-shadow: 0 4px 14px rgba(225, 48, 108, 0.3);
      }
      .footer-social-btn.phone-btn:hover,
      .footer-social-btn.email-btn:hover {
        border-color: rgba(255, 106, 0, 0.4);
        box-shadow: 0 4px 14px rgba(255, 106, 0, 0.25);
      }
      .premium-footer-title {
        color: #FFF;
        font-size: 0.95rem;
        font-weight: 700;
        margin: 0 0 16px 0;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .footer-links-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .premium-footer-link {
        color: #9DB0A4;
        text-decoration: none;
        font-size: 0.9rem;
        transition: all 0.2s ease;
        display: inline-block;
      }
      .premium-footer-link:hover {
        color: #FF6A00;
        transform: translateX(3px);
      }
      .footer-contact-column {
        grid-column: 1 / -1;
        margin-top: 16px;
        padding-top: 24px;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
      }
      .contact-cards-container {
        display: grid;
        grid-template-columns: 1.6fr 1fr 1fr;
        gap: 16px;
      }
      .contact-card-pill {
        display: flex;
        align-items: center;
        gap: 14px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.07);
        border-radius: 12px;
        padding: 12px 16px;
        color: #E2ECE5;
        text-decoration: none;
        transition: all 0.25s ease;
      }
      .contact-card-pill:hover {
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 106, 0, 0.35);
        transform: translateY(-2px);
      }
      .contact-pill-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: rgba(255, 106, 0, 0.12);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .contact-pill-content {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .contact-pill-label {
        font-size: 0.75rem;
        color: #7D9285;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        margin-bottom: 2px;
      }
      .contact-pill-value {
        font-size: 0.88rem;
        color: #E4EBE7;
        line-height: 1.35;
        white-space: normal;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .footer-bottom-bar {
        width: 100%;
        padding: 16px var(--container-padding);
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 14px;
      }
      .footer-bottom-links {
        display: flex;
        gap: 10px;
        align-items: center;
        flex-wrap: wrap;
      }
      .legal-dot {
        color: #43544B;
        font-size: 0.55rem;
      }
      .premium-legal-link {
        color: #768B7F;
        text-decoration: none;
        font-size: 0.82rem;
        transition: color 0.2s;
      }
      .premium-legal-link:hover {
        color: #FF6A00;
      }

      /* Responsive Breakpoints */
      @media (max-width: 1024px) {
        .premium-footer-grid {
          grid-template-columns: 1fr 1fr 1fr 1fr;
          gap: 28px 20px;
        }
        .footer-brand-col {
          grid-column: 1 / -1;
          padding-right: 0;
          margin-bottom: 8px;
        }
        .contact-cards-container {
          grid-template-columns: 1fr;
          gap: 12px;
        }
      }

      @media (max-width: 640px) {
        .premium-footer-grid {
          grid-template-columns: 1fr 1fr;
          gap: 28px 16px;
        }
        .footer-brand-col {
          grid-column: 1 / -1;
          padding-right: 0;
          margin-bottom: 4px;
        }
        .footer-brand-desc {
          font-size: 0.88rem;
          margin-bottom: 16px;
        }
        .premium-footer-title {
          font-size: 0.88rem;
          margin-bottom: 12px;
        }
        .premium-footer-link {
          font-size: 0.85rem;
          padding: 3px 0;
        }
        .footer-links-list {
          gap: 8px;
        }
        .contact-cards-container {
          grid-template-columns: 1fr;
          gap: 10px;
        }
        .contact-card-pill {
          padding: 10px 14px;
        }
        .contact-pill-value {
          font-size: 0.82rem;
        }
        .footer-bottom-bar {
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          padding-bottom: 85px !important;
          padding-right: 76px !important;
        }
        .footer-bottom-links {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 12px;
          line-height: 1.6;
        }
      }
    `}</style>
    </footer>
  );
};

export default Footer;
