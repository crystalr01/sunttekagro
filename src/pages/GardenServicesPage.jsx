import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone, MessageCircle, Calendar, CheckCircle } from 'lucide-react';
import { services as defaultServices } from '../data/gardenServices';

const steps = [
  { step: '01', icon: '📱', title: 'Book Online', desc: 'Fill out our quick form or call us. Tell us about your space.' },
  { step: '02', icon: '🏠', title: 'Site Visit', desc: 'Our horticulturist visits your home and assesses the space.' },
  { step: '03', icon: '📐', title: 'Design Plan', desc: 'We create a custom plan with fertilizer recommendations and costs.' },
  { step: '04', icon: '🌿', title: 'Installation', desc: 'We execute the plan — your green paradise is ready!' }
];

const GardenServicesPage = () => {
  const [displayServices, setDisplayServices] = useState(defaultServices);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_services');
      if (saved) {
        setDisplayServices(JSON.parse(saved));
      }
    } catch {}
  }, []);

  return (
    <div>
      {/* Hero */}
      <section style={{ 
        width: '100%',
        minHeight: 'clamp(350px, 45vh, 500px)',
        padding: '40px 0',
        position: 'relative',
        background: '#0A1C12',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        overflow: 'hidden'
      }}>
        {/* Background Image */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'url(/images/services.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'bottom',
          opacity: 0.6,
          zIndex: 1
        }} />
        
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'left', color: '#FFF', padding: '0 24px 0 clamp(24px, 8vw, 120px)', maxWidth: 800 }}>
          <span style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', color: '#fff', padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, display: 'inline-block', marginBottom: 16, border: '1px solid rgba(255,255,255,0.2)' }}>
            🌿 Professional Garden Services
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 800, color: '#fff', marginBottom: 16, lineHeight: 1.1, textShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
            We'll Build Your Dream <span style={{ color: '#E8612C' }}>Garden.</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.1rem', maxWidth: 580, margin: '0 0 24px 0', lineHeight: 1.6, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
            From balconies to terraces — our certified horticulturists design, install, and maintain beautiful green spaces across India.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            <a href="https://wa.me/919607473939?text=Hi! I'd like to book a garden service." target="_blank" rel="noopener noreferrer" className="btn btn-primary" id="garden-services-whatsapp" style={{ padding: '12px 24px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageCircle size={18} /> Book on WhatsApp
            </a>
            <a href="tel:+919607473939" className="btn" style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-full)', padding: '12px 24px', fontWeight: 600, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Phone size={18} /> Call Us
            </a>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="section" style={{ background: 'var(--off-white)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 className="section-title">Our Services</h2>
            <p className="section-subtitle">Tailored solutions for every space and budget</p>
          </div>
          <div className="services-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'clamp(12px, 3vw, 24px)' }}>
            {displayServices.map((service, i) => (
              <div
                key={i}
                style={{ background: 'var(--white)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--border-light)', transition: 'all 0.25s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <img src={service.image} alt={service.name} style={{ width: '100%', height: 'clamp(120px, 30vw, 200px)', objectFit: 'cover' }} loading="lazy" />
                <div style={{ padding: 'clamp(16px, 3vw, 24px) clamp(16px, 3vw, 28px)' }}>
                  <div style={{ fontSize: '1.8rem', marginBottom: 10 }}>{service.icon}</div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1rem, 3vw, 1.2rem)', fontWeight: 700, marginBottom: 10, color: 'var(--text-dark)' }}>{service.name}</h3>
                  <p style={{ color: 'var(--text-medium)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 16 }}>{service.desc}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                    {service.features.map((f, j) => (
                      <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.76rem', color: 'var(--green-primary)', fontWeight: 500 }}>
                        <CheckCircle size={12} /> {f}
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    <span style={{ fontWeight: 800, color: 'var(--green-primary)', fontSize: 'clamp(0.85rem, 2vw, 0.95rem)' }}>{service.price}</span>
                    <a
                      href={`https://wa.me/919607473939?text=Hi! I'm interested in ${service.name}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                      style={{ padding: 'clamp(6px, 2vw, 8px) clamp(12px, 3vw, 16px)', fontSize: 'clamp(0.8rem, 2vw, 0.9rem)' }}
                    >
                      Book Now <ArrowRight size={14} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Simple, professional, and stress-free from start to finish</p>
          </div>
          <div style={{ display: 'grid', gap: 'clamp(12px, 3vw, 24px)' }} className="steps-grid">
            {steps.map((s, i) => (
              <div key={i} className="step-card" style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '16px', background: 'var(--white)', borderRadius: 'var(--radius-lg)' }}>
                <div style={{ width: 60, height: 60, background: 'var(--green-pale)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', flexShrink: 0 }}>
                  {s.icon}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--green-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>Step {s.step}</div>
                  <h3 style={{ fontWeight: 700, color: 'var(--text-dark)', marginBottom: 6 }}>{s.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.6, margin: 0 }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'var(--green-pale)', padding: 'clamp(48px, 6vw, 80px) 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 700, marginBottom: 16, color: 'var(--text-dark)' }}>
            Ready to transform your space? 🌿
          </h2>
          <p style={{ color: 'var(--text-medium)', marginBottom: 28, maxWidth: 480, margin: '0 auto 28px' }}>
            Get in touch today for a free consultation. Available in Mumbai, Pune, Delhi, and Bangalore.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="https://wa.me/919607473939" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg">
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
            <a href="tel:+919607473939" className="btn btn-secondary btn-lg">
              <Phone size={18} /> +91 96074 73939
            </a>
          </div>
        </div>
      </section>

      <style>{`
        .steps-grid { grid-template-columns: repeat(4, 1fr); }
        @media (max-width: 1024px) { .steps-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 640px) {
          .steps-grid { grid-template-columns: 1fr !important; }
          .services-grid {
            display: flex !important;
            overflow-x: auto !important;
            scroll-snap-type: x mandatory;
            padding-bottom: 8px;
            margin-left: -16px;
            margin-right: -16px;
            padding-left: 16px;
            padding-right: 16px;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }
          .services-grid::-webkit-scrollbar {
            display: none;
          }
          .services-grid > div {
            min-width: 85% !important;
            flex: 0 0 85%;
            scroll-snap-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default GardenServicesPage;
