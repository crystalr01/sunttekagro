import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

const OurStory = () => {
  const { t } = useTranslation();
  return (
  <section style={{
    width: '100vw',
    position: 'relative',
    left: '50%',
    right: '50%',
    marginLeft: '-50vw',
    marginRight: '-50vw',
    padding: 'clamp(8px, 1.5vw, 16px) 0 0 0',
    background: '#FAFAFA',
    overflow: 'hidden'
  }}>
    <div style={{ width: '100%', padding: '0 clamp(24px, 4vw, 64px)', display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 'clamp(32px, 5vw, 64px)', alignItems: 'center' }} className="story-editorial-grid">

      {/* Left Column: All Info */}
      <div className="story-left-column" style={{ display: 'flex', flexDirection: 'column', gap: 20, zIndex: 2, padding: '32px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 2, background: '#10523C' }} />
          <span style={{ color: '#10523C', fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            {t('ourStory.badge', 'Our Story')}
          </span>
        </div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#1A1A1A', lineHeight: 1.15, letterSpacing: '-0.02em', margin: 0 }}>
          {t('ourStory.titlePart1', 'Pioneers in ')}<br />
          <span style={{ fontStyle: 'italic', color: '#E8612C' }}>{t('ourStory.titleHighlight', 'organic fertilizers.')}</span>
        </h2>

        <p style={{ fontSize: '0.95rem', color: '#4A4A4A', lineHeight: 1.6, margin: 0 }}>
          {t('ourStory.p1', 'Sunttek Agriculture Products is a leading Sangli-based multinational agriculture company founded in 2019 by Subhash Patil. We develop, manufacture, and market a diverse range of products including fertilizers, biostimulants, and PGR products.')}
        </p>
        <p style={{ fontSize: '0.95rem', color: '#4A4A4A', lineHeight: 1.6, margin: 0 }}>
          {t('ourStory.p2', 'With operations across Maharashtra and Karnataka and over 150+ product licenses, we are dedicated to providing result-oriented, innovative products to farmers. Our flagship product, Greeno Meall, is the leading and best fish meal fertilizer in the Indian market.')}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
          <span style={{ fontWeight: 800, color: '#1A1A1A', fontSize: '1.1rem' }}>{t('ourStory.founder', '—Mr. Subhash Patil, Founder')}</span>
          <span style={{ fontSize: '1.2rem' }}>🌾</span>
        </div>

        {/* Minimalist Stats Row */}
        <div className="story-stats-container" style={{ display: 'flex', gap: 'clamp(24px, 4vw, 48px)', marginTop: 12, paddingTop: 24, borderTop: '1px solid rgba(0,0,0,0.1)' }}>
          <div>
            <div style={{ fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', fontWeight: 900, color: '#10523C', lineHeight: 1, marginBottom: 8 }}>150+</div>
            <div style={{ fontSize: '0.85rem', color: '#666', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('ourStory.statLicenses', 'Product Licenses')}</div>
          </div>
          <div style={{ width: 1, background: 'rgba(0,0,0,0.1)' }} />
          <div>
            <div style={{ fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', fontWeight: 900, color: '#10523C', lineHeight: 1, marginBottom: 8 }}>#1</div>
            <div style={{ fontSize: '0.85rem', color: '#666', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('ourStory.statFlagship', 'Flagship: Greeno Meall')}</div>
          </div>
        </div>

        <Link to="/pages/about-us" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          marginTop: 12, color: '#E8612C', fontWeight: 800, fontSize: '1.05rem',
          textDecoration: 'none', width: 'fit-content', borderBottom: '2px solid transparent', transition: 'all 0.2s'
        }} className="story-editorial-link">
          {t('ourStory.readFullStory', 'Read Our Full Story')} <ArrowRight size={20} strokeWidth={2.5} />
        </Link>
      </div>

      {/* Right: Editorial Photo Collage */}
      <div style={{ position: 'relative', width: '100%', height: '530px', display: 'flex', justifyContent: 'center', alignItems: 'stretch' }} className="story-editorial-collage">
        {/* Main large image */}
        <img
          src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=1400&h=1400&fit=crop"
          alt="Agriculture Field"
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '40px' }}
          loading="lazy"
        />
      </div>

    </div>

    <style>{`
      .story-left-column {
        grid-column: 1;
        grid-row: 1;
      }
      .story-editorial-collage {
        grid-column: 2;
        grid-row: 1;
      }
      .story-editorial-link:hover {
        border-bottom-color: #E8612C !important;
        transform: translateX(4px);
      }
      @media (max-width: 992px) {
        .story-editorial-grid {
          grid-template-columns: 1fr !important;
          gap: 0px !important;
          padding-left: 0 !important;
        }
        .story-left-column {
          grid-column: 1;
          grid-row: 2;
          padding-top: 32px !important;
          padding-bottom: 48px !important;
          padding-left: clamp(24px, 4vw, 64px) !important;
          padding-right: clamp(24px, 4vw, 64px) !important;
          gap: 16px !important;
        }
        .story-editorial-collage {
          grid-column: 1;
          grid-row: 1;
          min-height: 350px !important;
          height: 350px !important;
          justify-content: center !important;
          margin-top: 0px !important;
        }
        .story-stats-container {
          margin-top: 0px !important;
          padding-top: 0px !important;
          border-top: none !important;
        }
      }
      @media (max-width: 500px) {
        .story-editorial-collage img:nth-child(2) {
          border-width: 8px !important;
        }
      }
    `}</style>
  </section>
  );
};

export default OurStory;
