import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CloudSun, Home, Trees, Wrench } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

const GardenServices = () => {
  const { t } = useTranslation();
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

  const services = [
    {
      icon: CloudSun,
      name: t('gardenServices.s1Name', 'Organic Fertilizers'),
      desc: t('gardenServices.s1Desc', 'Naturally enriched fertilizers that improve soil health, promote healthy root development, and support sustainable crop growth.'),
      price: `${t('gardenServices.startingAt', 'Starting')} ₹499`
    },
    {
      icon: Home,
      name: t('gardenServices.s2Name', 'Micronutrient Fertilizers'),
      desc: t('gardenServices.s2Desc', 'Specialized micronutrient solutions supplying essential nutrients like Zinc, Boron, Iron, Manganese, Copper, and more.'),
      price: `${t('gardenServices.startingAt', 'Starting')} ₹299`
    },
    {
      icon: Trees,
      name: t('gardenServices.s3Name', 'Root & Growth Boosters'),
      desc: t('gardenServices.s3Desc', 'Advanced fertilizer solutions formulated to strengthen roots, improve nutrient absorption, and encourage vigorous fertilizer growth.'),
      price: `${t('gardenServices.startingAt', 'Starting')} ₹399`
    },
    {
      icon: Wrench,
      name: t('gardenServices.s4Name', 'Crop-Specific Fertilizers'),
      desc: t('gardenServices.s4Desc', 'Nutrition solutions suitable for vegetables, fruits, grains, gardens, and other crops for better growth and productivity.'),
      price: `${t('gardenServices.startingAt', 'Starting')} ₹349`
    }
  ];

  return (
    <section 
      ref={sectionRef}
      style={{ 
        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        padding: 'clamp(40px, 6vw, 64px) 0',
        display: 'flex',
        justifyContent: 'center',
        overflow: 'hidden'
      }} 
      aria-label="Garden services"
    >
      {/* Immersive Background Image with Overlay */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
        <img
          src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=2000&auto=format&fit=crop"
          alt="Lush green garden"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          loading="lazy"
        />
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          background: 'linear-gradient(135deg, rgba(7, 22, 16, 0.95) 0%, rgba(10, 74, 50, 0.85) 100%)',
          backdropFilter: 'blur(4px)'
        }} />
      </div>
      <div style={{ position: 'relative', zIndex: 2, width: '100%', padding: '0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
        {/* Center Aligned Header */}
        <div 
          className={isVisible ? 'garden-slide-up' : ''} 
          style={{ textAlign: 'center', marginBottom: 32, width: '100%', padding: '0 clamp(24px, 4vw, 64px)', boxSizing: 'border-box', opacity: 0 }}
        >
          <span style={{ color: '#FFB800', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: '0.85rem', display: 'block', marginBottom: 12 }}>
            ✨ {t('gardenServices.badge', 'Fertilizer Solutions')}
          </span>
          <h2 className="garden-services-title" style={{ fontFamily: 'var(--font-display)', color: '#FFFFFF', lineHeight: 1.1, marginBottom: 16, letterSpacing: '-0.02em' }}>
            {t('gardenServices.title', 'Power Your Crops with Better Fertilizer.')}
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1.05rem', lineHeight: 1.5 }}>
            {t('gardenServices.desc', 'High-quality fertilizers and crop nutrition solutions designed to improve fertilizer growth, soil health, yield, and overall crop performance.')}
          </p>
        </div>

        {/* Glassmorphism Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, width: '100%', marginBottom: 32 }} className="garden-immersive-grid">
          {services.map((s, i) => (
            <div 
              key={i} 
              className={`garden-glass-card ${isVisible ? 'garden-slide-up' : ''}`} 
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '24px 20px',
                borderRadius: '24px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), background 0.4s, border-color 0.4s, box-shadow 0.4s',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                opacity: 0,
                animationDelay: `${0.1 + (i * 0.1)}s` // Stagger effect
              }}
            >
              <div style={{ 
                width: 42, height: 42, borderRadius: '14px', background: 'rgba(255, 184, 0, 0.15)', 
                color: '#FFB800', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
                border: '1px solid rgba(255, 184, 0, 0.3)'
              }}>
                <s.icon size={22} strokeWidth={2} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 8, letterSpacing: '-0.01em' }}>{s.name}</h3>
              <p style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.5, marginBottom: 16, flex: 1 }}>{s.desc}</p>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#FFB800', letterSpacing: '0.05em' }}>{s.price}</div>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div className={isVisible ? 'garden-slide-up' : ''} style={{ opacity: 0, animationDelay: '0.5s' }}>
          <Link 
            to="/pages/Sunttekagro-garden-services" 
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              background: '#E8612C',
              color: '#FFF',
              padding: '14px 32px',
              borderRadius: '100px',
              fontSize: '1rem',
              fontWeight: 800,
              textDecoration: 'none',
              boxShadow: '0 8px 32px rgba(232, 97, 44, 0.4)',
              transition: 'all 0.3s ease'
            }}
            className="garden-immersive-btn"
          >
            {t('gardenServices.exploreProducts', 'Explore Fertilizers')} <ArrowRight size={20} strokeWidth={2.5} />
          </Link>
        </div>

      </div>

      <style>{`
      @keyframes slideUpFade {
        0% { opacity: 0; transform: translateY(80px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      .garden-slide-up {
        animation: slideUpFade 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
      }

      .garden-immersive-grid {
        padding: 0 clamp(24px, 4vw, 64px);
        box-sizing: border-box;
      }
      
      /* Only apply hover transform after animation completes, otherwise they conflict */
      .garden-glass-card:hover {
        transform: translateY(-8px) !important;
        background: rgba(255, 255, 255, 0.1) !important;
        border-color: rgba(255, 255, 255, 0.25) !important;
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4) !important;
      }
      .garden-immersive-btn:hover {
        transform: translateY(-3px) !important;
        box-shadow: 0 16px 40px rgba(232, 97, 44, 0.6) !important;
        background: #FF7538 !important;
      }
      .garden-services-title {
        font-size: clamp(2rem, 4vw, 3.2rem);
        white-space: nowrap;
      }
      @media (max-width: 1024px) {
        .garden-immersive-grid {
          grid-template-columns: repeat(2, 1fr) !important;
        }
      }
      @media (max-width: 768px) {
        .garden-services-title {
          font-size: clamp(1.1rem, 4vw, 1.8rem) !important;
        }
          .garden-immersive-grid {
            display: flex !important;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scroll-snap-type: x mandatory;
            padding: 0 var(--container-padding) !important;
            padding-bottom: 24px !important;
            gap: 16px !important;
          }
          .garden-immersive-grid::-webkit-scrollbar {
            display: none;
          }
          .garden-immersive-grid {
            -ms-overflow-style: none;  /* IE and Edge */
            scrollbar-width: none;  /* Firefox */
          }
          .garden-glass-card {
            flex: 0 0 85% !important;
            scroll-snap-align: center;
          }
        }
      `}</style>
    </section>
  );
};

export default GardenServices;
