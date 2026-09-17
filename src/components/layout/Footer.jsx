import { Link, useNavigate, useLocation } from 'react-router-dom';
import { MessageCircle, Phone, Mail, MapPin, ExternalLink, ShieldCheck } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';
import LanguageSelector from '../ui/LanguageSelector';
import InstagramLogo, { INSTAGRAM_URL } from '../ui/InstagramLogo';
import WhatsAppLogo, { WHATSAPP_URL } from '../ui/WhatsAppLogo';
import PhoneLogo from '../ui/PhoneLogo';
import MailLogo from '../ui/MailLogo';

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

const translateFooterLabel = (name, t) => {
  const map = {
    'Best Sellers': t('nav.bestsellers', 'Best Sellers'),
    'New Arrivals': t('sections.newArrivals', 'New Arrivals'),
    'Fertilizers': t('nav.fertilizers', 'Fertilizers'),
    'Special Offers': t('banners.specialOffer', 'Special Offers'),
    'Our Story': t('nav.aboutUs', 'Our Story'),
    'Blogs & Guides': t('nav.blogs', 'Blogs & Guides'),
    'Locate Stores': t('nav.storeLocator', 'Locate Stores'),
    'Contact Us': t('footer.contactUs', 'Contact Us'),
    'Store Policies': t('footer.legalTitle', 'Store Policies'),
    'FAQs': t('footer.faq', 'FAQs'),
    'Shipping Policy': t('footer.shippingPolicy', 'Shipping Policy'),
    'Customer Support': t('footer.contactUs', 'Customer Support'),
    'Privacy Policy': t('footer.privacyPolicy', 'Privacy Policy'),
    'Terms & Conditions': t('footer.termsConditions', 'Terms & Conditions'),
    'Refund Policy': t('footer.refundPolicy', 'Refund Policy'),
    'Cancellation Policy': t('footer.cancellationPolicy', 'Cancellation Policy'),
    'Disclaimer': t('footer.disclaimer', 'Disclaimer'),
    'Shipping': t('footer.shippingPolicy', 'Shipping'),
    'Cancellation': t('footer.cancellationPolicy', 'Cancellation'),
  };
  return map[name] || name;
};

const Footer = () => {
  const { t } = useTranslation();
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
      background: 'linear-gradient(180deg, #0B3C2D 0%, #062018 100%)',
      color: '#FFF',
      padding: '0',
      fontFamily: 'var(--font-sans)',
      borderTop: '1px solid rgba(255,255,255,0.08)'
    }} role="contentinfo">

      {/* Features Bar (Marquee) */}
      <div style={{ background: '#E8612C' }}>
        <div className="marquee-container" style={{ padding: '12px 0', fontSize: '0.95rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.02em' }}>
          <div className="marquee-track">
            <div className="marquee-item" style={{ color: '#FFFFFF', fontWeight: 800 }}><span>🌿</span> {t('trustBadges.genuineTitle', 'Premium Quality')}</div>
            <div className="marquee-item" style={{ color: '#FFFFFF', fontWeight: 800 }}><span>💳</span> {t('trustBadges.securePaymentTitle', 'Secure Payments')}</div>
            <div className="marquee-item" style={{ color: '#FFFFFF', fontWeight: 800 }}><span>🚚</span> {t('trustBadges.freeShippingTitle', 'Fast Delivery')}</div>
            <div className="marquee-item" style={{ color: '#FFFFFF', fontWeight: 800 }}><span>🏆</span> {t('trustBadges.genuineTitle', '100% Satisfaction')}</div>
            {/* Seamless loop duplicates */}
            <div className="marquee-item" style={{ color: '#FFFFFF', fontWeight: 800 }}><span>🌿</span> {t('trustBadges.genuineTitle', 'Premium Quality')}</div>
            <div className="marquee-item" style={{ color: '#FFFFFF', fontWeight: 800 }}><span>💳</span> {t('trustBadges.securePaymentTitle', 'Secure Payments')}</div>
            <div className="marquee-item" style={{ color: '#FFFFFF', fontWeight: 800 }}><span>🚚</span> {t('trustBadges.freeShippingTitle', 'Fast Delivery')}</div>
            <div className="marquee-item" style={{ color: '#FFFFFF', fontWeight: 800 }}><span>🏆</span> {t('trustBadges.genuineTitle', '100% Satisfaction')}</div>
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
              {t('footer.tagline', "India's #1 online Organic fertilizer store. Making gardening easy, accessible, and joyful for everyone — from your first fertilizer to a full jungle.")}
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
                <InstagramLogo size={28} />
              </a>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Sunttekagro on WhatsApp"
                title="WhatsApp Support"
                className="footer-social-btn whatsapp-btn"
              >
                <WhatsAppLogo size={28} />
              </a>

              <a
                href="tel:+919372219396"
                aria-label="Call Sunttek Customer Care"
                title="Call Support"
                className="footer-social-btn phone-btn"
              >
                <PhoneLogo size={28} />
              </a>

              <a
                href="mailto:Sunttekindia@gmail.com"
                aria-label="Email Sunttek Agro"
                title="Email Us"
                className="footer-social-btn email-btn"
              >
                <MailLogo size={28} />
              </a>
            </div>
          </div>

          {/* Column 1: Shop / Categories */}
          <div className="footer-links-col">
            <h3 className="premium-footer-title">{t('footer.shopTitle', 'CATEGORIES')}</h3>
            <div className="footer-links-list">
              {footerCategories.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">
                  {translateFooterLabel(l.name, t)}
                </Link>
              ))}
            </div>
          </div>

          {/* Column 2: About Us */}
          <div className="footer-links-col">
            <h3 className="premium-footer-title">{t('footer.aboutUsTitle', 'ABOUT US')}</h3>
            <div className="footer-links-list">
              {footerAbout.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">
                  {translateFooterLabel(l.name, t)}
                </Link>
              ))}
            </div>
          </div>

          {/* Column 3: Help & Support */}
          <div className="footer-links-col">
            <h3 className="premium-footer-title">{t('footer.customerCareTitle', 'HELP')}</h3>
            <div className="footer-links-list">
              {footerHelp.map((l, i) => {
                const linkContent = <>{translateFooterLabel(l.name, t)}</>;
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
            <h3 className="premium-footer-title">{t('footer.legalTitle', 'LEGAL')}</h3>
            <div className="footer-links-list">
              {footerLegal.map((l, i) => (
                <Link key={i} to={l.href} className="premium-footer-link">{translateFooterLabel(l.name, t)}</Link>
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
                  <span className="contact-pill-label">{t('nav.storeLocator', 'Store Location')}</span>
                  <span className="contact-pill-value">SUNTTEK AGRICULTURE PRODUCTS, 100 footi Road, Vishrambag Sangli</span>
                </div>
              </a>

              <a href="tel:+919372219396" className="contact-card-pill" title="Call Us">
                <div className="contact-pill-icon">
                  <Phone size={18} color="#FF6A00" />
                </div>
                <div className="contact-pill-content">
                  <span className="contact-pill-label">{t('footer.phone', 'Phone Support')}</span>
                  <span className="contact-pill-value">+91 9372219396</span>
                </div>
              </a>

              <a href="mailto:Sunttekindia@gmail.com" className="contact-card-pill" title="Email Us">
                <div className="contact-pill-icon">
                  <Mail size={18} color="#FF6A00" />
                </div>
                <div className="contact-pill-content">
                  <span className="contact-pill-label">{t('footer.email', 'Email Support')}</span>
                  <span className="contact-pill-value">Sunttekindia@gmail.com</span>
                </div>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0, 0, 0, 0.25)', padding: '16px 0' }}>
        <div className="footer-bottom-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <p style={{ color: '#FFFFFF', fontSize: '0.86rem', margin: 0, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
              © 2026 <span style={{ color: '#FF6A00', fontWeight: 700 }}>Sunttekagro</span>. All rights reserved.
            </p>
            <LanguageSelector variant="footer" />
          </div>

          <div className="footer-bottom-links">
            <Link to="/pages/privacy-policy" className="premium-legal-link">{translateFooterLabel('Privacy Policy', t)}</Link>
            <span className="legal-dot">●</span>
            <Link to="/pages/terms" className="premium-legal-link">{translateFooterLabel('Terms & Conditions', t)}</Link>
            <span className="legal-dot">●</span>
            <Link to="/pages/refund-policy" className="premium-legal-link">{translateFooterLabel('Refund Policy', t)}</Link>
            <span className="legal-dot">●</span>
            <Link to="/pages/shipping-policy" className="premium-legal-link">{translateFooterLabel('Shipping', t)}</Link>
            <span className="legal-dot">●</span>
            <Link to="/pages/cancellation-policy" className="premium-legal-link">{translateFooterLabel('Cancellation', t)}</Link>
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
        color: #FFFFFF;
        font-size: 0.92rem;
        line-height: 1.6;
        margin-bottom: 20px;
        max-width: 340px;
        opacity: 0.95;
      }
      .footer-social-row {
        display: flex;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
      }
      .footer-social-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
        padding: 0;
        text-decoration: none;
        transition: transform 0.2s ease, opacity 0.2s ease;
        cursor: pointer;
      }
      .footer-social-btn:hover {
        transform: scale(1.15);
        opacity: 0.85;
      }
      .premium-footer-title {
        color: #FFFFFF;
        font-size: 0.95rem;
        font-weight: 800;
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
        color: #FFFFFF;
        text-decoration: none;
        font-size: 0.9rem;
        transition: all 0.2s ease;
        display: inline-block;
        opacity: 0.9;
      }
      .premium-footer-link:hover {
        color: #FF6A00;
        opacity: 1;
        transform: translateX(3px);
      }
      .footer-contact-column {
        grid-column: 1 / -1;
        margin-top: 16px;
        padding-top: 24px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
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
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 12px;
        padding: 12px 16px;
        color: #FFFFFF;
        text-decoration: none;
        transition: all 0.25s ease;
      }
      .contact-card-pill:hover {
        background: rgba(255, 255, 255, 0.1);
        border-color: rgba(255, 106, 0, 0.5);
        transform: translateY(-2px);
      }
      .contact-pill-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: rgba(255, 106, 0, 0.15);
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
        color: rgba(255, 255, 255, 0.75);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        margin-bottom: 2px;
      }
      .contact-pill-value {
        font-size: 0.88rem;
        color: #FFFFFF;
        font-weight: 600;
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
      }
      .footer-bottom-links {
        display: flex;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
      }
      .legal-dot {
        color: rgba(255, 255, 255, 0.35);
        font-size: 0.45rem;
      }
      .premium-legal-link {
        color: #FFFFFF;
        text-decoration: none;
        font-size: 0.82rem;
        transition: color 0.2s;
        opacity: 0.92;
      }
      .premium-legal-link:hover {
        color: #FF6A00;
        opacity: 1;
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
