import { useEffect } from 'react';
import { Phone, Mail, RotateCcw, XCircle, CheckCircle, AlertCircle, Clock } from 'lucide-react';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 36 }}>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid #E8F5E9' }}>{title}</h2>
    <div style={{ color: '#374151', lineHeight: 1.85, fontSize: '0.97rem' }}>{children}</div>
  </div>
);

const StatusBadge = ({ label, color, bg }) => (
  <span style={{ background: bg, color, padding: '3px 12px', borderRadius: 100, fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.03em' }}>{label}</span>
);

const RefundPolicyPage = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <RotateCcw size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>Refund Policy</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          We stand behind every product we sell. If something is wrong, we'll make it right. Last updated: September 2026.
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 48 }}>
          {[
            { icon: <Clock size={22} color="#10523C" />, title: 'Refund Window', value: '7 Days', sub: 'From date of delivery' },
            { icon: <RotateCcw size={22} color="#10523C" />, title: 'Refund Method', value: 'Original Payment', sub: 'Bank transfer for COD' },
            { icon: <CheckCircle size={22} color="#10523C" />, title: 'Processing Time', value: '5–7 Business Days', sub: 'After approval' },
          ].map((c, i) => (
            <div key={i} style={{ background: '#F0FBF4', border: '1px solid #C8E6C9', borderRadius: 14, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ width: 44, height: 44, background: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{c.icon}</div>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0B3C2D', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{c.title}</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1A1A1A' }}>{c.value}</div>
                <div style={{ fontSize: '0.82rem', color: '#6B7280' }}>{c.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <Section title="1. Our Refund Commitment">
          <p>At Sunttek Agriculture Products, we are committed to delivering high-quality, certified organic fertilizers. We take quality control seriously — every product that leaves our warehouse is inspected and properly sealed. However, we understand that issues can occasionally arise during transit or due to product defects, and we have a clear, fair refund process to address them.</p>
        </Section>

        <Section title="2. Eligible Refund Scenarios">
          <p style={{ marginBottom: 12 }}>Refunds are accepted in the following cases:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'ELIGIBLE', bg: '#E8F5E9', color: '#1B5E20', text: 'Product received is damaged, leaking, or physically defective.' },
              { label: 'ELIGIBLE', bg: '#E8F5E9', color: '#1B5E20', text: 'Wrong product delivered — you received a different product than what you ordered.' },
              { label: 'ELIGIBLE', bg: '#E8F5E9', color: '#1B5E20', text: 'Product received is expired or outside its stated shelf life.' },
              { label: 'ELIGIBLE', bg: '#E8F5E9', color: '#1B5E20', text: 'Missing items from your order — an ordered item was not included in the package.' },
              { label: 'NOT ELIGIBLE', bg: '#FEF2F2', color: '#991B1B', text: 'Product has been opened, used, or partially consumed.' },
              { label: 'NOT ELIGIBLE', bg: '#FEF2F2', color: '#991B1B', text: 'Refund request made after 7 days from the delivery date.' },
              { label: 'NOT ELIGIBLE', bg: '#FEF2F2', color: '#991B1B', text: 'Product performance dissatisfaction (fertilizer results depend on soil conditions, application method, crop type, and other factors beyond our control).' },
              { label: 'NOT ELIGIBLE', bg: '#FEF2F2', color: '#991B1B', text: 'Damage caused by improper storage by the customer after delivery.' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, background: '#fff', border: `1px solid ${item.label === 'ELIGIBLE' ? '#C8E6C9' : '#FECACA'}`, borderRadius: 10, padding: '12px 16px' }}>
                <StatusBadge label={item.label} color={item.color} bg={item.bg} />
                <span style={{ fontSize: '0.93rem', color: '#374151', lineHeight: 1.6 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="3. How to Request a Refund">
          <p>To initiate a refund, please follow these steps within 7 days of receiving your order:</p>
          <ol style={{ paddingLeft: 20, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              'Contact us via email at Sunttekindia@gmail.com or call +91 9372219396 with your Order ID.',
              'Describe the issue clearly and attach clear photographs of the damaged/incorrect product and the outer packaging.',
              'Our team will review your request and respond within 1–2 business days with a decision.',
              'If approved, we will initiate the refund to your original payment method. Do NOT return the product unless specifically instructed by our team.',
            ].map((step, i) => (
              <li key={i} style={{ display: 'flex', gap: 12 }}>
                <span style={{ width: 28, height: 28, background: '#0B3C2D', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.8rem', flexShrink: 0 }}>{i + 1}</span>
                <span style={{ lineHeight: 1.65, paddingTop: 3 }}>{step}</span>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="4. Refund Methods & Timeline">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
              <thead>
                <tr style={{ background: '#E8F5E9' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#0B3C2D' }}>Payment Method</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#0B3C2D' }}>Refund To</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#0B3C2D' }}>Processing Time</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Credit / Debit Card', 'Original card', '5–7 business days'],
                  ['UPI (GPay, PhonePe, etc.)', 'Original UPI ID', '2–3 business days'],
                  ['Net Banking', 'Original bank account', '5–7 business days'],
                  ['Cash on Delivery (COD)', 'Bank transfer (NEFT/IMPS)', '7–10 business days'],
                  ['Wallet / Store Credit', 'Sunttek Store Wallet', '1–2 business days'],
                ].map(([method, to, time], i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#F9FBF9', borderBottom: '1px solid #E8F0EC' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{method}</td>
                    <td style={{ padding: '12px 16px', color: '#374151' }}>{to}</td>
                    <td style={{ padding: '12px 16px', color: '#10523C', fontWeight: 700 }}>{time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 12, fontSize: '0.85rem', color: '#6B7280' }}>* Refund timelines depend on your bank or payment provider and are outside of Sunttek's control once initiated from our end.</p>
        </Section>

        <Section title="5. Replacement vs Refund">
          <p>In many cases, we prefer to offer a <strong>free replacement</strong> instead of a refund — this gets you the correct product faster. You can choose between a replacement or a refund when our team contacts you after reviewing your request. Both options are equally valid and respected.</p>
        </Section>

        <Section title="6. Contact for Refunds">
          <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
            <a href="tel:+919372219396" style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#E8F5E9', color: '#0B3C2D', padding: '10px 20px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
              <Phone size={16} /> +91 9372219396
            </a>
            <a href="mailto:Sunttekindia@gmail.com" style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#E8F5E9', color: '#0B3C2D', padding: '10px 20px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
              <Mail size={16} /> Sunttekindia@gmail.com
            </a>
          </div>
        </Section>
      </div>
    </div>
  );
};

export default RefundPolicyPage;
