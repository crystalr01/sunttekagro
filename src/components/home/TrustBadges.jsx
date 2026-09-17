import { useState, useEffect, useRef } from 'react';
import { Sprout, ShieldCheck, PackageCheck, HeartHandshake } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

const getTrustItems = (t) => [
  {
    icon: Sprout,
    title: t('trustBadges.step1Title', 'Sourced from Trusted Manufacturers'),
    desc: t('trustBadges.step1Desc', 'Premium fertilizers sourced from reliable manufacturers and selected for consistent quality and performance.')
  },
  {
    icon: ShieldCheck,
    title: t('trustBadges.step2Title', '3-Step Quality Check'),
    desc: t('trustBadges.step2Desc', 'Every fertilizer batch is checked for quality, composition, packaging, and shelf life before reaching you.')
  },
  {
    icon: PackageCheck,
    title: t('trustBadges.step3Title', 'Secure & Moisture-Proof Packaging'),
    desc: t('trustBadges.step3Desc', 'Carefully sealed to protect fertilizers from moisture, contamination, and damage during storage and delivery.')
  },
  {
    icon: HeartHandshake,
    title: t('trustBadges.step4Title', 'Product Quality Guarantee'),
    desc: t('trustBadges.step4Desc', 'Receive genuine, quality-tested fertilizers packed securely and ready to support healthy crop growth.')
  }
];

const TrustBadges = () => {
  const { t } = useTranslation();
  const trustItems = getTrustItems(t);
  const [hoveredIndex, setHoveredIndex] = useState(null);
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
        background: '#FF6A00', // Vibrant orange
        padding: 'clamp(32px, 4vw, 48px) 0',
        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
      aria-label="Our quality promise"
    >
      <div style={{ width: '100%', margin: '0 auto', position: 'relative', zIndex: 1, maxWidth: '1800px', padding: '0 2vw' }}>
        
        <div 
          className={`trust-header ${isVisible ? 'timeline-slide-right' : ''}`}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32, padding: '0 24px', opacity: 0 }} 
        >
          {/* Minimalist Pill */}
          <div style={{ 
            background: '#FFFFFF', 
            color: '#FF6A00', 
            padding: '6px 20px', 
            borderRadius: '100px', 
            fontSize: '0.75rem', 
            fontWeight: 800, 
            letterSpacing: '0.15em', 
            textTransform: 'uppercase', 
            marginBottom: 24,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
            {t('trustBadges.journeyBadge', 'The Journey')}
          </div>
          
          <h2 style={{ 
            textAlign: 'center', 
            fontFamily: '"Playfair Display", Georgia, serif', 
            fontSize: 'clamp(1.5rem, 3vw, 2.4rem)', 
            color: '#FFFFFF', 
            fontWeight: 500, 
            maxWidth: 900, 
            margin: 0, 
            lineHeight: 1.25,
            letterSpacing: '-0.02em',
          }}>
            {t('trustBadges.journeyTitlePart1', 'Quality fertilizers, ')}
            <span style={{ 
              color: '#475569', // Slate grey
              fontWeight: 700,
              fontStyle: 'italic',
            }}>
              {t('trustBadges.journeyTitleHighlight', 'carefully selected')}
            </span>
            {t('trustBadges.journeyTitlePart2', ', and packed to preserve their effectiveness.')}
          </h2>
        </div>

        {/* The Timeline Container */}
        <div className="timeline-container" style={{ padding: '0 clamp(20px, 5vw, 60px)' }}>
          {/* The connecting line */}
          <div className={`timeline-line ${isVisible ? 'timeline-line-animate' : ''}`}></div>

          {/* The Nodes */}
          <div className="timeline-nodes">
            {trustItems.map((item, i) => {
              const isHovered = hoveredIndex === i;
              const isFaded = hoveredIndex !== null && hoveredIndex !== i;

              return (
                <div 
                  key={i} 
                  className={isVisible ? 'timeline-slide-right' : ''}
                  style={{ 
                    opacity: 0, 
                    animationDelay: `${0.1 + (i * 0.15)}s`,
                    width: '25%'
                  }}
                >
                  <div 
                    className="timeline-item"
                    onMouseEnter={() => setHoveredIndex(i)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    style={{
                      opacity: isFaded ? 0.4 : 1,
                      transform: isHovered ? 'translateY(-10px)' : 'translateY(0)',
                      width: '100%'
                    }}
                  >
                    <div className="timeline-icon-wrap" style={{
                      transform: isHovered ? 'scale(1.15)' : 'scale(1)',
                      boxShadow: isHovered ? '0 12px 24px rgba(0,0,0,0.2), 0 0 0 8px rgba(255,255,255,0.2)' : '0 4px 12px rgba(0,0,0,0.1), 0 0 0 0 rgba(255,255,255,0)',
                    }}>
                      <item.icon size={24} strokeWidth={2} color={isHovered ? '#FF6A00' : '#475569'} />
                    </div>
                    
                    <div className="timeline-content">
                      <h3 style={{ 
                        fontSize: '1.1rem', 
                        fontWeight: 800, 
                        margin: '0 0 8px 0', 
                        color: '#475569', 
                        letterSpacing: '-0.01em' 
                      }}>
                        {item.title}
                      </h3>
                      <p style={{ 
                        fontSize: '0.85rem', 
                        color: '#FFFFFF', 
                        lineHeight: 1.6, 
                        margin: 0, 
                        fontWeight: 500,
                        maxWidth: '260px',
                        marginLeft: 'auto',
                        marginRight: 'auto'
                      }}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        .timeline-container {
          position: relative;
          width: 100%;
        }

        .timeline-nodes {
          display: flex;
          justify-content: space-between;
          position: relative;
          z-index: 2;
        }

        .timeline-line {
          position: absolute;
          top: 30px; /* Center of the icon */
          left: 0;
          height: 2px;
          background: rgba(255, 255, 255, 0.3);
          z-index: 1;
          width: 0; /* Starts hidden */
        }
        
        .timeline-line-animate {
          animation: drawLine 1.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }

        @keyframes drawLine {
          0% { width: 0; }
          100% { width: 100%; }
        }
        
        @keyframes slideLeftToRight {
          0% { opacity: 0; transform: translateX(-80px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        
        .timeline-slide-right {
          animation: slideLeftToRight 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }

        .timeline-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
          cursor: default;
        }

        .timeline-icon-wrap {
          width: 60px;
          height: 60px;
          background: #FFFFFF;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          position: relative;
          z-index: 3;
        }

        /* Mobile Layout: Vertical Timeline */
        @media (max-width: 900px) {
          .timeline-line {
            top: 0;
            bottom: 0;
            left: 40px;
            width: 2px;
            height: 0; /* Vertical draw */
            right: auto;
          }
          
          @keyframes drawLine {
            0% { height: 0; }
            100% { height: 100%; }
          }
          
          .timeline-line-animate {
            animation: drawLine 1.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
          }

          .timeline-nodes {
            flex-direction: column;
            align-items: flex-start;
            gap: 48px;
          }

          .timeline-nodes > div {
            width: 100% !important;
          }

          .timeline-item {
            width: 100%;
            flex-direction: row;
            text-align: left;
            align-items: flex-start;
            padding-left: 0; /* Reset */
          }

          .timeline-icon-wrap {
            width: 60px;
            height: 60px;
            margin-bottom: 0;
            margin-right: 24px;
            flex-shrink: 0;
            /* Adjust positioning to align with vertical line */
            margin-left: 10px; /* 40px left for line, minus half icon width (30) */
          }
          
          .timeline-line {
             left: 40px; /* Center of a 60px icon offset by 10px = 10 + 30 = 40 */
          }

          .timeline-content {
            padding-top: 4px;
          }

          .timeline-content p {
            max-width: 100% !important;
            margin-left: 0 !important;
          }
          
          .timeline-item:hover {
            transform: translateX(10px) !important;
          }
        }
      `}</style>
    </section>
  );
};

export default TrustBadges;
