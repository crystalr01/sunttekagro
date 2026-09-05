import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, RefreshCw, Leaf, Package, Truck } from 'lucide-react';

const defaultDesktopHero = '/images/hero-optimized.webp';
const defaultMobileHero = '/images/responsiveherobg.webp';

const HeroSection = () => {
  const [heroSettings, setHeroSettings] = useState({
    smallTitle: 'Nourishing',
    mainTitle: 'SOIL HEALTH\nFOR HIGHER YIELDS',
    description: 'Explore certified organic fertilizers, micronutrients & root boosters.\nEngineered for healthier soil and maximum harvest.',
    buttonText: 'SHOP NOW',
    imageUrl: defaultDesktopHero
  });

  useEffect(() => {
    const loadSettings = () => {
      try {
        const saved = localStorage.getItem('Sunttekagro_admin_hero');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (!parsed.imageUrl || parsed.imageUrl === '/images/potted_plants_hero.png' || parsed.imageUrl === '/images/hero (1).png') {
            parsed.imageUrl = defaultDesktopHero;
          }
          if (!parsed.mobileImageUrl || parsed.mobileImageUrl === '/images/responsiveherobg.png?v=2') {
            parsed.mobileImageUrl = defaultMobileHero;
          }
          if (!parsed.mainTitle || parsed.mainTitle === 'NATURE\nTO YOUR HOME') {
            parsed.smallTitle = 'Nourishing';
            parsed.mainTitle = 'SOIL HEALTH\nFOR HIGHER YIELDS';
            parsed.description = 'Explore certified organic fertilizers, micronutrients & root boosters.\nEngineered for healthier soil and maximum harvest.';
          }
          setHeroSettings(parsed);
        }
      } catch { }
    };
    
    loadSettings();
    window.addEventListener('settings_updated', loadSettings);
    return () => window.removeEventListener('settings_updated', loadSettings);
  }, []);

  const desktopBg = (heroSettings.imageUrl && heroSettings.imageUrl !== '/images/hero (1).png') ? heroSettings.imageUrl : defaultDesktopHero;
  const mobileBg = (heroSettings.mobileImageUrl && heroSettings.mobileImageUrl !== '/images/responsiveherobg.png?v=2') ? heroSettings.mobileImageUrl : defaultMobileHero;

  return (
    <section
      className="hero-section"
      aria-label="Hero"
      style={{
        '--hero-bg-desktop': `url('${desktopBg}')`,
        '--hero-bg-mobile': `url('${mobileBg}')`,
        backgroundImage: `linear-gradient(90deg, rgba(255, 248, 240, 0.97) 0%, rgba(255, 248, 240, 0.92) 28%, rgba(255, 248, 240, 0.65) 44%, rgba(255, 248, 240, 0.15) 56%, transparent 68%), var(--hero-bg-desktop)`,
        position: 'relative',
        overflow: 'hidden',
        minHeight: 'calc(100vh - 138px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 'clamp(28px, 6.5vw, 48px) 0',
      }}
    >
      {/* Decorative leaf line art — top left */}
      <svg
        aria-hidden="true"
        style={{ position: 'absolute', top: 0, left: 0, width: 160, opacity: 0.12, zIndex: 1, pointerEvents: 'none' }}
        viewBox="0 0 160 160" fill="none"
      >
        <path d="M10 150 Q40 80 120 20" stroke="#2E7D32" strokeWidth="1.5" fill="none" />
        <path d="M30 160 Q70 90 140 30" stroke="#2E7D32" strokeWidth="1" fill="none" />
        <ellipse cx="120" cy="20" rx="18" ry="10" fill="#2E7D32" transform="rotate(-40 120 20)" />
        <ellipse cx="140" cy="30" rx="14" ry="8" fill="#2E7D32" transform="rotate(-35 140 30)" />
      </svg>

      <div
        className="container hero-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 460px) 1fr',
          alignItems: 'center',
          gap: 'clamp(16px, 3vw, 40px)',
          position: 'relative',
          zIndex: 2,
          flex: 1,
        }}
      >
        {/* ═══ LEFT: Text content ═══ */}
        <div className="hero-text-container" style={{ maxWidth: 460, paddingBottom: 'clamp(20px, 3vw, 36px)', position: 'relative', zIndex: 3 }}>

          {/* Cursive eyebrow */}
          <span
            style={{
              fontFamily: '"Dancing Script", "Alex Brush", cursive, serif',
              fontSize: 'clamp(1.9rem, 2.6vw, 2.5rem)',
              fontWeight: 700,
              color: '#0D533C',
              display: 'block',
              lineHeight: 1.15,
              marginBottom: 4,
              textShadow: '0 1px 3px rgba(255,255,255,0.9)'
            }}
          >
            {heroSettings.smallTitle}
          </span>

          {/* Main heading */}
          <h1
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 'clamp(1.95rem, 2.7vw, 2.75rem)',
              fontWeight: 700,
              color: '#073324',
              letterSpacing: '-0.015em',
              lineHeight: 1.15,
              margin: '4px 0 0',
              textTransform: 'uppercase',
              whiteSpace: 'pre-wrap',
              textShadow: '0 2px 10px rgba(255,255,255,0.95), 0 0 24px rgba(255,255,255,0.85)'
            }}
          >
            {heroSettings.mainTitle}
          </h1>

          {/* Butterfly divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0 16px', maxWidth: 260 }}>
            <div style={{ flex: 1, height: 1.5, background: 'linear-gradient(90deg, transparent, rgba(13,83,60,0.4), transparent)' }} />
            <span style={{ fontSize: '1.2rem', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}>🦋</span>
            <div style={{ flex: 1, height: 1.5, background: 'linear-gradient(90deg, transparent, rgba(13,83,60,0.4), transparent)' }} />
          </div>

          {/* Description */}
          <p
            className="hero-description"
            style={{
              fontSize: 'clamp(0.88rem, 1.05vw, 0.98rem)',
              color: '#1A382C',
              fontWeight: 500,
              lineHeight: 1.65,
              marginBottom: 24,
              maxWidth: 440,
              whiteSpace: 'pre-wrap',
              textShadow: '0 1px 4px rgba(255,255,255,0.9)'
            }}
          >
            {heroSettings.description}
          </p>

          {/* Feature Badges */}
          <div
            className="hero-badge-row"
            style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28, maxWidth: 460 }}
          >
            {[
              { icon: <Leaf size={18} />, l1: 'Organic', l2: 'Fertilizers' },
              { icon: <Package size={18} />, l1: 'Secure', l2: 'Packaging' },
              { icon: <Truck size={18} />, l1: 'Fast', l2: 'Delivery' },
            ].map(({ icon, l1, l2 }, index) => (
              <div
                key={l1}
                className="hero-badge"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  background: 'rgba(255, 255, 255, 0.90)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: 12,
                  padding: '9px 13px',
                  border: '1.5px solid rgba(255, 255, 255, 0.95)',
                  boxShadow: '0 4px 16px rgba(11, 60, 45, 0.08), 0 1px 3px rgba(0,0,0,0.05)',
                  flexShrink: 0,
                  animationDelay: `${2.6 + (index * 0.15)}s`
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: '#E8612C',
                    color: '#FFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(232,97,44,0.35)'
                  }}
                >
                  {icon}
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0B3C2D', lineHeight: 1.2 }}>{l1}</div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0B3C2D', lineHeight: 1.2 }}>{l2}</div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <Link
            to="/collections/fertilizers"
            id="hero-shop-now-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              background: '#E8612C',
              color: '#FFFFFF',
              padding: '13px 30px',
              borderRadius: '999px',
              fontSize: '0.88rem',
              fontWeight: 800,
              textDecoration: 'none',
              letterSpacing: '0.07em',
              boxShadow: '0 10px 26px rgba(232,97,44,0.42)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 14px 32px rgba(232,97,44,0.52)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(232,97,44,0.38)';
            }}
          >
            <span style={{ position: 'relative', zIndex: 2 }}>{heroSettings.buttonText}</span>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 2
              }}
            >
              <ChevronRight size={15} strokeWidth={3} />
            </div>
          </Link>
        </div>

        {/* ═══ RIGHT: Empty filler for background image ═══ */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'flex-end',
            minHeight: 'clamp(300px, 42vw, 520px)',
          }}
        >

        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Playfair+Display:wght@900&display=swap');

        .hero-section {
          background-repeat: no-repeat;
          background-position: right center !important;
          background-size: cover;
        }

        .hero-badge {
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          opacity: 0;
          animation: badgeFadeIn 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          cursor: pointer;
        }
        .hero-badge:hover {
          transform: translateY(-4px) scale(1.02) !important;
          background: #FFFFFF !important;
          box-shadow: 0 10px 24px rgba(11, 60, 45, 0.12);
          border-color: #0B3C2D !important;
        }
        .hero-badge:hover > div:first-child {
          transform: rotate(10deg) scale(1.1);
        }
        .hero-badge > div:first-child {
          transition: transform 0.3s ease;
        }

        @keyframes badgeFadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 860px) {
          .hero-section {
            background-image: linear-gradient(180deg, rgba(255, 248, 240, 0.98) 0%, rgba(255, 248, 240, 0.93) 44%, rgba(255, 248, 240, 0.5) 54%, rgba(255, 248, 240, 0.05) 64%, transparent 72%), var(--hero-bg-mobile) !important;
            background-position: center bottom !important;
            background-size: cover !important;
          }
          .hero-grid {
            grid-template-columns: 1fr !important;
          }
          .hero-badge-row {
            flex-wrap: wrap !important;
            gap: 8px !important;
            margin-bottom: 22px !important;
          }
          .hero-badge {
            background: rgba(255, 255, 255, 0.95) !important;
            padding: 8px 12px !important;
          }
          .hero-text-container {
            max-width: 100% !important;
            padding-bottom: 24px !important;
          }
          .hero-description {
            color: #17382B !important;
            font-weight: 600;
          }
        }
        @media (max-width: 600px) {
          .hero-badge-row {
            display: grid !important;
            grid-template-columns: 1fr 1fr;
            gap: 10px !important;
          }
          .hero-badge {
            padding: 8px 10px !important;
          }
          .hero-badge:last-child {
            grid-column: span 2;
          }
        }

        #hero-shop-now-btn:hover {
          transform: translateY(-2px);
        }

        #hero-shop-now-btn::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 100%);
          transform: skewX(-25deg);
          animation: btnShimmer 3s infinite;
          z-index: 1;
        }

        @keyframes btnShimmer {
          0% { left: -100%; }
          15% { left: 200%; }
          100% { left: 200%; }
        }
      `}</style>
    </section>
  );
};

export default HeroSection;
