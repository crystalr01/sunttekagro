import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Leaf, Package, Truck } from 'lucide-react';

const defaultDesktopHero = '/images/hero_main.jpg';
const defaultMobileHero = '/images/hero_main.jpg';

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
          if (!parsed.imageUrl || parsed.imageUrl !== defaultDesktopHero) {
            parsed.imageUrl = defaultDesktopHero;
            parsed.mobileImageUrl = defaultMobileHero;
            try {
              localStorage.setItem('Sunttekagro_admin_hero', JSON.stringify(parsed));
            } catch { }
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

  return (
    <section
      className="hero-section"
      aria-label="Hero"
      style={{
        backgroundImage: `url(${heroSettings.imageUrl || defaultDesktopHero})`
      }}
    >
      <div className="container hero-grid">
        {/* ═══ LEFT PART: Text Content (Styles and Text preserved untouched) ═══ */}
        <div className="hero-text-container">

          {/* Cursive eyebrow */}
          <span className="hero-eyebrow">
            {heroSettings.smallTitle}
          </span>

          {/* Main heading */}
          <h1 className="hero-main-title">
            {heroSettings.mainTitle}
          </h1>

          {/* Butterfly divider */}
          <div className="hero-butterfly-divider">
            <div className="butterfly-line" />
            <span className="butterfly-icon">🦋</span>
            <div className="butterfly-line" />
          </div>

          {/* Description */}
          <p className="hero-description">
            {heroSettings.description}
          </p>

          {/* Feature Badges */}
          <div className="hero-badge-row">
            {[
              { icon: <Leaf size={18} />, l1: 'Organic', l2: 'Fertilizers' },
              { icon: <Package size={18} />, l1: 'Secure', l2: 'Packaging' },
              { icon: <Truck size={18} />, l1: 'Fast', l2: 'Delivery' },
            ].map(({ icon, l1, l2 }, index) => (
              <div
                key={l1}
                className="hero-badge"
                style={{ animationDelay: `${0.2 + (index * 0.15)}s` }}
              >
                <div className="badge-icon-wrap">
                  {icon}
                </div>
                <div>
                  <div className="badge-l1">{l1}</div>
                  <div className="badge-l2">{l2}</div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <Link
            to="/collections/fertilizers"
            id="hero-shop-now-btn"
          >
            <span>{heroSettings.buttonText}</span>
            <div className="btn-icon-bubble">
              <ChevronRight size={15} strokeWidth={3} />
            </div>
          </Link>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Playfair+Display:wght@800;900&display=swap');

        .hero-section {
          position: relative;
          overflow: hidden;
          width: 100%;
          height: clamp(430px, calc(100vh - 142px), 620px);
          min-height: 430px;
          display: flex;
          flex-direction: column;
          justifyContent: center;
          padding: 0;
          background-color: #FEFBE7;
          background-repeat: no-repeat;
          background-position: right bottom;
          background-size: cover;
        }

        .hero-grid {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          position: relative;
          z-index: 2;
          width: 100% !important;
          max-width: 100% !important;
          padding: 0 clamp(20px, 6vw, 90px) !important;
          flex: 1;
        }

        /* ═══ LEFT CONTENT ═══ */
        .hero-text-container {
          max-width: 480px;
          margin-left: clamp(16px, 4.5vw, 70px);
          position: relative;
          z-index: 3;
        }

        .hero-eyebrow {
          font-family: "Dancing Script", "Alex Brush", cursive, serif;
          font-size: clamp(1.9rem, 2.6vw, 2.5rem);
          font-weight: 700;
          color: #0D533C;
          display: block;
          line-height: 1.15;
          margin-bottom: 4px;
          text-shadow: 0 1px 3px rgba(255,255,255,0.9);
        }

        .hero-main-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: clamp(1.95rem, 2.7vw, 2.75rem);
          font-weight: 800;
          color: #073324;
          letter-spacing: -0.015em;
          line-height: 1.15;
          margin: 0 0 8px 0;
          text-transform: uppercase;
          white-space: pre-line;
          text-shadow: 0 1px 4px rgba(255,255,255,0.9);
        }

        .hero-butterfly-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 10px 0 14px;
        }

        .butterfly-line {
          height: 1.5px;
          width: 36px;
          background: linear-gradient(90deg, #E8612C, transparent);
        }

        .hero-butterfly-divider .butterfly-line:last-child {
          background: linear-gradient(270deg, #E8612C, transparent);
        }

        .butterfly-icon {
          font-size: 1.1rem;
          animation: flutter 3s ease-in-out infinite;
          display: inline-block;
        }

        @keyframes flutter {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          25% { transform: translateY(-3px) rotate(-6deg); }
          75% { transform: translateY(-1px) rotate(5deg); }
        }

        .hero-description {
          font-family: var(--font-primary, system-ui, sans-serif);
          font-size: clamp(0.85rem, 1.05vw, 0.95rem);
          line-height: 1.55;
          color: #2D4A3E;
          margin: 0 0 20px 0;
          font-weight: 500;
          white-space: pre-line;
          text-shadow: 0 1px 2px rgba(255,255,255,0.8);
        }

        /* ═══ FEATURE BADGES ═══ */
        .hero-badge-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .hero-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(230, 160, 80, 0.35);
          border-radius: 12px;
          padding: 7px 12px;
          box-shadow: 0 4px 12px rgba(11, 60, 45, 0.07);
          animation: badgeFadeIn 0.6s ease forwards;
          opacity: 0;
          transition: transform 0.22s ease, box-shadow 0.22s ease;
        }

        .hero-badge:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(11, 60, 45, 0.12);
        }

        .badge-icon-wrap {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #E8612C;
          color: #FFF;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .badge-l1 {
          font-family: var(--font-primary, system-ui, sans-serif);
          font-size: 0.74rem;
          font-weight: 800;
          color: #0B3C2D;
          line-height: 1.15;
        }

        .badge-l2 {
          font-family: var(--font-primary, system-ui, sans-serif);
          font-size: 0.70rem;
          color: #555;
          line-height: 1.15;
        }

        /* ═══ CTA BUTTON ═══ */
        #hero-shop-now-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: linear-gradient(135deg, #E8612C 0%, #D44B15 100%);
          color: #FFFFFF !important;
          font-family: var(--font-primary, system-ui, sans-serif);
          font-weight: 800;
          font-size: 0.88rem;
          letter-spacing: 0.06em;
          padding: 11px 24px 11px 26px;
          border-radius: 100px;
          text-decoration: none !important;
          box-shadow: 0 8px 22px rgba(232, 97, 44, 0.38), 0 2px 4px rgba(0,0,0,0.1);
          transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
          position: relative;
          overflow: hidden;
          width: fit-content;
        }

        #hero-shop-now-btn:hover {
          transform: translateY(-2px) scale(1.02);
          box-shadow: 0 12px 28px rgba(232, 97, 44, 0.5);
        }

        .btn-icon-bubble {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.28);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s ease;
        }

        #hero-shop-now-btn:hover .btn-icon-bubble {
          transform: translateX(3px);
          background: rgba(255, 255, 255, 0.38);
        }

        #hero-shop-now-btn::before {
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

        /* ═══ RESPONSIVE ═══ */
        @media (max-width: 960px) {
          .hero-section {
            height: auto;
            min-height: 480px;
            padding: clamp(16px, 3.5vw, 28px) 0;
            background-position: right bottom;
          }
          .hero-grid {
            padding: 0 24px !important;
          }
          .hero-text-container {
            max-width: 420px;
            margin-left: 0;
          }
        }

        @media (max-width: 680px) {
          .hero-section {
            aspect-ratio: auto;
            height: auto;
            min-height: 520px;
            background-position: 78% bottom;
            background-size: cover;
            padding: 24px 12px;
          }
          .hero-grid {
            padding: 0 8px !important;
            justify-content: center;
          }
          .hero-text-container {
            max-width: 100%;
            margin-left: 0;
            background: rgba(255, 255, 255, 0.88);
            backdrop-filter: blur(12px);
            padding: 24px 20px;
            border-radius: 20px;
            border: 1px solid rgba(255, 255, 255, 0.7);
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            text-align: center;
          }
          .hero-eyebrow {
            font-size: 1.8rem;
            margin: 0 auto;
          }
          .hero-main-title {
            font-size: 1.7rem;
            line-height: 1.15;
          }
          .hero-butterfly-divider {
            margin: 10px auto 14px;
            justify-content: center;
          }
          .hero-description {
            font-size: 0.85rem;
            line-height: 1.5;
            margin: 0 auto 18px;
            max-width: 480px;
          }
          .hero-badge-row {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 6px;
            margin-bottom: 20px;
          }
          .hero-badge {
            padding: 6px 10px;
            border-radius: 10px;
          }
          .badge-icon-wrap {
            width: 28px;
            height: 28px;
          }
          .badge-l1, .badge-l2 {
            font-size: 0.72rem;
          }
          #hero-shop-now-btn {
            margin: 0 auto;
            padding: 10px 24px;
            font-size: 0.82rem;
          }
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
