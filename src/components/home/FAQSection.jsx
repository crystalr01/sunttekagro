import { useState } from 'react';
import { Plus, Mail, CheckCircle } from 'lucide-react';
import { apiFetch } from '../../api/axios';
import { useTranslation } from '../../context/LanguageContext';

const getFaqs = (t) => [
  {
    q: t('faqSection.faq1Q', 'How often should I use fertilizer?'),
    a: t('faqSection.faq1A', "It depends on the type of fertilizer and the crop. Generally, water-soluble fertilizers are used every 2-4 weeks during the growing season, while slow-release granular options can last 3-6 months. Always check the instructions on the package.")
  },
  {
    q: t('faqSection.faq2Q', 'Are your fertilizers safe for pets and livestock?'),
    a: t('faqSection.faq2A', "Our organic fertilizers are 100% natural and generally safe. However, we recommend keeping all fertilizers out of reach of children and animals, and always watering the soil thoroughly after application.")
  },
  {
    q: t('faqSection.faq3Q', 'What is the difference between organic and synthetic fertilizers?'),
    a: t('faqSection.faq3A', "Organic fertilizers release nutrients slowly as they break down, improving soil structure over time. Synthetic fertilizers provide an immediate nutrient boost but can degrade soil health and harm beneficial microbes if overused.")
  },
  {
    q: t('faqSection.faq4Q', 'Can I use the same fertilizer for all my crops?'),
    a: t('faqSection.faq4A', "While an all-purpose balanced fertilizer works well for many crops, some crops benefit greatly from specialized formulas tailored to their specific needs.")
  },
  {
    q: t('faqSection.faq5Q', 'How should I store organic fertilizers?'),
    a: t('faqSection.faq5A', "Store your fertilizers in a cool, dry place away from direct sunlight and moisture. Ensure the bags or containers are tightly sealed to maintain their effectiveness and prevent clumping.")
  }
];

const FAQSection = () => {
  const { t } = useTranslation();
  const faqs = getFaqs(t);
  const [openIndex, setOpenIndex] = useState(null);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    
    setLoading(true);
    setError('');

    try {
      await apiFetch('/subscribers', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSubmitted(true);
      setEmail('');
    } catch (err) {
      console.error('Failed to subscribe:', err);
      setError('Something went wrong. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="faq" style={{ 
      width: '100vw',
      position: 'relative',
      left: '50%',
      right: '50%',
      marginLeft: '-50vw',
      marginRight: '-50vw',
      padding: 'clamp(32px, 5vw, 64px) 0 clamp(8px, 1vw, 16px) 0', 
      background: '#FFF' 
    }} aria-label="Support and Newsletter">
      <div style={{ width: '100%', padding: '0 clamp(24px, 4vw, 64px)' }}>
        
        <div className="support-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 'clamp(40px, 6vw, 80px)', alignItems: 'flex-start' }}>
          
          {/* Left: Premium Newsletter Card */}
          <div style={{
            background: '#0A1C12',
            borderRadius: 24,
            padding: 'clamp(40px, 5vw, 48px)',
            color: '#FFF',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 24px 48px rgba(0,0,0,0.06)'
          }}>
            {/* Soft glow background */}
            <div style={{ position: 'absolute', top: 0, right: 0, width: '100%', height: '100%', background: 'radial-gradient(circle at top right, rgba(232, 97, 44, 0.15) 0%, transparent 60%)', zIndex: 0 }} />
            
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 3vw, 2.5rem)', margin: '0 0 16px 0', lineHeight: 1.15, letterSpacing: '-0.02em', whiteSpace: 'pre-line' }}>
                {t('faqSection.joinCommunity', 'Join the\nCommunity.')}
              </h2>
              <p style={{ color: '#A0B3A8', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: 32 }}>
                {t('faqSection.newsletterDesc', 'Get weekly expert fertilizer care tips, exclusive deals, and seasonal guides delivered straight to your inbox.')}
              </p>

              {submitted ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 16, padding: '16px 20px', color: '#FFF', fontWeight: 600 }}>
                  <CheckCircle size={24} color="#FFB800" />
                  {t('faqSection.subscribedSuccess', "You're in! Welcome to the Sunttekagro family.")}
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} color="#8A9E92" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="email"
                      placeholder={t('newsletter.placeholder', 'Enter your email address')}
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 12,
                        padding: '16px 16px 16px 44px',
                        color: '#FFF',
                        fontSize: '1rem',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '16px',
                      background: loading ? '#8A9E92' : '#E8612C',
                      color: '#FFF',
                      border: 'none',
                      borderRadius: 12,
                      fontWeight: 800,
                      fontSize: '1rem',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={e => { if(!loading) e.currentTarget.style.background = '#d95321' }}
                    onMouseLeave={e => { if(!loading) e.currentTarget.style.background = '#E8612C' }}
                  >
                    {loading ? t('faqSection.subscribing', 'Subscribing...') : t('faqSection.subscribeBtn', 'Subscribe')}
                  </button>
                  {error && <p style={{ fontSize: '0.8rem', color: '#ff4d4f', textAlign: 'center', margin: '4px 0 0 0' }}>{error}</p>}
                  <p style={{ fontSize: '0.8rem', color: '#6A7D72', textAlign: 'center', margin: '8px 0 0 0' }}>
                    {t('faqSection.noSpam', 'No spam ever. Unsubscribe anytime.')}
                  </p>
                </form>
              )}
            </div>
          </div>

          {/* Right: FAQ Accordion */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', margin: '0 0 4px 0', color: '#1A1A1A', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                {t('faqSection.badge', 'Frequently Asked')}<br/>{t('faqSection.title', 'Questions.')}
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {faqs.map((faq, i) => (
                <div key={i} style={{ borderBottom: '1px solid #E4EBE7' }}>
                  <button
                    onClick={() => setOpenIndex(openIndex === i ? null : i)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'none',
                      border: 'none',
                      padding: '16px 0',
                      cursor: 'pointer',
                      textAlign: 'left',
                      color: openIndex === i ? '#10523C' : '#1A1A1A',
                    }}
                  >
                    <span style={{ fontSize: '1rem', fontWeight: 700, paddingRight: 24 }}>{faq.q}</span>
                    <span style={{ 
                      display: 'flex', alignItems: 'center', justifyContent: 'center', 
                      width: 28, height: 28, borderRadius: '50%', 
                      background: openIndex === i ? '#10523C' : '#F4F7F5',
                      color: openIndex === i ? '#FFF' : '#10523C',
                      transition: 'all 0.3s ease',
                      transform: openIndex === i ? 'rotate(45deg)' : 'rotate(0)'
                    }}>
                      <Plus size={16} strokeWidth={2.5} />
                    </span>
                  </button>
                  <div style={{ 
                    maxHeight: openIndex === i ? 200 : 0, 
                    overflow: 'hidden', 
                    transition: 'max-height 0.3s ease-in-out'
                  }}>
                    <p style={{ margin: '0 0 16px 0', fontSize: '0.95rem', color: '#666', lineHeight: 1.5, paddingRight: 40 }}>
                      {faq.a}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
      <style>{`
        @media (max-width: 992px) {
          .support-grid {
            grid-template-columns: 1fr !important;
            gap: 48px !important;
          }
        }
      `}</style>
    </section>
  );
};

export default FAQSection;
