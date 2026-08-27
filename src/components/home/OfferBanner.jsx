import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const defaultOffers = [
  {
    id: 1,
    tag: 'BUY ANY',
    title: '4 @ ₹799',
    subtitle: 'WITH GROPOT',
    img: '/images/bundle_offer_1.png',
    link: '/collections/fertilizers'
  },
  {
    id: 2,
    tag: 'BUY ANY',
    title: '4 @ ₹999',
    subtitle: 'WITH KRISH POT',
    img: '/images/bundle_offer_2.png',
    link: '/collections/fertilizers'
  },
  {
    id: 3,
    tag: 'BUY ANY',
    title: '4 @ ₹1199',
    subtitle: 'WITH LAGOS POT',
    img: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=800&h=600&fit=crop',
    link: '/collections/fertilizers'
  }
];

const OfferBanner = () => {
  const [offerCards, setOfferCards] = useState(defaultOffers);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_offers');
      if (saved) {
        setOfferCards(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  if (!offerCards || offerCards.length === 0) {
    return null;
  }

  return (
  <section
    style={{
      background: '#FAF7F2',
      padding: 'clamp(12px, 2vw, 24px) 0 0 0',
      width: '100vw',
      position: 'relative',
      left: '50%',
      right: '50%',
      marginLeft: '-50vw',
      marginRight: '-50vw',
      boxSizing: 'border-box'
    }}
    aria-label="Offers for you"
  >
    <div style={{ width: '100%', margin: '0' }}>
      <h2
        style={{
          fontFamily: '"Playfair Display", Georgia, serif',
          fontSize: 'clamp(2.2rem, 3.8vw, 3rem)',
          fontWeight: 500,
          color: '#12241E',
          marginBottom: 'clamp(24px, 3.5vw, 36px)',
          letterSpacing: '-0.01em',
          textAlign: 'left',
          padding: '0 clamp(16px, 4vw, 64px)'
        }}
        className="offers-header"
      >
        Offers for You
      </h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 22,
          padding: '0 clamp(16px, 4vw, 64px)'
        }}
        className="offers-3col-grid"
      >
        {offerCards.map(card => (
          <div
            key={card.id}
            style={{
              borderRadius: 16,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
              transition: 'transform 0.25s ease, box-shadow 0.25s ease',
              overflow: 'hidden',
              height: 380,
              padding: '24px'
            }}
            className="offer-card-item"
          >
            {/* FULL CARD BACKGROUND IMAGE */}
            <img
              src={card.img}
              alt={card.title}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                zIndex: 1
              }}
              onError={e => {
                e.target.src = 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=800&h=600&fit=crop';
              }}
            />

            {/* Subtle soft gradient overlay so text remains crystal clear */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to bottom, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.2) 50%, rgba(0,0,0,0.25) 100%)',
                zIndex: 2
              }}
            />

            {/* Top Text Overlay */}
            <div style={{ position: 'relative', zIndex: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    color: '#2E7D32',
                    letterSpacing: '0.06em',
                    display: 'block',
                    marginBottom: 2
                  }}
                >
                  {card.tag}
                </span>
                <h3
                  style={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: 'clamp(2.1rem, 3vw, 2.6rem)',
                    fontWeight: 500,
                    color: '#0B3C2D',
                    lineHeight: 1.05,
                    margin: '2px 0'
                  }}
                >
                  {card.title}
                </h3>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    color: '#334E43',
                    letterSpacing: '0.05em',
                    display: 'block',
                    marginTop: 4
                  }}
                >
                  {card.subtitle}
                </span>
              </div>

              {/* Stamp Badge */}
              <div
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: '50%',
                  border: '1.5px dashed #2E7D32',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  fontSize: '0.6rem',
                  fontWeight: 800,
                  color: '#2E7D32',
                  background: 'rgba(255,255,255,0.92)',
                  backdropFilter: 'blur(4px)',
                  lineHeight: 1.1,
                  transform: 'rotate(-8deg)',
                  flexShrink: 0
                }}
              >
                <span>Build Your</span>
                <strong style={{ fontSize: '0.7rem', letterSpacing: '0.04em' }}>BUNDLE</strong>
              </div>
            </div>

            {/* Bottom SHOP NOW Button */}
            <div style={{ position: 'relative', zIndex: 3, textAlign: 'center', marginTop: 'auto' }}>
              <Link
                to={card.link}
                style={{
                  display: 'inline-block',
                  background: '#0B3C2D',
                  color: '#FFFFFF',
                  padding: '9px 26px',
                  borderRadius: 4,
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  textDecoration: 'none',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
                  transition: 'background 0.2s ease, transform 0.2s ease'
                }}
                className="offer-card-btn"
              >
                SHOP NOW
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>

    <style>{`
      .offer-card-item:hover {
        transform: translateY(-5px);
        box-shadow: 0 12px 28px rgba(0,0,0,0.16) !important;
      }
      .offer-card-btn:hover {
        background: #E8612C !important;
      }
      @media (max-width: 768px) {
        .offers-header {
          padding: 0 20px !important;
        }
        .offers-3col-grid {
          display: flex !important;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scroll-snap-type: x mandatory;
          padding-bottom: 24px;
          padding-left: 20px;
          padding-right: 20px;
          gap: 16px !important;
        }
        .offers-3col-grid::-webkit-scrollbar {
          height: 4px;
        }
        .offers-3col-grid::-webkit-scrollbar-thumb {
          background: rgba(11, 60, 45, 0.3);
          border-radius: 4px;
        }
        .offer-card-item {
          flex: 0 0 85% !important;
          scroll-snap-align: center;
        }
      }
    `}</style>
  </section>
  );
};

export default OfferBanner;
