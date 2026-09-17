const mediaLogos = [
  { name: 'Forbes India', domain: 'forbes.com', style: { fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: '1.8rem', letterSpacing: '-0.01em' } },
  { name: 'THE ECONOMIC TIMES', domain: 'economictimes.indiatimes.com', style: { fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: '1.7rem', letterSpacing: '-0.04em' } },
  { name: 'THE TIMES OF INDIA', domain: 'timesofindia.indiatimes.com', style: { fontFamily: '"Times New Roman", Times, serif', fontWeight: 700, fontSize: '1.8rem' } },
  { name: 'NDTV', domain: 'ndtv.com', style: { fontFamily: 'Arial, sans-serif', fontWeight: 900, fontSize: '1.9rem', letterSpacing: '0.04em' } },
  { name: 'Inc42', domain: 'inc42.com', style: { fontFamily: 'Helvetica, sans-serif', fontWeight: 800, fontSize: '1.9rem', fontStyle: 'italic', letterSpacing: '-0.03em' } },
  { name: 'YourStory', domain: 'yourstory.com', style: { fontFamily: '"Trebuchet MS", sans-serif', fontWeight: 800, fontSize: '1.8rem', letterSpacing: '-0.02em' } },
  { name: 'Hindustan Times', domain: 'hindustantimes.com', style: { fontFamily: 'Georgia, serif', fontWeight: 800, fontSize: '1.75rem', letterSpacing: '-0.01em' } },
  { name: 'Business Standard', domain: 'business-standard.com', style: { fontFamily: 'Impact, sans-serif', fontWeight: 400, fontSize: '1.8rem', letterSpacing: '0.02em' } }
];

import { useTranslation } from '../../context/LanguageContext';

const FeaturedIn = () => {
  const { t } = useTranslation();
  return (
  <section
    style={{
      background: '#FF6A00',
      padding: 'clamp(20px, 3vw, 28px) 0',
      width: '100vw',
      position: 'relative',
      left: '50%',
      right: '50%',
      marginLeft: '-50vw',
      marginRight: '-50vw',
      boxSizing: 'border-box',
      overflow: 'hidden'
    }}
    aria-label="As featured in"
  >
    <div style={{ width: '100%', textAlign: 'center' }}>
      <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: '0.15em', display: 'block', marginBottom: 20 }}>
        {t('featuredIn.badge', 'As Featured In')}
      </span>

      <div className="marquee-wrapper">
        <div className="marquee-track">
          {/* First Set */}
          {mediaLogos.map((logo, i) => (
            <div key={`first-${i}`} className="press-logo-card">
              <img 
                src={`https://www.google.com/s2/favicons?domain=${logo.domain}&sz=64`} 
                alt={`${logo.name} logo`} 
                className="press-logo-img"
                loading="lazy"
              />
              <span style={{ ...logo.style }}>{logo.name}</span>
            </div>
          ))}
          {/* Second Set for seamless loop */}
          {mediaLogos.map((logo, i) => (
            <div key={`second-${i}`} className="press-logo-card">
              <img 
                src={`https://www.google.com/s2/favicons?domain=${logo.domain}&sz=64`} 
                alt={`${logo.name} logo`} 
                className="press-logo-img"
                loading="lazy"
              />
              <span style={{ ...logo.style }}>{logo.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    <style>{`
      .marquee-wrapper {
        display: flex;
        align-items: center;
        overflow: hidden;
        width: 100vw;
        mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
        -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
      }
      .marquee-track {
        display: flex;
        align-items: center;
        gap: 60px;
        padding-right: 60px;
        animation: scroll-marquee 30s linear infinite;
        min-width: max-content;
      }
      .press-logo-card {
        display: flex;
        align-items: center;
        gap: 12px;
        color: #FFF;
        white-space: nowrap;
        opacity: 0.9;
        transition: opacity 0.3s ease, transform 0.3s ease;
        cursor: default;
      }
      .press-logo-card:hover {
        opacity: 1 !important;
        transform: scale(1.05);
      }
      .press-logo-img {
        width: 24px;
        height: 24px;
        border-radius: 4px;
        object-fit: contain;
        background: #FFF;
        padding: 2px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }
      @keyframes scroll-marquee {
        from { transform: translateX(0); }
        to { transform: translateX(-50%); }
      }
      @media (max-width: 768px) {
        .marquee-track {
          gap: 40px;
          padding-right: 40px;
          animation: scroll-marquee 20s linear infinite;
        }
      }
    `}</style>
  </section>
  );
};
export default FeaturedIn;
