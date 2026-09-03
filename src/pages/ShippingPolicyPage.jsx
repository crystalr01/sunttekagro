import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Truck, Clock, MapPin, AlertCircle, CheckCircle, Package, Phone, Mail } from 'lucide-react';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 36 }}>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid #E8F5E9' }}>{title}</h2>
    <div style={{ color: '#374151', lineHeight: 1.85, fontSize: '0.97rem' }}>{children}</div>
  </div>
);

const InfoCard = ({ icon, title, value, sub }) => (
  <div style={{ background: '#F0FBF4', border: '1px solid #C8E6C9', borderRadius: 14, padding: '20px 24px', display: 'flex', alignItems: 'flex-start', gap: 16 }}>
    <div style={{ width: 44, height: 44, background: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      {icon}
    </div>
    <div>
      <div style={{ fontWeight: 700, color: '#0B3C2D', fontSize: '0.85rem', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 2 }}>{title}</div>
      <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1A1A1A' }}>{value}</div>
      {sub && <div style={{ fontSize: '0.82rem', color: '#6B7280', marginTop: 2 }}>{sub}</div>}
    </div>
  </div>
);

const ShippingPolicyPage = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <Truck size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>Shipping Policy</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          Fast, safe, and reliable delivery of organic fertilizers across India. Last updated: September 2026.
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>
        {/* Quick Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 48 }}>
          <InfoCard icon={<Clock size={22} color="#10523C" />} title="Processing Time" value="1–2 Business Days" sub="Orders placed before 2 PM IST" />
          <InfoCard icon={<Truck size={22} color="#10523C" />} title="Standard Delivery" value="5–7 Business Days" sub="Pan India (most pincodes)" />
          <InfoCard icon={<MapPin size={22} color="#10523C" />} title="Express Delivery" value="2–3 Business Days" sub="Available for select cities" />
          <InfoCard icon={<Package size={22} color="#10523C" />} title="Free Shipping" value="Orders ₹999+" sub="Standard delivery included" />
        </div>

        <Section title="1. Order Processing">
          <p>All orders are processed within <strong>1–2 business days</strong> after payment confirmation (Monday to Saturday, excluding public holidays). Orders placed on Sundays or public holidays will be processed on the next business day.</p>
          <p style={{ marginTop: 12 }}>You will receive an <strong>order confirmation email and SMS</strong> immediately after placing your order, and a separate <strong>shipping confirmation with tracking details</strong> once your order is dispatched from our warehouse in Sangli, Maharashtra.</p>
        </Section>

        <Section title="2. Delivery Timelines">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
              <thead>
                <tr style={{ background: '#E8F5E9' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#0B3C2D', borderRadius: '8px 0 0 8px' }}>Delivery Type</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#0B3C2D' }}>Estimated Time</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#0B3C2D' }}>Shipping Charge</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#0B3C2D', borderRadius: '0 8px 8px 0' }}>Coverage</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Standard Shipping', '5–7 Business Days', 'FREE on orders ₹999+', 'Pan India'],
                  ['Standard Shipping (below ₹999)', '5–7 Business Days', '₹60 flat', 'Pan India'],
                  ['Express Shipping', '2–3 Business Days', '₹120 flat', 'Metro & Tier-1 cities'],
                  ['Remote Area Delivery', '7–14 Business Days', '₹100–₹200 depending on location', 'Remote pincodes'],
                ].map(([type, time, charge, coverage], i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#F9FBF9', borderBottom: '1px solid #E8F0EC' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: '#1A1A1A' }}>{type}</td>
                    <td style={{ padding: '12px 16px', color: '#374151' }}>{time}</td>
                    <td style={{ padding: '12px 16px', color: '#10523C', fontWeight: 700 }}>{charge}</td>
                    <td style={{ padding: '12px 16px', color: '#374151' }}>{coverage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 14, fontSize: '0.85rem', color: '#6B7280' }}>* Delivery timelines are estimates and may vary during peak seasons, festivals, or due to circumstances beyond our control such as extreme weather or courier disruptions.</p>
        </Section>

        <Section title="3. Packaging">
          <p>All Sunttek Agriculture Products are packaged with care to ensure they arrive in perfect condition:</p>
          <ul style={{ paddingLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['Fertilizer bags are sealed in heavy-duty moisture-resistant outer packaging to prevent leakage or contamination during transit.',
              'Liquid products are double-sealed and wrapped in bubble wrap before boxing.',
              'All packages are clearly labelled with handling instructions.',
              'We use recyclable and eco-friendly packaging materials wherever possible, in line with our commitment to sustainability.'].map((item, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <CheckCircle size={16} color="#10523C" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="4. Tracking Your Order">
          <p>Once your order is shipped, you will receive an SMS and email with your <strong>AWB tracking number</strong> and a direct link to track your shipment on the courier's website. You can also track your order by visiting <Link to="/account/orders" style={{ color: '#10523C', fontWeight: 700 }}>My Orders</Link> in your account dashboard.</p>
          <p style={{ marginTop: 12 }}>We partner with reputed courier companies including <strong>Delhivery, DTDC, Blue Dart, and India Post</strong> to ensure reliable delivery across all serviceable pincodes in India.</p>
        </Section>

        <Section title="5. Undeliverable Shipments">
          <p>If a package cannot be delivered due to an incorrect or incomplete address, recipient unavailability after multiple attempts, or refusal to accept delivery — the package will be returned to our warehouse. In such cases:</p>
          <ul style={{ paddingLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li style={{ display: 'flex', gap: 10 }}><AlertCircle size={16} color="#E8612C" style={{ flexShrink: 0, marginTop: 3 }} /><span>We will contact you to confirm the correct address and re-ship at an additional shipping charge.</span></li>
            <li style={{ display: 'flex', gap: 10 }}><AlertCircle size={16} color="#E8612C" style={{ flexShrink: 0, marginTop: 3 }} /><span>If you choose not to re-ship, we will issue a store credit for the product value minus the original shipping cost.</span></li>
          </ul>
        </Section>

        <Section title="6. Damaged or Missing Items">
          <p>If your order arrives damaged or items are missing from your package, please <strong>contact us within 48 hours of delivery</strong> with photographs of the damaged packaging and products. We will arrange a free replacement or full refund as applicable.</p>
          <p style={{ marginTop: 10 }}>Please do not discard the original packaging until the issue is resolved, as it may be required for the courier's damage claim process.</p>
        </Section>

        <Section title="7. Contact Us">
          <p>For any shipping-related queries, reach us at:</p>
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

export default ShippingPolicyPage;
