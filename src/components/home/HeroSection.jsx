import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, RefreshCw, Leaf, Package, Truck } from 'lucide-react';

const defaultDesktopHero = '/pro_img/WpsKx.jpg';
const defaultMobileHero = '/pro_img/WpsKx.jpg';

// Product list from public/pro_img with clean background-removed transparent images
const HERO_PRODUCTS = [
  // Row 1: 5 Large Sacks & Soil Applications
  {
    id: 1,
    name: 'Silicon Star 40kg',
    tag: 'Diatomite Silicon Soil Health',
    category: 'Soil Health',
    img: '/pro_img/download__12_-removebg-preview.png',
    badge: 'Bestseller',
  },
  {
    id: 2,
    name: 'Boroshine 25kg',
    tag: 'Mix-Micronutrient Fertilizer',
    category: 'Micronutrients',
    img: '/pro_img/download__8_-removebg-preview.png',
    badge: 'Govt Approved',
  },
  {
    id: 3,
    name: 'Calci Richh 25kg',
    tag: 'Soil Application Conditioner',
    category: 'Conditioner',
    img: '/pro_img/download__10_-removebg-preview.png',
    badge: 'Soil Health',
  },
  {
    id: 4,
    name: 'Greeno Meall 40kg',
    tag: '100% Organic Fertilizer Sack',
    category: 'Organic',
    img: '/pro_img/download__7_-removebg-preview.png',
    badge: '100% Organic',
  },
  {
    id: 5,
    name: 'Max Root Zyme',
    tag: 'Granules Bucket Soil Activator',
    category: 'Root Growth',
    img: '/pro_img/download__13_-removebg-preview.png',
    badge: 'Root Booster',
  },

  // Row 2: 4 Buckets, Pouches & Packs
  {
    id: 6,
    name: 'Boroshine 10kg',
    tag: 'High Potency Micronutrient',
    category: 'Micronutrients',
    img: '/pro_img/download__9_-removebg-preview.png',
    badge: 'Fast Acting',
  },
  {
    id: 7,
    name: 'Max Root Humate',
    tag: 'Potassium Humate 98% 1kg',
    category: 'Plant Booster',
    img: '/pro_img/download__2_-removebg-preview.png',
    badge: '98% Purity',
  },
  {
    id: 8,
    name: 'Greeno Meall Garden',
    tag: 'Enriched Organic Plant Food',
    category: 'Garden Care',
    img: '/pro_img/download-Picsart-BackgroundRemover.jpeg',
    badge: 'Eco Friendly',
  },
  {
    id: 9,
    name: 'Max Root Plus',
    tag: 'Bio-Stimulant Tonic Bottle',
    category: 'Growth Tonic',
    img: '/pro_img/download__5_-removebg-preview.png',
    badge: 'Bio Energizer',
  },

  // Row 3: 5 Tonics, Boosters & Vitalizers
  {
    id: 10,
    name: 'Greeno Fast',
    tag: 'Rapid Crop Vitalizer Bottle',
    category: 'Crop Tonic',
    img: '/pro_img/download__6_-removebg-preview.png',
    badge: 'Instant Energy',
  },
  {
    id: 11,
    name: 'Magico 6',
    tag: 'Liquid Chelate Micronutrient',
    category: 'Liquid Nutrient',
    img: '/pro_img/download__11_-removebg-preview.png',
    badge: '6-in-1 Power',
  },
  {
    id: 12,
    name: 'Max Root Energizer',
    tag: 'Nutritional Soil Enricher 1kg',
    category: 'Plant Booster',
    img: '/pro_img/download__3_-removebg-preview.png',
    badge: 'Yield Boost',
  },
  {
    id: 13,
    name: 'Max Root Growth',
    tag: 'Active Yield Enhancer Formula',
    category: 'Growth Tonic',
    img: '/pro_img/download__4_-removebg-preview.png',
    badge: 'High Yield',
  },
  {
    id: 14,
    name: 'Silicon Star Premium',
    tag: 'Pure Diatomite Soil Conditioner',
    category: 'Soil Health',
    img: '/pro_img/download (1)-Picsart-BackgroundRemover.jpeg',
    badge: 'Premium Grade',
  },
];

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

  // Split into 3 alternating interlocking honeycomb rows (5, 4, 5 = 14 items)
  // Perfectly eliminates all vertical gaps and nested notches
  const row1 = HERO_PRODUCTS.slice(0, 5);
  const row2 = HERO_PRODUCTS.slice(5, 9);
  const row3 = HERO_PRODUCTS.slice(9, 14);

  return (
    <section
      className="hero-section"
      aria-label="Hero"
    >
      {/* Background radial atmosphere */}
      <div className="hero-atmosphere-glow" />

      {/* Decorative leaf line art — top left */}
      <svg
        aria-hidden="true"
        className="hero-leaf-svg"
        viewBox="0 0 160 160" fill="none"
      >
        <path d="M10 150 Q40 80 120 20" stroke="#2E7D32" strokeWidth="1.5" fill="none" />
        <path d="M30 160 Q70 90 140 30" stroke="#2E7D32" strokeWidth="1" fill="none" />
        <ellipse cx="120" cy="20" rx="18" ry="10" fill="#2E7D32" transform="rotate(-40 120 20)" />
        <ellipse cx="140" cy="30" rx="14" ry="8" fill="#2E7D32" transform="rotate(-35 140 30)" />
      </svg>

      <div className="container hero-grid">
        {/* ═══ LEFT PART: Text Content ═══ */}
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
                style={{ animationDelay: `${2.6 + (index * 0.15)}s` }}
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

        {/* ═══ RIGHT PART: Pure Hexagonal Product Honeycomb (Non-clickable, gapless) ═══ */}
        <div className="hero-showcase-column">
          <div className="honeycomb-stage" aria-label="Sunttek Agro Products Showcase">
            {/* Row 1 (5 Hexagons) */}
            <div className="honeycomb-row">
              {row1.map((item) => (
                <div
                  key={item.id}
                  className="hex-cell"
                >
                  <div className="hex-outer">
                    <div className="hex-inner">
                      <img
                        src={item.img}
                        alt={item.name}
                        loading="eager"
                        className="hex-product-img"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Row 2 (4 Hexagons - perfectly interlocks into Row 1 notches) */}
            <div className="honeycomb-row">
              {row2.map((item) => (
                <div
                  key={item.id}
                  className="hex-cell"
                >
                  <div className="hex-outer">
                    <div className="hex-inner">
                      <img
                        src={item.img}
                        alt={item.name}
                        loading="eager"
                        className="hex-product-img"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Row 3 (5 Hexagons - perfectly interlocks into Row 2 notches) */}
            <div className="honeycomb-row">
              {row3.map((item) => (
                <div
                  key={item.id}
                  className="hex-cell"
                >
                  <div className="hex-outer">
                    <div className="hex-inner">
                      <img
                        src={item.img}
                        alt={item.name}
                        loading="eager"
                        className="hex-product-img"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Playfair+Display:wght@800;900&display=swap');

        .hero-section {
          position: relative;
          overflow: hidden;
          min-height: calc(100vh - 138px);
          display: flex;
          flex-direction: column;
          justifyContent: center;
          padding: clamp(24px, 4.5vw, 44px) 0;
          background: #FDF3E1 url('/pro_img/WpsKx.jpg') no-repeat right center / cover;
        }

        .hero-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(255, 252, 245, 0.92) 0%, rgba(255, 250, 240, 0.72) 44%, rgba(255, 255, 255, 0.08) 75%, transparent 100%);
          pointer-events: none;
          z-index: 1;
        }

        .hero-atmosphere-glow {
          position: absolute;
          top: 0;
          right: 0;
          width: 65%;
          height: 100%;
          background: radial-gradient(circle at 75% 50%, rgba(232, 97, 44, 0.08) 0%, rgba(46, 125, 50, 0.05) 42%, transparent 72%);
          pointer-events: none;
          z-index: 1;
        }

        .hero-leaf-svg {
          position: absolute;
          top: 0;
          left: 0;
          width: 160px;
          opacity: 0.12;
          z-index: 1;
          pointer-events: none;
        }

        .hero-grid {
          display: grid;
          grid-template-columns: minmax(320px, 440px) 1fr;
          align-items: center;
          gap: clamp(16px, 2.5vw, 36px);
          position: relative;
          z-index: 2;
          width: 100% !important;
          max-width: 100% !important;
          padding: 0 clamp(16px, 3.5vw, 48px) !important;
          flex: 1;
        }

        /* ═══ LEFT CONTENT ═══ */
        .hero-text-container {
          max-width: 420px;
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
          margin: 4px 0 0;
          text-transform: uppercase;
          white-space: pre-wrap;
          text-shadow: 0 2px 10px rgba(255,255,255,0.95);
        }

        .hero-butterfly-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 14px 0 16px;
          max-width: 260px;
        }

        .butterfly-line {
          flex: 1;
          height: 1.5px;
          background: linear-gradient(90deg, transparent, rgba(13,83,60,0.4), transparent);
        }

        .butterfly-icon {
          font-size: 1.2rem;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
        }

        .hero-description {
          font-size: clamp(0.88rem, 1.02vw, 0.98rem);
          color: #1A382C;
          font-weight: 500;
          line-height: 1.65;
          margin-bottom: 24px;
          max-width: 400px;
          white-space: pre-wrap;
        }

        .hero-badge-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 28px;
          max-width: 420px;
        }

        .hero-badge {
          display: flex;
          align-items: center;
          gap: 9px;
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(10px);
          border-radius: 12px;
          padding: 9px 13px;
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          box-shadow: 0 4px 16px rgba(11, 60, 45, 0.08);
          flex-shrink: 0;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          opacity: 0;
          animation: badgeFadeIn 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          cursor: pointer;
        }

        .hero-badge:hover {
          transform: translateY(-4px) scale(1.02);
          background: #FFFFFF;
          box-shadow: 0 10px 24px rgba(11, 60, 45, 0.12);
          border-color: #0B3C2D;
        }

        .badge-icon-wrap {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #E8612C;
          color: #FFF;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(232,97,44,0.35);
          transition: transform 0.3s ease;
        }

        .hero-badge:hover .badge-icon-wrap {
          transform: rotate(10deg) scale(1.1);
        }

        .badge-l1, .badge-l2 {
          font-size: 0.8rem;
          font-weight: 800;
          color: #0B3C2D;
          line-height: 1.2;
        }

        #hero-shop-now-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #E8612C;
          color: #FFFFFF;
          padding: 13px 30px;
          border-radius: 999px;
          font-size: 0.88rem;
          font-weight: 800;
          text-decoration: none;
          letter-spacing: 0.07em;
          box-shadow: 0 10px 26px rgba(232,97,44,0.42);
          transition: transform 0.2s, box-shadow 0.2s;
          position: relative;
          overflow: hidden;
        }

        #hero-shop-now-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 32px rgba(232,97,44,0.52);
        }

        .btn-icon-bubble {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(255,255,255,0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 2;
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

        /* ═══ RIGHT SHOWCASE (PURE HEXAGONAL HONEYCOMB) ═══ */
        .hero-showcase-column {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          padding: 10px 0;
        }

        .honeycomb-stage {
          --hex-w: clamp(142px, 11vw, 178px);
          --hex-h: calc(var(--hex-w) * 1.155);
          --hex-gap: 4px;
          --hex-offset: calc(var(--hex-h) * -0.25 + 2.5px);
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          z-index: 2;
          filter: drop-shadow(0 16px 36px rgba(11, 60, 45, 0.14));
          animation: honeycombFloat 6s ease-in-out infinite alternate;
        }

        @keyframes honeycombFloat {
          0% { transform: translateY(0px); }
          100% { transform: translateY(-7px); }
        }

        .honeycomb-row {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: var(--hex-gap);
          position: relative;
        }

        /* Interlocking hexagons tight row offset with no unwanted gaps */
        .honeycomb-row + .honeycomb-row {
          margin-top: var(--hex-offset);
        }

        /* Hexagonal cell wrapper (Non-clickable, display only) */
        .hex-cell {
          position: relative;
          cursor: default;
          user-select: none;
          z-index: 1;
          display: block;
          transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .hex-cell:hover {
          z-index: 25;
        }

        /* Outer border frame with clip-path */
        .hex-outer {
          position: relative;
          width: var(--hex-w);
          height: var(--hex-h);
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          background: linear-gradient(135deg, #F59E0B 0%, #E8612C 48%, #10B981 100%);
          padding: 2.5px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.28s ease, background 0.28s ease;
          filter: drop-shadow(0 6px 16px rgba(11, 60, 45, 0.18));
        }

        .hex-cell:hover .hex-outer {
          transform: scale(1.08) translateY(-4px);
          background: linear-gradient(135deg, #E8612C 0%, #F59E0B 50%, #059669 100%);
          filter: drop-shadow(0 14px 28px rgba(232, 97, 44, 0.45));
        }

        /* Inner container with pure clean white frosted background for maximum product contrast */
        .hex-inner {
          width: 100%;
          height: 100%;
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          padding: 0;
        }

        /* Large, high-definition product image filling the hexagon completely from left to right */
        .hex-product-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          mix-blend-mode: normal;
          transform: scale(1.36);
          transition: transform 0.28s ease;
          filter: drop-shadow(0 4px 10px rgba(0,0,0,0.18));
        }

        .hex-cell:hover .hex-product-img {
          transform: scale(1.44);
        }

        /* ═══ RESPONSIVE ═══ */
        @media (max-width: 960px) {
          .hero-section {
            padding: clamp(16px, 3.5vw, 28px) 0;
          }
          .hero-grid {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
            padding: 0 16px !important;
          }
          .hero-text-container {
            max-width: 100%;
            text-align: center;
          }
          .hero-eyebrow {
            margin: 0 auto;
          }
          .hero-butterfly-divider {
            margin: 10px auto 14px;
          }
          .hero-description {
            margin: 0 auto 20px;
            max-width: 480px;
          }
          .hero-badge-row {
            justify-content: center;
            margin: 0 auto 22px;
          }
          .hero-showcase-column {
            width: 100%;
            padding: 6px 0 16px;
          }
          .honeycomb-stage {
            --hex-w: clamp(96px, 16vw, 130px);
            --hex-gap: 3.5px;
            --hex-offset: calc(var(--hex-h) * -0.25 + 2px);
          }
        }

        @media (max-width: 600px) {
          .hero-grid {
            padding: 0 8px !important;
            gap: 20px !important;
          }
          .hero-eyebrow {
            font-size: 1.8rem;
          }
          .hero-main-title {
            font-size: 1.7rem;
            line-height: 1.15;
          }
          .hero-description {
            font-size: 0.85rem;
            line-height: 1.5;
            margin-bottom: 16px;
          }
          .hero-badge-row {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 6px;
            margin-bottom: 18px;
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
            padding: 10px 24px;
            font-size: 0.82rem;
          }

          /* Mobile honeycomb sizing - enlarged for clear visibility */
          .honeycomb-stage {
            --hex-w: clamp(66px, 19vw, 84px);
            --hex-gap: 2.5px;
            --hex-offset: calc(var(--hex-h) * -0.25 + 1.5px);
            width: 100%;
            overflow: visible;
            padding: 8px 0 14px;
          }
          .honeycomb-row {
            width: 100%;
            justify-content: center;
          }
          .hex-outer {
            padding: 1.5px;
          }
          .hex-product-img {
            transform: scale(1.38);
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
