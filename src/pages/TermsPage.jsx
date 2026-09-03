import { useEffect } from 'react';
import { FileText, Phone, Mail } from 'lucide-react';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 36 }}>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid #E8F5E9' }}>{title}</h2>
    <div style={{ color: '#374151', lineHeight: 1.85, fontSize: '0.97rem' }}>{children}</div>
  </div>
);

const TermsPage = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <FileText size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>Terms & Conditions</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          Please read these terms carefully before using our website or purchasing from us. Last updated: September 2026.
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>

        <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 12, padding: '16px 20px', marginBottom: 36, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span style={{ fontSize: '1.4rem' }}>⚠️</span>
          <p style={{ margin: 0, color: '#92400E', fontSize: '0.92rem', lineHeight: 1.6 }}>By accessing or using the Sunttek Agriculture Products website (<strong>www.sunttekagro.com</strong>) or purchasing our products, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our website.</p>
        </div>

        <Section title="1. About Us">
          <p><strong>Sunttek Agriculture Products</strong> is a registered business operating from 100 Footi Road, Visharambhag, Sangli – 416 415, Maharashtra, India. We are engaged in the manufacture, distribution, and sale of organic fertilizers, micronutrient fertilizers, and agricultural biostimulants.</p>
        </Section>

        <Section title="2. Use of Website">
          <p>By using this website, you confirm that you are at least 18 years of age and are legally capable of entering into a binding contract under Indian law. You agree to use this website only for lawful purposes and in a manner that does not infringe the rights of others.</p>
          <p style={{ marginTop: 12 }}>You must not:</p>
          <ul style={{ paddingLeft: 20, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Use this website in any way that is unlawful, fraudulent, or harmful.</li>
            <li>Transmit any unsolicited promotional material or spam.</li>
            <li>Attempt to gain unauthorized access to any part of the website or our systems.</li>
            <li>Reproduce, duplicate, or copy any content on this website without our written permission.</li>
          </ul>
        </Section>

        <Section title="3. Product Information & Accuracy">
          <p>We make every reasonable effort to ensure that product descriptions, images, specifications, and prices on our website are accurate. However, we do not warrant that product descriptions or other content are completely accurate, complete, or error-free.</p>
          <p style={{ marginTop: 12 }}>Product results (crop yield improvement, pest resistance, soil health enhancement, etc.) described on our website are based on field trials and typical outcomes. Actual results may vary depending on soil conditions, crop type, application method, climatic conditions, and other agronomic factors outside our control.</p>
        </Section>

        <Section title="4. Pricing & Payment">
          <p>All prices listed on our website are in Indian Rupees (INR) and are inclusive of applicable GST unless stated otherwise. Prices are subject to change without prior notice. The price applicable to your order is the price displayed at the time you place your order.</p>
          <p style={{ marginTop: 12 }}>We accept payment via UPI, credit/debit cards, net banking, and cash on delivery (COD) for eligible orders. COD is available for orders up to ₹5,000. All online payments are processed through secure, PCI-DSS compliant payment gateways.</p>
          <p style={{ marginTop: 12 }}>Sunttek reserves the right to cancel any order where pricing errors occur due to technical issues, and a full refund will be provided in such cases.</p>
        </Section>

        <Section title="5. Orders & Contract Formation">
          <p>Placing an order on our website constitutes an offer to purchase. A contract is formed when we send you an <strong>order confirmation</strong> via email or SMS. We reserve the right to refuse or cancel any order at our discretion — including cases of suspected fraud, stock unavailability, or pricing errors. You will be fully refunded if we cancel your order.</p>
        </Section>

        <Section title="6. Intellectual Property">
          <p>All content on this website — including text, images, logos, product designs, blog articles, videos, and graphics — is the intellectual property of Sunttek Agriculture Products or its licensors and is protected under Indian copyright law.</p>
          <p style={{ marginTop: 12 }}>You may not reproduce, republish, upload, post, transmit, or distribute any content from this website without our prior written permission. Unauthorized use of our intellectual property may result in legal action.</p>
        </Section>

        <Section title="7. Limitation of Liability">
          <p>To the fullest extent permitted by applicable law, Sunttek Agriculture Products shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from:</p>
          <ul style={{ paddingLeft: 20, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Your use of or inability to use our website or products.</li>
            <li>Crop failure, yield loss, or damage caused by incorrect application of our products.</li>
            <li>Loss of data, revenue, or profits resulting from use of our services.</li>
            <li>Any unauthorized access to or use of our servers or personal information stored therein.</li>
          </ul>
          <p style={{ marginTop: 12 }}>Our total liability in any case shall not exceed the amount paid by you for the specific product or order giving rise to the claim.</p>
        </Section>

        <Section title="8. Governing Law & Jurisdiction">
          <p>These Terms and Conditions are governed by and construed in accordance with the laws of India. Any disputes arising from these terms or your use of our website shall be subject to the exclusive jurisdiction of the courts in <strong>Sangli, Maharashtra, India</strong>.</p>
        </Section>

        <Section title="9. Amendments">
          <p>Sunttek Agriculture Products reserves the right to modify these Terms and Conditions at any time. Changes will be posted on this page with an updated date. Your continued use of the website after any changes constitutes your acceptance of the revised terms.</p>
        </Section>

        <Section title="10. Contact">
          <p><strong>Sunttek Agriculture Products</strong><br />100 Footi Road, Visharambhag, Sangli – 416 415, Maharashtra, India</p>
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

export default TermsPage;
