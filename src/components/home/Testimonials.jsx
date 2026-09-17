import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { testimonials } from '../../data/testimonials';
import { useTranslation } from '../../context/LanguageContext';

const Testimonials = () => {
  const { t: translate } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-play the cinematic slider
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="testi-section" style={{ 
      position: 'relative', 
      padding: 'clamp(40px, 6vw, 80px) 0',
      minHeight: 450,
      display: 'flex', 
      alignItems: 'center', 
      color: '#FFF',
      overflow: 'hidden',
      marginTop: 20
    }} aria-label="Customer reviews">
      
      {/* Cinematic Background Image with fixed attachment (Parallax effect) */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, width: '100%', height: '100%',
        backgroundImage: 'url("https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=80&w=2000&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        zIndex: 0
      }} />

      {/* Elegant Dark Overlay for text readability */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, width: '100%', height: '100%',
        background: 'linear-gradient(to right, rgba(6, 20, 12, 0.95) 0%, rgba(6, 20, 12, 0.6) 70%, rgba(6, 20, 12, 0.4) 100%)',
        zIndex: 1
      }} />

      <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: '0 clamp(24px, 5vw, 48px)', width: '100%' }}>
        
        <div className="testi-header" style={{ marginBottom: 32 }}>
          <div className="animate-slide-right delay-100" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ width: 40, height: 2, background: '#FFB800' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#FFB800' }}>
              {translate('testimonials.badge', 'Real Stories')}
            </span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', margin: 0, color: '#FFF', letterSpacing: '-0.02em' }}>
            <span className="animate-slide-right delay-200" style={{ color: '#E8612C', fontStyle: 'italic', display: 'inline-block' }}>{translate('testimonials.count', '10000+')}</span><br/>
            <span className="animate-slide-right delay-300" style={{ display: 'inline-block' }}>{translate('testimonials.subtitle', 'happy customers')}</span>
          </h2>
        </div>

        {/* Fading Text Container */}
        <div className="testi-text-container animate-slide-right delay-400" style={{ 
          position: 'relative', 
          height: 340, 
          maxWidth: 800,
          background: 'rgba(255, 255, 255, 0.06)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '32px clamp(24px, 4vw, 40px)',
          borderRadius: '24px'
        }}>
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {testimonials.map((t, idx) => (
              <div 
                key={t.id}
                style={{
                  position: 'absolute',
                  top: 0, left: 0, width: '100%', height: '100%',
                  pointerEvents: currentIndex === idx ? 'auto' : 'none',
                }}
              >
                <div style={{ 
                  display: 'flex', gap: 6, marginBottom: 20,
                  opacity: currentIndex === idx ? 1 : 0,
                  transform: currentIndex === idx ? 'translateX(0)' : 'translateX(40px)',
                  transition: 'all 0.6s cubic-bezier(0.25, 1, 0.5, 1) 0.1s'
                }}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={22} fill="#FFB800" stroke="none" />
                  ))}
                </div>
                
                <h3 className="testi-quote" style={{ 
                  fontFamily: 'var(--font-display)', 
                  fontSize: 'clamp(1.4rem, 2.5vw, 1.8rem)', 
                  lineHeight: 1.4, 
                  letterSpacing: '-0.01em', 
                  margin: '0 0 24px 0',
                  color: '#E4EBE7',
                  fontWeight: 400,
                  opacity: currentIndex === idx ? 1 : 0,
                  transform: currentIndex === idx ? 'translateX(0)' : 'translateX(40px)',
                  transition: 'all 0.6s cubic-bezier(0.25, 1, 0.5, 1) 0.2s'
                }}>
                  "{t.text}"
                </h3>
                
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: 16,
                  opacity: currentIndex === idx ? 1 : 0,
                  transform: currentIndex === idx ? 'translateX(0)' : 'translateX(40px)',
                  transition: 'all 0.6s cubic-bezier(0.25, 1, 0.5, 1) 0.3s'
                }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: t.color || '#E8612C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem', color: '#FFF' }}>
                    {t.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#FFF' }}>{t.name}</div>
                    <div style={{ fontSize: '0.85rem', color: '#A0B3A8', marginTop: 4 }}>📍 {t.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Elegant Dot Indicators */}
        <div className="testi-dots" style={{ display: 'flex', gap: 12, marginTop: 40 }}>
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to story ${idx + 1}`}
              style={{ 
                width: currentIndex === idx ? 32 : 8, 
                height: 8, 
                background: currentIndex === idx ? '#FFB800' : 'rgba(255,255,255,0.2)', 
                borderRadius: 4, 
                border: 'none', 
                cursor: 'pointer',
                transition: 'all 0.4s cubic-bezier(0.25, 1, 0.5, 1)',
                padding: 0
              }}
            />
          ))}
        </div>

      </div>

      <style>{`
        @media (max-width: 768px) {
          .testi-section {
            padding: 40px 0 24px 0 !important;
            min-height: 400px !important;
          }
          .testi-header {
            margin-bottom: 24px !important;
          }
          .testi-text-container {
            height: 420px !important;
          }
          .testi-quote {
            margin-bottom: 16px !important;
            font-size: 1.25rem !important;
          }
          .testi-dots {
            margin-top: 16px !important;
          }
        }
      `}</style>
    </section>
  );
};

export default Testimonials;
