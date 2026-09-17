import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

const getRooms = (t) => [
  {
    name: t('roomSection.card1Title', 'Garden organic fertilizers'),
    slug: 'organic',
    image: '/images/room1.png',
    subtitle: t('roomSection.card1Subtitle', 'ORGANIC GOODNESS'),
    desc: t('roomSection.card1Desc', 'Natural fertilizers that enrich the soil and support healthy, sustainable growth.')
  },
  {
    name: t('roomSection.card2Title', 'Farming organic fertilizers'),
    slug: 'farming-fertilizers',
    image: '/images/room2.png',
    subtitle: t('roomSection.card2Subtitle', 'FARMING SOLUTIONS'),
    desc: t('roomSection.card2Desc', 'Premium organic solutions crafted for large-scale agricultural farming to enhance soil health and maximize crop yield naturally.')
  },
  {
    name: t('roomSection.card3Title', 'Micronutrients'),
    slug: 'micronutrients',
    image: '/images/room3.png',
    subtitle: t('roomSection.card3Subtitle', 'ESSENTIAL NUTRIENTS'),
    desc: t('roomSection.card3Desc', 'Give your fertilizers essential nutrients like calcium, zinc, boron, iron, and magnesium.')
  },
  {
    name: t('roomSection.card4Title', 'Biostimulant'),
    slug: 'biostimulant',
    image: '/images/room4.png',
    subtitle: t('roomSection.card4Subtitle', 'BALANCED NUTRITION'),
    desc: t('roomSection.card4Desc', 'Complete biostimulant nutrition for stronger roots, healthy growth, and better yields.')
  }
];

const RoomSection = () => {
  const { t, language } = useTranslation();
  const rooms = getRooms(t);

  return (
    <section
      style={{
        background: '#FFF8F2',
        padding: 'clamp(16px, 2vw, 24px) 0 clamp(8px, 1vw, 16px) 0',
        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        boxSizing: 'border-box'
      }}
      aria-label="Shop by room"
    >
      <div style={{ width: '100%', margin: '0' }}>
        <div style={{ textAlign: 'center', marginBottom: 'clamp(16px, 2.5vw, 24px)', padding: '0 clamp(16px, 4vw, 64px)' }} className="room-header">
          <span
            style={{
              fontFamily: language === 'en' ? '"Dancing Script", cursive, serif' : 'var(--font-primary, system-ui, sans-serif)',
              fontSize: language === 'en' ? 'clamp(1.6rem, 2.5vw, 2.2rem)' : 'clamp(1.15rem, 1.8vw, 1.45rem)',
              color: '#E8612C',
              fontWeight: 800,
              display: 'block',
              marginBottom: 2,
              letterSpacing: language === 'en' ? 'normal' : '0.06em',
              textTransform: language === 'en' ? 'none' : 'uppercase'
            }}
          >
            {t('roomSection.curatedEyebrow', 'Curated Fertilizers')}
          </span>
          <h2
            style={{
              fontFamily: language === 'en' ? '"Playfair Display", Georgia, serif' : 'var(--font-primary, system-ui, sans-serif)',
              fontSize: 'clamp(1.5rem, 4vw, 3rem)',
              fontWeight: 700,
              color: '#0B3C2D',
              letterSpacing: '-0.02em',
              margin: 0,
              textTransform: 'uppercase',
              whiteSpace: 'normal',
              lineHeight: 1.25
            }}
          >
            {t('roomSection.nourishTitle', 'NOURISH YOUR PLANTS.')}
          </h2>
          <p style={{ fontSize: '0.95rem', color: '#555', marginTop: 8, maxWidth: 520, margin: '8px auto 0', lineHeight: 1.5 }}>
            {t('roomSection.subtitle', 'Find the right fertilizer and nutrition solution for every stage of fertilizer growth.')}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, margin: '12px auto 0', maxWidth: 240 }}>
            <div style={{ flex: 1, height: 1.5, background: 'rgba(232,97,44,0.3)' }} />
            <span style={{ fontSize: '1rem', color: '#E8612C' }}>🌿</span>
            <div style={{ flex: 1, height: 1.5, background: 'rgba(232,97,44,0.3)' }} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, padding: '0 clamp(16px, 4vw, 64px)' }} className="room-4col-grid">
          {rooms.map(room => (
            <Link
              key={room.slug}
              to={`/collections/${room.slug}`}
              style={{
                borderRadius: 20,
                overflow: 'hidden',
                position: 'relative',
                height: 440,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                textDecoration: 'none',
                transform: 'translateZ(0)',
                WebkitMaskImage: '-webkit-radial-gradient(white, black)'
              }}
              className="room-card-item"
              id={`room-${room.slug}`}
            >
              <img
                src={room.image}
                alt={room.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  position: 'absolute',
                  inset: 0,
                  transition: 'transform 0.5s cubic-bezier(0.2, 0, 0, 1)'
                }}
                className="room-bg-img"
              />

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(11,60,45,0.92) 0%, rgba(11,60,45,0.35) 55%, transparent 100%)',
                  zIndex: 1
                }}
              />

              <div style={{ padding: 24, position: 'relative', zIndex: 2, color: '#FFFFFF' }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    color: '#FFB800',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    display: 'block',
                    marginBottom: 4
                  }}
                >
                  {room.subtitle}
                </span>
                <h3
                  style={{
                    fontFamily: language === 'en' ? '"Playfair Display", Georgia, serif' : 'var(--font-primary, system-ui, sans-serif)',
                    fontSize: '1.45rem',
                    fontWeight: 800,
                    margin: '2px 0 6px',
                    color: '#FFFFFF',
                    lineHeight: 1.25
                  }}
                >
                  {room.name}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.85)', margin: '0 0 16px', lineHeight: 1.45 }}>
                  {room.desc}
                </p>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    background: '#FFFFFF',
                    color: '#0B3C2D',
                    padding: '9px 20px',
                    borderRadius: 999,
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                    transition: 'background 0.2s ease, color 0.2s ease, transform 0.2s ease'
                  }}
                  className="room-btn"
                >
                  <span>{t('roomSection.shopNow', 'Shop Now')}</span>
                  <ArrowRight size={14} strokeWidth={2.5} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <style>{`
        .room-card-item:hover .room-bg-img {
          transform: scale(1.07);
        }
        .room-card-item {
          transition: transform 0.3s cubic-bezier(0.2, 0, 0, 1), box-shadow 0.3s cubic-bezier(0.2, 0, 0, 1);
        }
        .room-card-item:hover {
          transform: translateY(-6px);
          box-shadow: 0 16px 36px rgba(0,0,0,0.18) !important;
        }
        .room-card-item:hover .room-btn {
          background: #E8612C !important;
          color: #FFFFFF !important;
        }
        @media (max-width: 1024px) {
          .room-4col-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 16px !important;
          }
        }
        @media (max-width: 768px) {
          .room-header {
            padding: 0 20px !important;
          }
          .room-4col-grid {
            display: flex !important;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scroll-snap-type: x mandatory;
            padding-bottom: 24px;
            padding-left: 20px !important;
            padding-right: 20px !important;
            gap: 16px !important;
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          .room-4col-grid::-webkit-scrollbar {
            display: none;
          }
          .room-card-item {
            flex: 0 0 85% !important;
            scroll-snap-align: center;
          }
        }
      `}</style>
    </section>
  );
};

export default RoomSection;
