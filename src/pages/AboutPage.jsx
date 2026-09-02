import { Link } from 'react-router-dom';
import Testimonials from '../components/home/Testimonials';
import { ShieldCheck, FlaskConical, Leaf, Target, Users, MapPin } from 'lucide-react';

const AboutPage = () => (
  <div>
    {/* Hero */}
    <div className="about-hero">
      <div className="container">
        <h1>Our Story</h1>
        <p>Sunttek Agriculture Products is a leading Sangli-based multinational agriculture company developing innovative fertilizers and biostimulants.</p>
      </div>
    </div>

    {/* Story Section */}
    <section className="section" style={{ background: 'var(--white)' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem,3vw,2.2rem)', fontWeight: 700, marginBottom: 20 }}>
              "Result Oriented Products for Farmers"
            </h2>
            <p style={{ color: 'var(--text-medium)', lineHeight: 1.8, marginBottom: 16, fontSize: '0.95rem' }}>
              Sunttek agriculture products is leading Sangli Based multinational agriculture company founded in 2019 by Mr.Subhash Patil. It develops, manufactures, and markets a diverse range of products including fertilizers, biostimilant and PGR products. We are importer and exporter of agriculture products. we have current work operation in Maharashtra and Karantaka.
            </p>
            <p style={{ color: 'var(--text-medium)', lineHeight: 1.8, marginBottom: 16, fontSize: '0.95rem' }}>
              We are pioneer in organic fertilizers. We have almost 150 + product license of irrespective area. We are leading manufaturer in fertilizer and PGR products. Sunttek agriculture products is always gives result oriented products to farmers.
            </p>
            <p style={{ color: 'var(--text-medium)', lineHeight: 1.8, marginBottom: 28, fontSize: '0.95rem' }}>
              Sunttek Agriculture Products company having so many flagship products. Greeno Meall is one of the number one flagship product of the company. Greeno meall is leading brand and best fish meall fertilizer in an Indian market. We never compromise on our quality products. Company having strong vision about innovative products. We always try to give best and innovative products.
            </p>
            <Link to="/collections/fertilizers" className="btn btn-primary btn-lg">
              Start Your Garden
            </Link>
          </div>
          <img
            src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=600&h=450&fit=crop"
            alt="Sunttekagro AGRO"
            style={{ 
              borderRadius: 'var(--radius-xl)', 
              width: '100%',
              opacity: 0,
              animation: 'slideInRight 0.8s cubic-bezier(0.25, 1, 0.5, 1) forwards'
            }}
          />
        </div>
      </div>
    </section>

    {/* Stats */}
    <section className="section" style={{ background: 'var(--green-primary)', padding: '24px 0' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', textAlign: 'center' }}>
          {[
            { value: '150+', label: 'Product Licenses' },
            { value: '2', label: 'States (MH & KA)' },
            { value: '#1', label: 'Flagship: Greeno Meall' },
            { value: '2019', label: 'Founded in Sangli' },
          ].map((stat, i) => (
            <div key={i} style={{ padding: '8px 0', position: 'relative' }}>
              <div style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 900, color: 'var(--white)', lineHeight: 1, marginBottom: 4, fontFamily: 'var(--font-display)' }}>{stat.value}</div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.8)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
              {i !== 3 && <div style={{ position: 'absolute', right: '-8px', top: '15%', bottom: '15%', width: 1, background: 'rgba(255,255,255,0.2)' }} className="hide-mobile" />}
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Values */}
    <section className="section" style={{ background: '#FAFAFA', padding: '50px 0', position: 'relative', overflow: 'hidden' }}>
      {/* Decorative background elements */}
      <div style={{ position: 'absolute', top: '-10%', left: '-5%', width: '30%', height: '50%', background: 'radial-gradient(circle, rgba(232,97,44,0.05) 0%, rgba(250,250,250,0) 70%)', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '-10%', right: '-5%', width: '40%', height: '60%', background: 'radial-gradient(circle, rgba(11,60,45,0.05) 0%, rgba(250,250,250,0) 70%)', zIndex: 0 }} />
      
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32, textAlign: 'center' }}>
          <span style={{ color: '#E8612C', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '0.85rem', marginBottom: 12 }}>Our Principles</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#0B3C2D', margin: 0, fontWeight: 800, letterSpacing: '-0.02em' }}>What We Stand For</h2>
          <p style={{ color: '#64748B', maxWidth: 600, marginTop: 16, fontSize: '1.05rem', lineHeight: 1.6 }}>
            Committed to empowering farmers with high-quality, innovative agricultural solutions that deliver guaranteed results.
          </p>
        </div>
        
        <div className="principles-grid">
          {[
            { 
              icon: <ShieldCheck size={24} />, 
              title: 'Premium Quality', 
              desc: 'Every batch of our organic fertilizers and biostimulants undergoes rigorous testing to ensure maximum efficacy and safety for your crops.' 
            },
            { 
              icon: <FlaskConical size={24} />, 
              title: 'Innovative Formulas', 
              desc: 'We continuously research and develop advanced PGR products and specialized fertilizers to improve crop yields and overall soil health.' 
            },
            { 
              icon: <Leaf size={24} />, 
              title: 'Sustainable Agriculture', 
              desc: 'Our organic solutions, like Greeno Meall, are meticulously designed to nourish the earth, promoting long-term soil fertility and environmental balance.' 
            },
            { 
              icon: <Target size={24} />, 
              title: 'Result-Oriented', 
              desc: "We don't just sell fertilizers; we deliver guaranteed results. Our products are formulated to ensure farmers see a visible difference in their harvest." 
            },
            { 
              icon: <Users size={24} />, 
              title: 'Farmer First', 
              desc: 'We stand by our farming community. Our agricultural experts provide dedicated support to help you choose the right nutrition for your specific crops.' 
            },
            { 
              icon: <MapPin size={24} />, 
              title: 'Extensive Reach', 
              desc: 'With operations across Maharashtra and Karnataka and over 150+ product licenses, we ensure our top-tier agricultural products are always within your reach.' 
            },
          ].map((v, i) => (
            <div key={i} className="principle-card" style={{ animationDelay: `${i * 0.15}s` }}>
              <div className="principle-icon-wrapper">
                {v.icon}
              </div>
              <h3 style={{ fontWeight: 800, marginBottom: 8, color: '#0B3C2D', fontSize: '1.1rem', position: 'relative', zIndex: 2 }}>{v.title}</h3>
              <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.5, margin: 0, flex: 1, position: 'relative', zIndex: 2 }}>{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <Testimonials />

    <style>{`
      @keyframes slideInRight {
        0% { opacity: 0; transform: translateX(50px); }
        100% { opacity: 1; transform: translateX(0); }
      }
      @keyframes revealUp {
        0% { opacity: 0; transform: translateY(30px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      .principle-card {
        background: #ffffff;
        border-radius: 16px;
        padding: 20px 24px;
        box-shadow: 0 4px 24px rgba(0,0,0,0.03);
        border: 1px solid rgba(0,0,0,0.04);
        display: flex;
        flex-direction: column;
        height: 100%;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        overflow: hidden;
        opacity: 0;
        animation: revealUp 0.6s ease-out forwards;
      }
      .principle-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 24px rgba(11, 60, 45, 0.08);
        border-color: rgba(232, 97, 44, 0.3);
      }
      .principle-icon-wrapper {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: rgba(11, 60, 45, 0.05);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 16px;
        color: #0B3C2D;
        transition: all 0.3s ease;
      }
      .principle-card:hover .principle-icon-wrapper {
        background: #E8612C;
        color: #ffffff;
        transform: scale(1.05) rotate(5deg);
      }
      .principles-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
      }
      @media (max-width: 992px) {
        .principles-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 768px) {
        .principles-grid {
          grid-template-columns: 1fr;
        }
      }
    `}</style>
  </div>
);

export default AboutPage;
