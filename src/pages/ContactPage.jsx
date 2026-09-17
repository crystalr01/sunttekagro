import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, ArrowRight } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';

const ContactPage = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    try {
      const existing = JSON.parse(localStorage.getItem('Sunttekagro_admin_messages')) || [];
      const newMessage = {
        id: Date.now(),
        ...formData,
        date: new Date().toLocaleDateString(),
        status: 'UNREAD'
      };
      localStorage.setItem('Sunttekagro_admin_messages', JSON.stringify([newMessage, ...existing]));
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      console.error('Failed to send message', err);
    }
  };

  return (
    <>
      <main className="contact-container">
        
        {/* Left Side: Visual & Info */}
        <div className="contact-left">
          <div className="contact-left-content">
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, color: '#0B3C2D', lineHeight: 1.1, marginBottom: 16 }}>
              {t('contactPage.heroTitle', "Let's grow something beautiful.")}
            </h1>
            <p style={{ fontSize: '1rem', color: 'rgba(11,60,45,0.9)', marginBottom: 32, lineHeight: 1.5, maxWidth: 400 }}>
              {t('contactPage.heroSubtitle', 'Whether you have a question about a fertilizer, need care advice, or want to partner with us, our botanical experts are here for you.')}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 48, height: 48, background: 'rgba(11,60,45,0.06)', backdropFilter: 'blur(10px)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Phone size={20} color="#0B3C2D" />
                </div>
                <div>
                  <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'rgba(11,60,45,0.7)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>{t('contactPage.callUs', 'Call Us Directly')}</p>
                  <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0B3C2D' }}>+91 9372219396</p>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 48, height: 48, background: 'rgba(11,60,45,0.06)', backdropFilter: 'blur(10px)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Mail size={20} color="#0B3C2D" />
                </div>
                <div>
                  <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'rgba(11,60,45,0.7)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>{t('contactPage.emailSupport', 'Email Support')}</p>
                  <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0B3C2D' }}>Sunttekindia@gmail.com</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 48, height: 48, background: 'rgba(11,60,45,0.06)', backdropFilter: 'blur(10px)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <MapPin size={20} color="#0B3C2D" />
                </div>
                <div>
                  <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'rgba(11,60,45,0.7)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>{t('contactPage.headquarters', 'Headquarters')}</p>
                  <p style={{ margin: 0, fontSize: '1rem', fontWeight: 500, color: '#0B3C2D', lineHeight: 1.5, whiteSpace: 'pre-line' }}>{t('contactPage.hqAddress', 'SUNTTEK AGRICULTURE PRODUCTS\nSankalp Enclave, Shop No-7,\n100 footi Road, Visharambhag Sangli')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="contact-right">
          <div className="contact-form-wrapper">
            
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 6 }}>{t('contactPage.sendMessage', 'Send a Message')}</h2>
              <p style={{ color: '#64748B', fontSize: '0.9rem' }}>{t('contactPage.formSubtitle', "Fill out the form below and we'll be in touch shortly.")}</p>
            </div>

            {submitted ? (
              <div className="success-message">
                <CheckCircle size={56} color="var(--green-primary)" style={{ margin: '0 auto 20px' }} />
                <h3 style={{ fontSize: '1.5rem', color: '#0B3C2D', marginBottom: 12, fontWeight: 800 }}>{t('contactPage.messageReceived', 'Message Received!')}</h3>
                <p style={{ color: '#475569', fontSize: '1rem', margin: '0 0 32px 0', lineHeight: 1.6 }}>{t('contactPage.successDesc', 'Thank you for reaching out to Sunttek Agriculture products. Our team will review your inquiry and get back to you within 24 hours.')}</p>
                <button onClick={() => setSubmitted(false)} className="reset-btn">
                  {t('contactPage.sendAnother', 'Send Another Message')} <ArrowRight size={14} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t('contactPage.fullName', 'Full Name')} <span style={{ color: 'red' }}>*</span></label>
                    <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder={t('contactPage.placeholderName', 'Jane Doe')} />
                  </div>
                  <div className="form-group">
                    <label>{t('contactPage.emailAddress', 'Email Address')} <span style={{ color: 'red' }}>*</span></label>
                    <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder={t('contactPage.placeholderEmail', 'jane@example.com')} />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>{t('contactPage.subject', 'Subject (Optional)')}</label>
                  <input type="text" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} placeholder={t('contactPage.placeholderSubject', 'e.g. Order #12345 Inquiry')} />
                </div>
                
                <div className="form-group">
                  <label>{t('contactPage.yourMessage', 'Your Message')} <span style={{ color: 'red' }}>*</span></label>
                  <textarea required value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} rows={3} placeholder={t('contactPage.placeholderMessage', 'How can we help you today?')} />
                </div>
                
                <button type="submit" className="premium-submit-btn">
                  {t('contactPage.submitBtn', 'Send Message')} <Send size={16} />
                </button>
              </form>
            )}
            
          </div>
        </div>

      </main>

      <style>{`
        .contact-container {
          display: flex;
          background: #fff;
          width: 100vw;
          position: relative;
          left: 50%;
          right: 50%;
          margin-left: -50vw;
          margin-right: -50vw;
          background: url('/images/offers.png') center/cover no-repeat;
        }

        .contact-left {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
          padding: 60px 6vw;
          min-height: 500px;
        }

        .contact-left-content {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 600px;
        }

        .contact-right {
          flex: 1.1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 30px 4vw;
          /* background: #FAF7F2; Removed to show image */
        }

        .contact-form-wrapper {
          width: 100%;
          max-width: 580px;
          background: #fff;
          padding: 28px 32px;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.03);
        }

        .form-row {
          display: flex;
          gap: 12px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }

        .form-group label {
          font-size: 0.85rem;
          font-weight: 700;
          color: #1E293B;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .form-group input, .form-group textarea {
          width: 100%;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1px solid #E2E8F0;
          background: #F8FAFC;
          outline: none;
          font-size: 0.95rem;
          color: #0F172A;
          transition: all 0.2s ease;
          font-family: inherit;
        }

        .form-group input:focus, .form-group textarea:focus {
          border-color: var(--green-primary);
          background: #fff;
          box-shadow: 0 0 0 4px var(--green-pale);
        }
        
        .form-group textarea {
          resize: vertical;
        }

        .premium-submit-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: var(--green-primary);
          color: #fff;
          border: none;
          padding: 14px;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 700;
          cursor: pointer;
          margin-top: 8px;
          transition: all 0.3s ease;
          box-shadow: 0 10px 20px rgba(11,60,45,0.1);
        }

        .premium-submit-btn:hover {
          background: #092e22;
          transform: translateY(-2px);
          box-shadow: 0 15px 35px rgba(11,60,45,0.25);
        }

        .success-message {
          text-align: center;
          padding: 60px 40px;
          background: var(--green-pale);
          border-radius: 20px;
          border: 1px solid #E8F0EC;
        }

        .reset-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #fff;
          border: 2px solid var(--green-primary);
          color: var(--green-primary);
          padding: 12px 24px;
          border-radius: 30px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .reset-btn:hover {
          background: var(--green-primary);
          color: #fff;
        }

        @media (max-width: 900px) {
          .contact-container {
            flex-direction: column-reverse;
            left: 0;
            right: 0;
            margin-left: 0;
            margin-right: 0;
            width: 100%;
          }
          .form-row {
            flex-direction: column;
          }
          .contact-left {
            min-height: auto;
            padding: 64px 24px;
          }
          .contact-right {
            padding: 40px 20px;
          }
          .contact-form-wrapper {
            padding: 32px 24px;
          }
        }
      `}</style>
    </>
  );
};

export default ContactPage;
