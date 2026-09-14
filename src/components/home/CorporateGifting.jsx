import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

const brands = ['NPK Fertilizers', 'Organic Fertilizers', 'Water-Soluble', 'Soil Conditioners', 'Micronutrients', 'Bio Fertilizers'];

const CorporateGifting = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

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
        threshold: 0.2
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
        background: 'linear-gradient(135deg, #071610 0%, #0D281D 100%)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden'
      }} 
      aria-label="Fertilizer collection"
      className="corp-gifting-wrap"
    >
        
      <div 
        style={{ flex: 1.35, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(20px, 3vw, 40px)', opacity: 0 }} 
        className={`corp-img-container ${isVisible ? 'corp-slide-left-animate' : ''}`}
      >
        <div style={{ width: '100%', overflow: 'hidden', borderRadius: 20, boxShadow: '0 16px 40px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.08)' }} className="corp-img-mask">
          <img
            src="/images/fetilizers1.png"
            alt="Premium fertilizer collection"
            style={{
              width: '100%',
              height: 'auto',
              maxHeight: '520px',
              objectFit: 'contain',
              display: 'block'
            }}
            className="corp-img"
            loading="lazy"
          />
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start', position: 'relative', zIndex: 2 }}>
        <div 
          className={`corp-text-container ${isVisible ? 'corp-slide-left-animate-delayed' : ''}`} 
          style={{ 
            width: '100%', 
            padding: 'clamp(28px, 4vw, 44px) clamp(20px, 4vw, 40px)', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center',
            opacity: 0
          }}
        >
          <span style={{ color: '#E8612C', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <ArrowUpRight size={16} strokeWidth={3} /> Fertilizer Collection
          </span>
          <h2 className="corp-title" style={{ fontFamily: 'var(--font-display)', color: '#FFFFFF', lineHeight: 1.05, marginBottom: 16, letterSpacing: '-0.02em' }}>
            Better nutrition, better growth.
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: 24, maxWidth: 500 }}>
            Explore premium fertilizers for vegetables, flowers, fruits, herbs, and crops. From NPK and organic fertilizers to soil conditioners and micronutrients — choose the right nutrition for healthier fertilizers and better yields.
          </p>

          <div className="corp-brands-container" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 32 }}>
            {brands.map(b => (
              <span key={b} style={{ 
                color: 'rgba(255,255,255,0.6)', 
                fontSize: '0.75rem', 
                fontWeight: 700, 
                letterSpacing: '0.05em', 
                textTransform: 'uppercase',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: '6px 14px',
                borderRadius: '100px'
              }}>
                {b}
              </span>
            ))}
            <span style={{ 
                color: '#E8612C', 
                fontSize: '0.75rem', 
                fontWeight: 700, 
                letterSpacing: '0.05em', 
                textTransform: 'uppercase',
                padding: '6px 14px',
              }}>
              + more
            </span>
          </div>

          <div className="corp-btns-container" style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <Link
              to="/collections/fertilizers"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                background: '#E8612C',
                color: '#FFFFFF',
                padding: '14px 32px',
                borderRadius: 999,
                fontSize: '0.9rem',
                fontWeight: 800,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                textDecoration: 'none',
                boxShadow: '0 8px 24px rgba(232,97,44,0.3)',
                transition: 'all 0.3s ease'
              }}
              className="corp-shop-btn"
            >
              Shop Fertilizers <ArrowRight size={16} strokeWidth={3} />
            </Link>

          </div>
        </div>
      </div>

      <style>{`
        .corp-gifting-wrap {
          flex-direction: row;
        }
        .corp-title {
          font-size: clamp(2.5rem, 4.5vw, 4rem);
        }
        
        /* --- Scroll Triggered Animations --- */
        @keyframes slideRightToLeft {
          0% { opacity: 0; transform: translateX(100px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        
        .corp-slide-left-animate {
          animation: slideRightToLeft 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
        
        .corp-slide-left-animate-delayed {
          animation: slideRightToLeft 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
          animation-delay: 0.2s;
        }
        
        /* Image Hover Effect */
        .corp-img {
          transition: transform 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
        }
        .corp-img-container:hover .corp-img {
          transform: scale(1.05);
        }

        .corp-shop-btn:hover {
          background: #FF7538 !important;
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(232,97,44,0.5) !important;
        }

        @media (max-width: 900px) {
          .corp-gifting-wrap {
            flex-direction: column-reverse;
          }
          .corp-title {
            font-size: clamp(1.4rem, 6vw, 2rem) !important;
          }
          .corp-text-container {
            padding: 40px 24px 32px 24px !important;
          }
          .corp-brands-container {
            margin-bottom: 24px !important;
            gap: 8px !important;
          }
          .corp-btns-container {
            gap: 12px !important;
          }
          .corp-shop-btn {
            width: 100%;
            justify-content: center;
          }
          .corp-img-container {
            width: 100%;
            padding: 16px 20px 28px 20px !important;
          }
          .corp-img-mask {
            border-radius: 16px !important;
          }
          .corp-img {
            width: 100% !important;
            height: auto !important;
            max-height: none !important;
            object-fit: contain !important;
          }
        }
      `}</style>
    </section>
  );
};

export default CorporateGifting;
