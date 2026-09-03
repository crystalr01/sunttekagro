import { useEffect } from 'react';
import { AlertTriangle, Phone, Mail } from 'lucide-react';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 36 }}>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid #E8F5E9' }}>{title}</h2>
    <div style={{ color: '#374151', lineHeight: 1.85, fontSize: '0.97rem' }}>{children}</div>
  </div>
);

const DisclaimerPage = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <AlertTriangle size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>Disclaimer</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          Important information about the use of our products and website content. Last updated: September 2026.
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>

        <Section title="1. General Disclaimer">
          <p>The information provided on the Sunttek Agriculture Products website (www.sunttekagro.com) is for <strong>general informational and educational purposes only</strong>. While we strive to keep information accurate and up to date, we make no representations or warranties of any kind, express or implied, about the completeness, accuracy, reliability, or suitability of the information provided.</p>
        </Section>

        <Section title="2. Agricultural & Product Results Disclaimer">
          <p>Product performance claims made on this website — including improvements in crop yield, soil health, pest resistance, and fertilizer uptake — are based on our internal field trials, scientific research, and feedback from farmers under specific conditions.</p>
          <p style={{ marginTop: 12 }}><strong>Actual results will vary</strong> based on numerous factors including but not limited to:</p>
          <ul style={{ paddingLeft: 20, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Soil type, pH, and existing nutrient levels in your field.</li>
            <li>Crop variety, growth stage, and overall plant health.</li>
            <li>Local climate, rainfall, temperature, and seasonal conditions.</li>
            <li>Application method, dosage, and timing relative to crop growth stage.</li>
            <li>Irrigation practices and water quality.</li>
            <li>Presence of existing pest, disease, or nematode pressure.</li>
          </ul>
          <p style={{ marginTop: 12 }}>We strongly recommend conducting a <strong>soil test</strong> before applying any fertilizer product, and consulting with a qualified agronomist for crop-specific recommendations. Sunttek Agriculture Products is not responsible for crop failure, yield loss, or any agricultural losses arising from the use of our products.</p>
        </Section>

        <Section title="3. Application Instructions Disclaimer">
          <p>While we provide dosage guidelines and application instructions for all our products, it is the user's responsibility to follow all label instructions carefully. Incorrect application rates, improper mixing, or application during unsuitable weather conditions may reduce product effectiveness or cause unintended crop stress.</p>
          <p style={{ marginTop: 12 }}>Always read the product label completely before use. For any doubts about the correct application for your specific crop or region, please contact our agronomist helpline.</p>
        </Section>

        <Section title="4. Blog & Content Disclaimer">
          <p>The blog articles, guides, and educational content published on this website are for informational purposes only. They do not constitute professional agronomic advice. While authored with care and based on scientific principles, individual farming situations are complex and unique.</p>
          <p style={{ marginTop: 12 }}>We recommend treating our blog content as a general reference and seeking advice from a licensed agronomist or the Krishi Vigyan Kendra (KVK) in your district for critical decisions about crop nutrition management.</p>
        </Section>

        <Section title="5. Third-Party Links Disclaimer">
          <p>Our website may contain links to third-party websites for reference or convenience. These links do not imply endorsement, and Sunttek Agriculture Products has no control over the content, accuracy, or practices of those websites. We are not responsible for any loss or damage resulting from your use of external links.</p>
        </Section>

        <Section title="6. Regulatory Compliance">
          <p>All Sunttek Agriculture Products are manufactured and sold in compliance with applicable Indian regulations, including the <strong>Fertilizer Control Order (FCO)</strong> under the Essential Commodities Act, 1955. Our products undergo quality testing and are registered with the appropriate government authorities.</p>
          <p style={{ marginTop: 12 }}>Users are responsible for ensuring that the use of any fertilizer product complies with local agricultural regulations, state-level restrictions, or any organic certification requirements applicable to their farming operation.</p>
        </Section>

        <Section title="7. Contact">
          <p>For product-specific questions, dosage advice, or agronomic guidance, please reach out to us:</p>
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

export default DisclaimerPage;
