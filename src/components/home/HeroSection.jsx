import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Leaf, Package, Truck } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

const defaultDesktopHero = '/images/hero_main.jpg';
const defaultMobileHero = '/pro_img/Untitled%20design%20(2).png';

const safeBgUrl = (url, fallback) => {
  const target = url || fallback;
  if (!target) return '';
  return target.replace(/ /g, '%20');
};

const HeroSection = () => {
  const { t, language } = useTranslation();
  const [heroSettings, setHeroSettings] = useState({
    smallTitle: 'Nourishing',
    mainTitle: 'SOIL HEALTH\nFOR HIGHER YIELDS',
    description: 'Explore certified organic fertilizers, micronutrients & root boosters.\nEngineered for healthier soil and maximum harvest.',
    buttonText: 'SHOP NOW',
    imageUrl: defaultDesktopHero,
    mobileImageUrl: defaultMobileHero
  });

  useEffect(() => {
    const loadSettings = () => {
      try {
        const saved = localStorage.getItem('Sunttekagro_admin_hero');
        if (saved) {
          const parsed = JSON.parse(saved);
          let changed = false;
          if (!parsed.imageUrl || parsed.imageUrl !== defaultDesktopHero) {
            parsed.imageUrl = defaultDesktopHero;
            changed = true;
          }
          if (!parsed.mobileImageUrl || parsed.mobileImageUrl.includes('hero_main.jpg')) {
            parsed.mobileImageUrl = defaultMobileHero;
            changed = true;
          }
          if (!parsed.mainTitle || parsed.mainTitle === 'NATURE\nTO YOUR HOME') {
            parsed.smallTitle = 'Nourishing';
            parsed.mainTitle = 'SOIL HEALTH\nFOR HIGHER YIELDS';
            parsed.description = 'Explore certified organic fertilizers, micronutrients & root boosters.\nEngineered for healthier soil and maximum harvest.';
            changed = true;
          }
          if (changed) {
            try {
              localStorage.setItem('Sunttekagro_admin_hero', JSON.stringify(parsed));
            } catch { }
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
        '--hero-bg-desktop': `url("${safeBgUrl(heroSettings.imageUrl, defaultDesktopHero)}")`,
        '--hero-bg-mobile': `url("${safeBgUrl(heroSettings.mobileImageUrl, defaultMobileHero)}")`
      }}
    >
      <div className="container hero-grid">
        {/* ═══ LEFT PART: Text Content (Styles and Text preserved untouched) ═══ */}
        <div className="hero-text-container">

          {/* Cursive eyebrow */}
          <span className={`hero-eyebrow ${language !== 'en' ? 'hero-eyebrow-indic' : ''}`}>
            {language !== 'en' ? t('hero.tagline', heroSettings.smallTitle) : heroSettings.smallTitle}
          </span>

          {/* Main heading */}
          <h1 className={`hero-main-title ${language !== 'en' ? 'hero-main-title-indic' : ''}`} style={{ whiteSpace: 'pre-line' }}>
            {language !== 'en' ? t('hero.title', heroSettings.mainTitle) : heroSettings.mainTitle}
          </h1>

          {/* Butterfly divider */}
          <div className="hero-butterfly-divider">
            <div className="butterfly-line" />
            <span className="butterfly-icon">🦋</span>
            <div className="butterfly-line" />
          </div>

          {/* Description */}
          <p className="hero-description" style={{ whiteSpace: 'pre-line' }}>
            {language !== 'en' ? t('hero.subtitle', heroSettings.description) : heroSettings.description}
          </p>

          {/* Feature Badges */}
          <div className="hero-badge-row">
            {[
              { icon: <Leaf size={18} />, l1: t('hero.badge1_l1', '100% Organic & Safe'), l2: t('hero.badge1_l2', 'Fertilizers & Care') },
              { icon: <Package size={18} />, l1: t('hero.badge2_l1', '100% Genuine Quality'), l2: t('hero.badge2_l2', 'Lab Tested') },
              { icon: <Truck size={18} />, l1: t('hero.badge3_l1', 'Free Delivery'), l2: t('hero.badge3_l2', 'On Orders ₹250+') },
            ].map(({ icon, l1, l2 }, index) => (
              <div
                key={index}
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
            <span>{language !== 'en' ? t('hero.shopNow', heroSettings.buttonText) : heroSettings.buttonText}</span>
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
          background-image: var(--hero-bg-desktop);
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
          padding: 0 clamp(20px, 3.5vw, 48px) !important;
          flex: 1;
        }

        /* ═══ LEFT CONTENT ═══ */
        .hero-text-container {
          max-width: 530px;
          margin-left: 0;
          position: relative;
          z-index: 3;
        }

        .hero-eyebrow {
          font-family: "Dancing Script", "Alex Brush", cursive, serif;
          font-size: clamp(2.1rem, 2.9vw, 2.85rem);
          font-weight: 700;
          color: #0D533C;
          display: block;
          line-height: 1.15;
          margin-bottom: 4px;
          text-shadow: none !important;
          background: transparent !important;
          padding: 0 !important;
          border-radius: 0 !important;
          border: none !important;
          box-shadow: none !important;
        }

        .hero-eyebrow.hero-eyebrow-indic {
          font-family: var(--font-primary, system-ui, -apple-system, sans-serif) !important;
          font-size: clamp(1.2rem, 1.8vw, 1.55rem) !important;
          font-weight: 800 !important;
          letter-spacing: 0.08em !important;
          text-transform: uppercase !important;
          line-height: 1.35 !important;
          margin-bottom: 8px !important;
          color: #0D533C !important;
        }

        .hero-main-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: clamp(2.15rem, 3.1vw, 3.1rem);
          font-weight: 800;
          color: #073324;
          letter-spacing: -0.015em;
          line-height: 1.14;
          margin: 0 0 8px 0;
          text-transform: uppercase;
          white-space: pre-line;
          text-shadow: none !important;
        }

        .hero-main-title.hero-main-title-indic {
          font-family: var(--font-primary, system-ui, -apple-system, sans-serif) !important;
          font-size: clamp(1.85rem, 2.8vw, 2.65rem) !important;
          line-height: 1.28 !important;
          letter-spacing: 0 !important;
          margin: 0 0 10px 0 !important;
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
          font-size: 1.15rem;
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
          font-size: clamp(0.92rem, 1.15vw, 1.05rem);
          line-height: 1.55;
          color: #1A3E30;
          margin: 0 0 20px 0;
          font-weight: 600;
          white-space: pre-line;
          text-shadow: none !important;
        }

        /* ═══ FEATURE BADGES ═══ */
        .hero-badge-row {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 22px;
          flex-wrap: wrap;
        }

        .hero-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.92);
          border: 1px solid rgba(230, 160, 80, 0.35);
          border-radius: 12px;
          padding: 8px 14px;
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
          width: 34px;
          height: 34px;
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
          font-size: 0.78rem;
          font-weight: 800;
          color: #0B3C2D;
          line-height: 1.15;
        }

        .badge-l2 {
          font-family: var(--font-primary, system-ui, sans-serif);
          font-size: 0.72rem;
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
          font-size: 0.92rem;
          letter-spacing: 0.06em;
          padding: 12px 28px;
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
        @media (min-width: 1600px) {
          .hero-section {
            height: auto !important;
            aspect-ratio: 2272 / 940 !important;
            min-height: unset !important;
            max-height: unset !important;
            background-size: 100% 100% !important;
            background-position: center !important;
          }
        }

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

        @media (max-width: 768px) {
          .hero-section {
            background-image: var(--hero-bg-mobile);
            background-repeat: no-repeat;
            background-position: center top;
            background-size: 100% 100% !important;
            width: 100% !important;
            aspect-ratio: 1024 / 1536 !important;
            height: auto !important;
            min-height: unset !important;
            max-height: unset !important;
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            padding: clamp(14px, 3.8vw, 24px) 14px 0 14px !important;
            box-sizing: border-box;
          }

          .hero-grid {
            padding: 0 !important;
            justify-content: center;
            align-items: flex-start;
            flex: 0 0 auto;
            width: 100% !important;
            max-width: 100% !important;
          }

          .hero-text-container {
            max-width: 100%;
            width: 100%;
            margin: 0 auto;
            background: transparent !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
            padding: 0 !important;
            border-radius: 0 !important;
            border: none !important;
            box-shadow: none !important;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
            text-rendering: optimizeLegibility;
          }

          .hero-eyebrow {
            font-family: "Dancing Script", "Alex Brush", cursive, serif;
            font-size: clamp(1.6rem, 5.8vw, 2.15rem);
            line-height: 1.1;
            margin: 0 auto 3px;
            color: #06452E !important;
            font-weight: 700;
            background: transparent !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            text-shadow: none !important;
          }

          .hero-main-title {
            font-family: "Playfair Display", Georgia, serif;
            font-size: clamp(1.3rem, 4.6vw, 1.68rem);
            line-height: 1.15;
            margin: 0 auto 4px;
            color: #021B11 !important;
            letter-spacing: -0.015em;
            font-weight: 900;
            text-shadow: none !important;
          }

          .hero-butterfly-divider {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            margin: 4px auto 7px;
          }

          .hero-butterfly-divider .butterfly-line {
            width: 28px;
            height: 1.5px;
            background: linear-gradient(90deg, #E8612C, transparent);
          }

          .hero-butterfly-divider .butterfly-line:last-child {
            background: linear-gradient(270deg, #E8612C, transparent);
          }

          .butterfly-icon {
            font-size: 0.95rem;
          }

          .hero-description {
            font-family: var(--font-primary, system-ui, sans-serif);
            font-size: clamp(0.76rem, 2.6vw, 0.88rem);
            line-height: 1.42;
            color: #08291C !important;
            font-weight: 600;
            margin: 0 auto 11px;
            max-width: 330px;
            text-shadow: none !important;
          }

          .hero-badge-row {
            display: flex;
            flex-wrap: nowrap;
            justify-content: center;
            align-items: center;
            gap: 6px;
            margin: 0 auto 12px;
          }

          .hero-badge {
            padding: 4px 8px;
            border-radius: 11px;
            background: #FFFFFF;
            border: 1px solid rgba(230, 160, 80, 0.4);
            box-shadow: 0 2px 8px rgba(11, 60, 45, 0.09);
            gap: 6px;
            display: flex;
            align-items: center;
            text-align: left;
          }

          .badge-icon-wrap {
            width: 22px;
            height: 22px;
            border-radius: 6px;
            background: #E8612C;
            color: #FFF;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }

          .badge-icon-wrap svg {
            width: 12px;
            height: 12px;
          }

          .badge-l1 {
            font-family: var(--font-primary, system-ui, sans-serif);
            font-size: 0.68rem;
            font-weight: 800;
            color: #073525;
            line-height: 1.12;
            white-space: nowrap;
          }

          .badge-l2 {
            display: block;
            font-family: var(--font-primary, system-ui, sans-serif);
            font-size: 0.60rem;
            color: #555;
            line-height: 1.12;
            white-space: nowrap;
          }

          #hero-shop-now-btn {
            margin: 0 auto;
            padding: 8px 22px 8px 24px;
            font-size: 0.82rem;
            font-weight: 800;
            letter-spacing: 0.06em;
            border-radius: 100px;
            box-shadow: 0 6px 20px rgba(232, 97, 44, 0.42);
            display: inline-flex;
            align-items: center;
            gap: 8px;
          }

          .btn-icon-bubble {
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.28);
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .btn-icon-bubble svg {
            width: 12px;
            height: 12px;
          }
        }

        @media (max-width: 380px) {
          .hero-section {
            padding: 10px 10px 0 10px !important;
          }

          .hero-eyebrow {
            font-size: 1.4rem;
            margin-bottom: 2px;
          }

          .hero-main-title {
            font-size: 1.15rem;
            margin-bottom: 3px;
          }

          .hero-butterfly-divider {
            margin: 3px auto 5px;
          }

          .hero-butterfly-divider .butterfly-line {
            width: 20px;
          }

          .hero-description {
            font-size: 0.68rem;
            line-height: 1.28;
            max-width: 270px;
            margin-bottom: 8px;
          }

          .hero-badge-row {
            gap: 4px;
            margin-bottom: 10px;
          }

          .hero-badge {
            padding: 3px 6px;
            gap: 4px;
          }

          .badge-icon-wrap {
            width: 18px;
            height: 18px;
          }

          .badge-icon-wrap svg {
            width: 10px;
            height: 10px;
          }

          .badge-l1 {
            font-size: 0.60rem;
          }

          .badge-l2 {
            font-size: 0.54rem;
          }

          #hero-shop-now-btn {
            padding: 6px 18px 6px 20px;
            font-size: 0.76rem;
          }

          .btn-icon-bubble {
            width: 18px;
            height: 18px;
          }

          .btn-icon-bubble svg {
            width: 11px;
            height: 11px;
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
