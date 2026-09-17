import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Tag } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

const CorporateGifting = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  const categories = [
    { name: t('corporateGifting.catNpk', 'NPK Fertilizers'), href: '/collections/fertilizers' },
    { name: t('corporateGifting.catOrganic', 'Organic Fertilizers'), href: '/collections/fertilizers' },
    { name: t('corporateGifting.catWaterSoluble', 'Water-Soluble'), href: '/collections/fertilizers' },
    { name: t('corporateGifting.catSoilConditioners', 'Soil Conditioners'), href: '/collections/fertilizers' },
    { name: t('corporateGifting.catMicronutrients', 'Micronutrients'), href: '/collections/fertilizers' },
    { name: t('corporateGifting.catBioFertilizers', 'Bio Fertilizers'), href: '/collections/fertilizers' },
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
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
      className="corp-gifting-section"
      aria-label="Fertilizer collection showcase"
    >
      <div className="corp-gifting-wrap">
        
        {/* Mobile-only Header (shown above photo on mobile/tablet) */}
        <div className="corp-mobile-header">
          <span className="corp-eyebrow">
            <Sparkles size={14} /> {t('corporateGifting.eyebrow', 'Fertilizer Collection')}
          </span>
          <h2 className="corp-title">
            {t('corporateGifting.title', 'Complete nutrition for healthier crops & higher yields.')}
          </h2>
        </div>

        {/* Left Column: Grand Master Showcase Image */}
        <div className={`corp-img-col ${isVisible ? 'is-visible' : ''}`}>
          <div className="corp-img-glow" aria-hidden="true" />
          <div className="corp-img-card">
            <img
              src="/images/fetilizers1.png"
              alt="Sunttek Agro Fertilizer Lineup - Boroshine, Magico 6, Greeno Fast, Max Root Zyme, Max Root"
              className="corp-img"
              loading="lazy"
            />
          </div>
        </div>

        {/* Right Column: Information, Categories & CTAs */}
        <div className={`corp-text-col ${isVisible ? 'is-visible' : ''}`}>
          
          {/* Desktop Header */}
          <div className="corp-desktop-header">
            <span className="corp-eyebrow">
              <Sparkles size={15} /> {t('corporateGifting.eyebrow', 'Fertilizer Collection')}
            </span>
            <h2 className="corp-title">
              {t('corporateGifting.title', 'Complete nutrition for healthier crops & higher yields.')}
            </h2>
          </div>

          <p className="corp-description">
            {t('corporateGifting.desc', 'Scientifically formulated plant food for vegetables, fruits, flowers, and broadacre crops. From active root stimulants and organic bio-fertilizers to balanced NPK and essential micronutrients — give your plants the nutrition they need to thrive.')}
          </p>

          {/* Interactive Category Chips */}
          <div className="corp-categories-wrap">
            {categories.map((c) => (
              <Link 
                key={c.name} 
                to={c.href}
                className="corp-category-pill"
              >
                {c.name}
              </Link>
            ))}
            <Link 
              to="/collections/fertilizers" 
              className="corp-category-more"
            >
              {t('corporateGifting.viewAll', '+ View All')}
            </Link>
          </div>

          {/* Action Buttons */}
          <div className="corp-actions-wrap">
            <Link
              to="/collections/fertilizers"
              className="corp-primary-btn"
            >
              {t('corporateGifting.shopFertilizers', 'Shop Fertilizers')} <ArrowRight size={17} strokeWidth={2.5} />
            </Link>

            <Link
              to="/pages/offers"
              className="corp-secondary-btn"
            >
              <Tag size={16} /> {t('corporateGifting.specialOffers', 'Special Offers')}
            </Link>
          </div>

        </div>

      </div>

      <style>{`
        .corp-gifting-section {
          background: linear-gradient(145deg, #051810 0%, #0C281D 50%, #061A12 100%);
          width: 100vw;
          position: relative;
          left: 50%;
          right: 50%;
          margin-left: -50vw;
          margin-right: -50vw;
          overflow: hidden;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .corp-gifting-wrap {
          width: 100%;
          max-width: 1540px;
          margin: 0 auto;
          padding: clamp(36px, 4.5vw, 64px) clamp(24px, 4vw, 56px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: clamp(32px, 4vw, 64px);
          box-sizing: border-box;
        }

        /* Responsive Header Toggles */
        .corp-mobile-header {
          display: none;
        }
        .corp-desktop-header {
          display: block;
        }

        /* --- Image Column (Left) --- */
        .corp-img-col {
          flex: 1.25;
          max-width: 820px;
          width: 100%;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .corp-img-col.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .corp-img-glow {
          position: absolute;
          inset: -15px;
          background: radial-gradient(circle at 45% 50%, rgba(37, 211, 102, 0.16) 0%, rgba(232, 97, 44, 0.12) 45%, transparent 75%);
          filter: blur(28px);
          pointer-events: none;
          z-index: 0;
        }

        /* Image Card: 3:2 Native Ratio matching 1536x1024 banner */
        .corp-img-card {
          position: relative;
          z-index: 1;
          width: 100%;
          aspect-ratio: 1536 / 1024;
          border-radius: 20px;
          overflow: hidden;
          background: #0B2217;
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow: 0 20px 48px -8px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.06);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .corp-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .corp-img-card:hover .corp-img {
          transform: scale(1.03);
        }

        /* --- Text Column (Right) --- */
        .corp-text-col {
          flex: 1;
          max-width: 620px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          z-index: 2;
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s, transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s;
        }
        .corp-text-col.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .corp-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(232, 97, 44, 0.16);
          border: 1px solid rgba(232, 97, 44, 0.35);
          color: #FF7538;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          font-size: 0.76rem;
          padding: 6px 14px;
          border-radius: 999px;
          margin-bottom: 14px;
          width: fit-content;
        }

        .corp-title {
          font-family: var(--font-display);
          color: #FFFFFF;
          font-size: clamp(1.85rem, 2.5vw, 2.6rem);
          font-weight: 700;
          line-height: 1.18;
          letter-spacing: -0.02em;
          margin: 0 0 16px 0;
        }

        .corp-description {
          color: rgba(255, 255, 255, 0.8);
          font-size: clamp(0.92rem, 1vw, 1.02rem);
          line-height: 1.65;
          margin: 0 0 24px 0;
          max-width: 540px;
        }

        /* --- Category Pills --- */
        .corp-categories-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-bottom: 28px;
        }

        .corp-category-pill {
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          text-decoration: none;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.14);
          padding: 7px 15px;
          border-radius: 100px;
          transition: all 0.25s ease;
          display: inline-block;
        }
        .corp-category-pill:hover {
          background: rgba(255, 255, 255, 0.16);
          color: #FFFFFF;
          border-color: rgba(255, 255, 255, 0.38);
          transform: translateY(-2px);
        }

        .corp-category-more {
          color: #FF7538;
          font-size: 0.76rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          text-decoration: none;
          padding: 7px 12px;
          display: inline-flex;
          align-items: center;
          transition: transform 0.2s ease, color 0.2s ease;
        }
        .corp-category-more:hover {
          color: #FFA070;
          transform: translateX(3px);
        }

        /* --- Action Buttons --- */
        .corp-actions-wrap {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }

        .corp-primary-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: linear-gradient(135deg, #E8612C 0%, #D84E17 100%);
          color: #FFFFFF;
          padding: 13px 30px;
          border-radius: 999px;
          font-size: 0.88rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          text-decoration: none;
          box-shadow: 0 8px 24px rgba(232, 97, 44, 0.38);
          transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .corp-primary-btn:hover {
          background: linear-gradient(135deg, #FF7538 0%, #E8612C 100%);
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(232, 97, 44, 0.55);
          color: #FFFFFF;
        }

        .corp-secondary-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #FFFFFF;
          padding: 13px 24px;
          border-radius: 999px;
          font-size: 0.86rem;
          font-weight: 700;
          letter-spacing: 0.03em;
          text-decoration: none;
          transition: all 0.25s ease;
        }
        .corp-secondary-btn:hover {
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(255, 255, 255, 0.3);
          transform: translateY(-2px);
          color: #FFFFFF;
        }

        /* ==========================================================================
           RESPONSIVE BREAKPOINTS: Tablets & Mobile
           ========================================================================== */
        @media (max-width: 991px) {
          .corp-gifting-wrap {
            flex-direction: column;
            gap: 28px;
            padding: 44px 24px 48px 24px;
          }

          .corp-mobile-header {
            display: block;
            width: 100%;
            max-width: 680px;
            margin-bottom: 4px;
          }
          .corp-desktop-header {
            display: none;
          }

          .corp-title {
            font-size: clamp(1.6rem, 5vw, 2.1rem);
            line-height: 1.2;
            margin-bottom: 8px;
          }

          .corp-img-col {
            max-width: 680px;
            flex: none;
          }

          .corp-img-card {
            border-radius: 18px;
            box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);
          }

          .corp-text-col {
            max-width: 680px;
            flex: none;
            width: 100%;
          }

          .corp-description {
            max-width: 100%;
            font-size: 0.95rem;
            margin-bottom: 20px;
          }

          .corp-categories-wrap {
            margin-bottom: 24px;
            gap: 8px;
          }

          .corp-actions-wrap {
            width: 100%;
          }
          .corp-primary-btn,
          .corp-secondary-btn {
            flex: 1;
            min-width: 180px;
            justify-content: center;
          }
        }

        @media (max-width: 640px) {
          .corp-gifting-wrap {
            padding: 32px 16px 40px 16px;
            gap: 22px;
          }

          .corp-title {
            font-size: clamp(1.4rem, 5.5vw, 1.75rem);
          }

          .corp-eyebrow {
            font-size: 0.72rem;
            padding: 5px 12px;
            margin-bottom: 10px;
          }

          .corp-img-card {
            border-radius: 14px;
          }

          .corp-category-pill {
            font-size: 0.72rem;
            padding: 6px 12px;
          }

          .corp-primary-btn,
          .corp-secondary-btn {
            width: 100%;
            flex: none;
          }
        }
      `}</style>
    </section>
  );
};

export default CorporateGifting;
