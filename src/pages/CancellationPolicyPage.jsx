import { useEffect } from 'react';
import { Phone, Mail, XCircle, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 36 }}>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid #E8F5E9' }}>{title}</h2>
    <div style={{ color: '#374151', lineHeight: 1.85, fontSize: '0.97rem' }}>{children}</div>
  </div>
);

const CancellationPolicyPage = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <XCircle size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>Cancellation Policy</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          Changed your mind? We'll help you. Here's everything you need to know about cancelling your order. Last updated: September 2026.
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>

        {/* Window Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 48 }}>
          {[
            { icon: <CheckCircle size={22} color="#10523C" />, label: 'Before Processing', value: '100% Free', sub: 'Full refund, no questions asked', bg: '#F0FBF4', border: '#C8E6C9' },
            { icon: <Clock size={22} color="#E8612C" />, label: 'After Processing', value: 'Contact Us', sub: 'We will try our best to help', bg: '#FFF8F5', border: '#FDDCCC' },
            { icon: <XCircle size={22} color="#DC2626" />, label: 'After Shipping', value: 'Not Possible', sub: 'Refuse delivery to return instead', bg: '#FEF2F2', border: '#FECACA' },
          ].map((c, i) => (
            <div key={i} style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: 14, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ width: 44, height: 44, background: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{c.icon}</div>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0B3C2D', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{c.label}</div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#1A1A1A' }}>{c.value}</div>
                <div style={{ fontSize: '0.82rem', color: '#6B7280' }}>{c.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <Section title="1. Cancellation Before Order Processing">
          <p>Orders can be cancelled <strong>free of charge</strong> if the cancellation request is made before the order is processed and packed. This is typically within <strong>2–4 hours</strong> of placing the order for orders placed on business days.</p>
          <p style={{ marginTop: 12 }}>To cancel, contact us immediately via phone or email with your Order ID. A full refund will be initiated to your original payment method with no deductions.</p>
        </Section>

        <Section title="2. Cancellation After Processing (Before Shipping)">
          <p>Once an order has been packed and labelled for dispatch, cancellation may still be possible but is <strong>not guaranteed</strong>. If we are able to intercept the package before it is handed to the courier, we will process a full refund. If the package has already been handed over, the order is considered shipped and cannot be cancelled.</p>
          <p style={{ marginTop: 12 }}>In this scenario, you can still refuse delivery at the door — please see Section 4 below.</p>
        </Section>

        <Section title="3. Cancellation After Shipping">
          <p>Once an order has been shipped (i.e., a tracking number has been assigned), it <strong>cannot be cancelled</strong>. However, you have two options:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
            <div style={{ background: '#F0FBF4', border: '1px solid #C8E6C9', borderRadius: 12, padding: '16px 20px' }}>
              <div style={{ fontWeight: 700, color: '#0B3C2D', marginBottom: 6 }}>Option A — Refuse Delivery</div>
              <p style={{ margin: 0, color: '#374151', fontSize: '0.93rem', lineHeight: 1.65 }}>When the courier attempts delivery, simply refuse to accept the package. The courier will mark it as "RTO" (Return to Origin) and send it back to us. Once received by us, we will process a refund minus the two-way shipping cost (₹120–₹200 depending on your location).</p>
            </div>
            <div style={{ background: '#FFF8F5', border: '1px solid #FDDCCC', borderRadius: 12, padding: '16px 20px' }}>
              <div style={{ fontWeight: 700, color: '#B45309', marginBottom: 6 }}>Option B — Accept & Apply for Return</div>
              <p style={{ margin: 0, color: '#374151', fontSize: '0.93rem', lineHeight: 1.65 }}>If the product is unopened and in original condition, you may contact us within 7 days of delivery to request a return. Please refer to our <strong>Refund Policy</strong> for applicable conditions. Return shipping cost will be borne by the customer in change-of-mind scenarios.</p>
            </div>
          </div>
        </Section>

        <Section title="4. Cancellation of Bulk / Wholesale Orders">
          <p>For bulk orders (above ₹5,000), cancellations must be requested within <strong>12 hours</strong> of placing the order. Cancellations of bulk orders after this window may attract a <strong>5% cancellation fee</strong> to cover processing and packing costs already incurred.</p>
        </Section>

        <Section title="5. Sunttek's Right to Cancel">
          <p>Sunttek Agriculture Products reserves the right to cancel any order in the following circumstances:</p>
          <ul style={{ paddingLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['Product is out of stock or discontinued after your order was placed.',
              'Payment could not be verified or there is suspicion of fraudulent activity.',
              'Delivery to your pincode is not serviceable by our courier partners.',
              'Incorrect or incomplete address provided that cannot be verified.'].map((item, i) => (
              <li key={i} style={{ display: 'flex', gap: 10 }}>
                <AlertTriangle size={16} color="#E8612C" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 12 }}>In any of these cases, you will be notified and a full refund will be processed within 5–7 business days.</p>
        </Section>

        <Section title="6. How to Cancel Your Order">
          <p>Contact our team immediately with your Order ID to request a cancellation:</p>
          <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
            <a href="tel:+919372219396" style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#E8F5E9', color: '#0B3C2D', padding: '10px 20px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
              <Phone size={16} /> +91 9372219396
            </a>
            <a href="mailto:Sunttekindia@gmail.com" style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#E8F5E9', color: '#0B3C2D', padding: '10px 20px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
              <Mail size={16} /> Sunttekindia@gmail.com
            </a>
          </div>
          <p style={{ marginTop: 14, fontSize: '0.85rem', color: '#6B7280' }}>Our support team is available Monday–Saturday, 9:00 AM – 6:00 PM IST.</p>
        </Section>
      </div>
    </div>
  );
};

export default CancellationPolicyPage;
