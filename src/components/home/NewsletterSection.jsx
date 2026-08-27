import { useState } from 'react';
import { Mail, CheckCircle } from 'lucide-react';

const NewsletterSection = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      setEmail('');
    }
  };

  return (
    <section
      aria-label="Newsletter signup"
      style={{
        background: 'linear-gradient(135deg, var(--green-pale) 0%, #D6EDCF 100%)',
        padding: 'clamp(40px, 6vw, 70px) 0'
      }}
    >
      <div className="container">
        <div style={{ maxWidth: 580, margin: '0 auto', textAlign: 'center' }}>
          <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: 12 }}></span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12 }}>
            Get Weekly Fertilizer Care Tips
          </h2>
          <p style={{ color: 'var(--text-medium)', fontSize: '1rem', marginBottom: 28, lineHeight: 1.7 }}>
            Join 2,00,000+ fertilizer parents receiving expert gardening tips, exclusive deals, and seasonal care guides every week.
          </p>

          {submitted ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: 'var(--white)', borderRadius: 'var(--radius-full)', padding: '14px 28px', color: 'var(--green-primary)', fontWeight: 600, fontSize: '1rem', boxShadow: 'var(--shadow-md)' }}>
              <CheckCircle size={22} />
              You're in! Welcome to the Sunttekagro family 🌿
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 0, maxWidth: 480, margin: '0 auto', boxShadow: 'var(--shadow-md)', borderRadius: 'var(--radius-full)', overflow: 'hidden', border: '2px solid var(--green-primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', paddingLeft: 18, background: 'var(--white)' }}>
                <Mail size={18} color="var(--text-muted)" />
              </div>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                id="newsletter-email"
                aria-label="Email address for newsletter"
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  padding: '14px 16px',
                  fontSize: '0.9rem',
                  background: 'var(--white)',
                  color: 'var(--text-dark)'
                }}
              />
              <button
                type="submit"
                id="newsletter-submit"
                style={{
                  padding: '14px 24px',
                  background: 'var(--green-primary)',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.25s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--green-dark)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--green-primary)'}
              >
                Subscribe
              </button>
            </form>
          )}

          <p style={{ marginTop: 14, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            No spam ever. Unsubscribe anytime. 🔒
          </p>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
