import { useState } from 'react';
import { Send, CheckCircle, ArrowRight } from 'lucide-react';

const CorporateGiftingPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', company: '', email: '', qty: '50-100', msg: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ background: 'var(--off-white)', minHeight: '80vh' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, var(--green-primary) 0%, var(--green-dark) 100%)', padding: 'clamp(60px, 8vw, 100px) 0', color: '#fff', textAlign: 'center' }}>
        <div className="container">
          <span style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '6px 18px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600, display: 'inline-block', marginBottom: 16 }}>
            🎁 Corporate & Festive Gifting
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 700, marginBottom: 16 }}>
            Eco-Friendly Corporate Fertilizer Hampers
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.85)', maxWidth: 580, margin: '0 auto' }}>
            Custom branded pots, personalized cards, GST invoicing, and nationwide delivery for Diwali, employee onboarding, and events.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: 'clamp(32px, 5vw, 64px) var(--container-padding)' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', background: 'var(--white)', padding: 'clamp(28px, 4vw, 44px)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-light)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 8, textAlign: 'center' }}>
            Request Corporate Inquiry
          </h2>
          <p style={{ color: 'var(--text-light)', fontSize: '0.88rem', textAlign: 'center', marginBottom: 28 }}>
            Our corporate team will respond within 2 hours with customized catalog & pricing.
          </p>

          {submitted ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}></div>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--green-primary)', fontWeight: 700, marginBottom: 8 }}>
                Inquiry Received!
              </h3>
              <p style={{ color: 'var(--text-medium)', fontSize: '0.9rem', marginBottom: 20 }}>
                Thank you! Our dedicated corporate account manager will contact you shortly.
              </p>
              <button className="btn btn-primary" onClick={() => setSubmitted(false)}>
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="corp-name">Full Name</label>
                <input id="corp-name" type="text" className="form-input" placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="corp-company">Company Name</label>
                <input id="corp-company" type="text" className="form-input" placeholder="Company / Organization" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="corp-email">Work Email</label>
                <input id="corp-email" type="email" className="form-input" placeholder="name@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Estimated Quantity</label>
                <select className="sort-select" style={{ width: '100%' }} value={form.qty} onChange={e => setForm({ ...form, qty: e.target.value })}>
                  <option value="20-50">20 – 50 Units</option>
                  <option value="50-100">50 – 100 Units</option>
                  <option value="100-500">100 – 500 Units</option>
                  <option value="500+">500+ Units (Bulk Pricing)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="corp-msg">Requirements / Event Date</label>
                <textarea id="corp-msg" className="form-input" rows={3} placeholder="Tell us about your event, preferred fertilizers, branding logo printing..." value={form.msg} onChange={e => setForm({ ...form, msg: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} id="corp-submit-btn">
                <Send size={18} /> Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CorporateGiftingPage;
