import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gift, Briefcase, Leaf, Heart } from 'lucide-react';
import ProductCard from '../components/ui/ProductCard';
import { ProductSectionFull } from '../components/ui/ProductSection';
import { getProductsByCategory } from '../data/products';
const GiftingPage = () => {
  const [giftBundles, setGiftBundles] = useState([]);

  // Scroll to top on mount and fetch products
  useEffect(() => {
    window.scrollTo(0, 0);
    const giftingProducts = getProductsByCategory('gifting');
    setGiftBundles(giftingProducts);
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', overflowX: 'hidden' }}>
      <main style={{ flex: 1 }}>
        {/* 1. Hero Section */}
        <section style={{ 
          height: 'clamp(500px, 70vh, 800px)',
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
            backgroundImage: 'url(/images/gift.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.6,
            zIndex: 1
          }} />
          
          <div style={{ position: 'relative', zIndex: 2, textAlign: 'left', color: '#FFF', padding: '0 clamp(16px, 4vw, 120px)', maxWidth: 800 }}>
            <span style={{ display: 'inline-block', padding: '6px 16px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', borderRadius: 100, fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 24, border: '1px solid rgba(255,255,255,0.2)' }}>
              Sunttek Agriculture products Gifting
            </span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 6vw, 5rem)', margin: '0 0 24px 0', lineHeight: 1.1, letterSpacing: '-0.02em', textShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
              Give the Gift<br/><i style={{ color: '#E8612C', fontStyle: 'normal' }}>of Green.</i>
            </h1>
            <p style={{ fontSize: '1.2rem', lineHeight: 1.6, color: '#E2E8F0', marginBottom: 40, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Whether it's a small token of appreciation or a grand corporate gesture, live fertilizers make for memorable, sustainable, and growing gifts.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'flex-start', flexWrap: 'wrap' }}>
              <button style={{ padding: '16px 32px', background: '#E8612C', color: '#FFF', border: 'none', borderRadius: 100, fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', transition: 'background 0.2s', display: 'flex', alignItems: 'center', gap: 8 }}>
                Shop Gifts <ArrowRight size={20} />
              </button>
              <button style={{ padding: '16px 32px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', color: '#FFF', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 100, fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', transition: 'background 0.2s' }}>
                Corporate Bulk Orders
              </button>
            </div>
          </div>
        </section>

        {/* 2. Shop by Occasion */}
        <section style={{ 
          position: 'relative',
          padding: 'clamp(32px, 4vw, 48px) 0', 
          background: '#FAFAFA' 
        }}>
          <div style={{ width: '100%', padding: '0 var(--container-padding)' }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 6vw, 3rem)', color: '#1A1A1A', marginBottom: 12, letterSpacing: '-0.02em' }}>
                Gifts for Every Occasion
              </h2>
              <p style={{ fontSize: '1.1rem', color: '#666', maxWidth: 600, margin: '0 auto' }}>
                Find the perfect green companion for the special moments in life.
              </p>
            </div>

            <div className="trust-4col-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'clamp(16px, 3vw, 32px)' }}>
              {/* Card 1 */}
              <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', aspectRatio: '4/5', cursor: 'pointer', group: 'true' }}>
                <img src="https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=800&auto=format&fit=crop" alt="Anniversary" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 50%)' }} />
                <div style={{ position: 'absolute', bottom: 'clamp(16px, 4vw, 32px)', left: 'clamp(16px, 4vw, 32px)', color: '#FFF' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}><Heart size={20} color="#E8612C" /></div>
                  <h3 style={{ fontSize: 'clamp(1.2rem, 4vw, 1.8rem)', margin: 0, fontWeight: 700 }}>Anniversary</h3>
                </div>
              </div>
              
              {/* Card 2 */}
              <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', aspectRatio: '4/5', cursor: 'pointer' }}>
                <img src="https://images.unsplash.com/photo-1577083165350-13f5c165eb3d?q=80&w=800&auto=format&fit=crop" alt="Birthday" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 50%)' }} />
                <div style={{ position: 'absolute', bottom: 'clamp(16px, 4vw, 32px)', left: 'clamp(16px, 4vw, 32px)', color: '#FFF' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}><Gift size={20} color="#E8612C" /></div>
                  <h3 style={{ fontSize: 'clamp(1.2rem, 4vw, 1.8rem)', margin: 0, fontWeight: 700 }}>Birthday</h3>
                </div>
              </div>

              {/* Card 3 */}
              <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', aspectRatio: '4/5', cursor: 'pointer' }}>
                <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop" alt="Housewarming" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 50%)' }} />
                <div style={{ position: 'absolute', bottom: 'clamp(16px, 4vw, 32px)', left: 'clamp(16px, 4vw, 32px)', color: '#FFF' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}><Leaf size={20} color="#E8612C" /></div>
                  <h3 style={{ fontSize: 'clamp(1.2rem, 4vw, 1.8rem)', margin: 0, fontWeight: 700 }}>Housewarming</h3>
                </div>
              </div>

              {/* Card 4 */}
              <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', aspectRatio: '4/5', cursor: 'pointer' }}>
                <img src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=800&auto=format&fit=crop" alt="Corporate" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 50%)' }} />
                <div style={{ position: 'absolute', bottom: 'clamp(16px, 4vw, 32px)', left: 'clamp(16px, 4vw, 32px)', color: '#FFF' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}><Briefcase size={20} color="#E8612C" /></div>
                  <h3 style={{ fontSize: 'clamp(1.2rem, 4vw, 1.8rem)', margin: 0, fontWeight: 700 }}>Corporate</h3>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Featured Gift Bundles */}
        <ProductSectionFull
          title="Curated Gift Bundles"
          subtitle="Handpicked combinations ready to bring joy."
          products={giftBundles}
        />

        {/* 4. Why Gift Fertilizers */}
        <section style={{ 
          position: 'relative',
          padding: '0', 
          background: '#08170F',
          color: '#FFF'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', minHeight: 600 }}>
            {/* Image */}
            <div style={{ position: 'relative', minHeight: '300px' }}>
              <img src="https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=1200&auto=format&fit=crop" alt="Gifting fertilizers" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            
            {/* Content */}
            <div style={{ padding: 'clamp(40px, 8vw, 120px) clamp(16px, 6vw, 100px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 4rem)', margin: '0 0 32px 0', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                Why Gift Fertilizers?
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 700, margin: '0 0 12px 0', color: '#E8612C' }}>1. They grow with time</h3>
                  <p style={{ fontSize: '1.1rem', color: '#A0B3A8', lineHeight: 1.6, margin: 0 }}>Unlike traditional gifts that fade or get tucked away, fertilizers grow more beautiful and meaningful with every passing year.</p>
                </div>
                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 700, margin: '0 0 12px 0', color: '#E8612C' }}>2. Eco-friendly & Sustainable</h3>
                  <p style={{ fontSize: '1.1rem', color: '#A0B3A8', lineHeight: 1.6, margin: 0 }}>Gift something that gives back to the earth. Fertilizers purify the air and contribute to a greener planet.</p>
                </div>
                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 700, margin: '0 0 12px 0', color: '#E8612C' }}>3. Boosts mental well-being</h3>
                  <p style={{ fontSize: '1.1rem', color: '#A0B3A8', lineHeight: 1.6, margin: 0 }}>Studies show that tending to fertilizers reduces stress and boosts creativity and happiness.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Corporate Inquiry Block */}
        <section style={{ 
          position: 'relative',
          padding: 'clamp(80px, 10vw, 120px) 0', 
          background: '#FFF' 
        }}>
          <div style={{ width: '100%', padding: '0 clamp(16px, 4vw, 64px)', display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: '#F8F9FA', borderRadius: 32, padding: 'clamp(32px, 6vw, 80px) clamp(16px, 4vw, 48px)', width: '100%', maxWidth: 1000, textAlign: 'center', border: '1px solid #E2E8F0' }}>
              <Briefcase size={48} color="#10523C" style={{ marginBottom: 24 }} />
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', margin: '0 0 24px 0', color: '#1A1A1A', letterSpacing: '-0.02em' }}>
                Corporate & Bulk Gifting
              </h2>
              <p style={{ fontSize: '1.2rem', color: '#666', lineHeight: 1.6, maxWidth: 600, margin: '0 auto 40px auto' }}>
                Looking to gift fertilizers to your employees or clients? We offer customized green gifting solutions, branded pots, and seamless pan-India delivery.
              </p>
              <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
                <button style={{ padding: '16px 40px', background: '#10523C', color: '#FFF', border: 'none', borderRadius: 100, fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', transition: 'background 0.2s' }}>
                  Request a Quote
                </button>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
};

export default GiftingPage;
