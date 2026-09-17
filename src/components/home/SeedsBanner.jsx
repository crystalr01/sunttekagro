import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

const SeedsBanner = () => {
  const { t, language } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Optional: unobserve after revealing once
          // observer.unobserve(entry.target); 
        }
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: 0.2 // Trigger when 20% of the section is visible
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section 
      ref={sectionRef}
      style={{ 
        background: 'linear-gradient(135deg, #12241E 0%, #1A382D 100%)',
        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        display: 'flex',
        alignItems: 'stretch',
        overflow: 'hidden'
      }} 
      aria-label="Shop seeds"
      className="seeds-banner-wrap"
    >
        
      <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start', position: 'relative', zIndex: 2 }}>
        <div 
          className={`seeds-text-container ${isVisible ? 'seeds-slide-right-animate' : ''}`} 
          style={{ 
            maxWidth: 650, 
            width: '100%', 
            padding: '24px clamp(24px, 4vw, 48px)', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center',
            opacity: 0 // Start hidden
          }}
        >
          <span style={{ color: '#FF6A00', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: '0.85rem', display: 'block', marginBottom: 8 }}>
            {t('banners.seedsBannerEyebrow', 'Start Your Journey')}
          </span>
          <h2 className="seeds-title" style={{ fontFamily: 'var(--font-display)', color: '#FFFFFF', lineHeight: 1.1, marginBottom: 8, letterSpacing: '-0.02em' }}>
            {t('banners.seedsBannerTitle', 'Feed your plants the right nutrition.')}
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', lineHeight: 1.4, marginBottom: 12, maxWidth: 460 }}>
            {t('banners.seedsBannerSubtitle', 'Explore our collection of premium fertilizers formulated to provide essential nutrients for vegetables, flowers, fruits, herbs, and other plants. Choose the right nutrition for stronger growth, healthier roots, and better yields.')}
          </p>
          <div className="seeds-btn-desktop">
            <Link 
              to="/collections/fertilizers" 
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                background: '#FF6A00',
                color: '#FFF',
                padding: '12px 28px',
                borderRadius: '100px',
                fontWeight: 700,
                textDecoration: 'none',
                transition: 'all 0.3s ease'
              }}
              className="seeds-btn"
            >
              {t('banners.shopCollection', 'Explore Fertilizers')} <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </div>

      <div 
        style={{ flex: 1.3, padding: '24px clamp(16px, 3vw, 32px)', display: 'flex', alignItems: 'center', minHeight: 280, overflow: 'hidden', opacity: 0 }} 
        className={`seeds-img-container ${isVisible ? 'seeds-slide-right-animate-delayed' : ''}`}
      >
        <div className="seeds-img-wrapper" style={{ width: '100%', height: '100%', maxHeight: '440px', borderRadius: '24px', overflow: 'hidden', position: 'relative' }}>
          <img
            src="/images/fertilizers-banner.png"
            alt="Premium fertilizers collection"
            style={{
              width: '100%',
              height: '380px',
              objectFit: 'cover',
              objectPosition: 'center 45%',
              display: 'block'
            }}
            className="seeds-img"
            loading="lazy"
          />
          <div className="seeds-img-shine" />
        </div>
      </div>

      {/* Mobile CTA */}
      <div className="seeds-btn-mobile" style={{ padding: '0 24px 24px 24px', width: '100%', display: 'none', boxSizing: 'border-box' }}>
        <Link 
          to="/collections/fertilizers" 
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 12,
            background: '#FF6A00',
            color: '#FFF',
            padding: '12px 28px',
            borderRadius: '100px',
            fontWeight: 700,
            textDecoration: 'none',
            transition: 'all 0.3s ease'
          }}
          className="seeds-btn"
        >
          {t('banners.shopCollection', 'Explore Fertilizers')} <ArrowRight size={20} />
        </Link>
      </div>
      <style>{`
        .seeds-banner-wrap {
          flex-direction: row;
        }
        .seeds-title {
          font-size: clamp(1.5rem, 3vw, 2.5rem);
        }
        
        /* --- Scroll Triggered Animations --- */
        @keyframes slideLeftToRight {
          0% { opacity: 0; transform: translateX(-100px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        
        .seeds-slide-right-animate {
          animation: slideLeftToRight 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
        
        .seeds-slide-right-animate-delayed {
          animation: slideLeftToRight 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
          animation-delay: 0.2s;
        }
        
        /* Image Hover Zoom & Shine */
        .seeds-img {
          transition: transform 0.8s cubic-bezier(0.25, 1, 0.5, 1) !important;
        }
        .seeds-img-wrapper:hover .seeds-img {
          transform: scale(1.08);
        }
        
        .seeds-img-shine {
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0) 100%);
          transform: skewX(-20deg);
          transition: none;
        }
        .seeds-img-wrapper:hover .seeds-img-shine {
          animation: shineSweep 1.5s ease-out;
        }
        @keyframes shineSweep {
          0% { left: -100%; }
          100% { left: 200%; }
        }

        .seeds-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(255,106,0,0.4);
          background: #FF7B1A !important;
        }
        .seeds-btn-mobile {
          display: none;
        }
        @media (max-width: 900px) {
          .seeds-banner-wrap {
            flex-direction: column;
          }
          .seeds-title {
            font-size: clamp(1.2rem, 5vw, 1.8rem) !important;
          }
          .seeds-text-container {
            padding: 40px 24px 16px 24px !important;
          }
          .seeds-img-container {
            width: 100%;
            min-height: auto !important;
            padding: 0 24px 24px 24px !important;
            box-sizing: border-box;
          }
          .seeds-img {
            height: 280px !important;
          }
          .seeds-btn-desktop {
            display: none !important;
          }
          .seeds-btn-mobile {
            display: flex !important;
            padding: 0 24px 40px 24px;
          }
        }
      `}</style>
    </section>
  );
};

export default SeedsBanner;
