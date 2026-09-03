import { useEffect } from 'react';
import { Shield, Eye, Lock, Server, Phone, Mail } from 'lucide-react';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 36 }}>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid #E8F5E9' }}>{title}</h2>
    <div style={{ color: '#374151', lineHeight: 1.85, fontSize: '0.97rem' }}>{children}</div>
  </div>
);

const PrivacyPolicyPage = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <Shield size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>Privacy Policy</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          Your privacy matters to us. This policy explains how we collect, use, and protect your personal information. Last updated: September 2026.
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>

        {/* Summary Icons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 48 }}>
          {[
            { icon: <Eye size={22} color="#10523C" />, title: 'We Collect', text: 'Only what is needed to process your order and improve your experience.' },
            { icon: <Lock size={22} color="#10523C" />, title: 'We Protect', text: 'Your data is encrypted and secured with industry-standard measures.' },
            { icon: <Server size={22} color="#10523C" />, title: 'We Never Sell', text: 'Your personal data is never sold to third parties. Ever.' },
          ].map((c, i) => (
            <div key={i} style={{ background: '#F0FBF4', border: '1px solid #C8E6C9', borderRadius: 14, padding: '20px', textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, background: '#fff', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>{c.icon}</div>
              <div style={{ fontWeight: 800, color: '#0B3C2D', marginBottom: 6 }}>{c.title}</div>
              <div style={{ fontSize: '0.85rem', color: '#374151', lineHeight: 1.55 }}>{c.text}</div>
            </div>
          ))}
        </div>

        <Section title="1. Information We Collect">
          <p>When you interact with Sunttek Agriculture Products (our website, products, or services), we may collect the following types of information:</p>
          <ul style={{ paddingLeft: 20, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li><strong>Personal Information:</strong> Name, email address, phone number, and delivery address — collected when you create an account or place an order.</li>
            <li><strong>Payment Information:</strong> We do not store card or bank details. All payments are processed by secure, PCI-DSS compliant payment gateways (Razorpay / PayU).</li>
            <li><strong>Usage Data:</strong> Pages visited, products viewed, time spent on pages, and other browsing activity on our website — collected via cookies and analytics tools.</li>
            <li><strong>Device & Technical Data:</strong> IP address, browser type, operating system, and referring URL for security and analytics purposes.</li>
            <li><strong>Communications:</strong> Content of messages you send us via email, contact forms, or customer support channels.</li>
          </ul>
        </Section>

        <Section title="2. How We Use Your Information">
          <p>We use the information collected for the following purposes:</p>
          <ul style={{ paddingLeft: 20, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li>Processing, fulfilling, and delivering your orders.</li>
            <li>Sending order confirmations, shipping updates, and delivery notifications via SMS and email.</li>
            <li>Providing customer support and resolving complaints or refund requests.</li>
            <li>Sending promotional offers, product updates, and agricultural tips via email or SMS — only if you have opted in. You can unsubscribe at any time.</li>
            <li>Improving our website experience, product range, and customer service based on aggregated usage data.</li>
            <li>Preventing fraud, investigating suspicious activity, and ensuring website security.</li>
            <li>Complying with applicable Indian laws and regulations.</li>
          </ul>
        </Section>

        <Section title="3. Sharing Your Information">
          <p>We <strong>do not sell, rent, or trade</strong> your personal information to any third party for commercial purposes. We may share your information with trusted third parties only in the following limited situations:</p>
          <ul style={{ paddingLeft: 20, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li><strong>Courier Partners</strong> (Delhivery, DTDC, Blue Dart, India Post): Your name, phone number, and delivery address are shared only for the purpose of delivering your order.</li>
            <li><strong>Payment Gateways</strong> (Razorpay / PayU): For processing your payment securely. These services have their own privacy policies.</li>
            <li><strong>Analytics Services</strong> (Google Analytics): Aggregated, anonymized data only for website performance monitoring. No personally identifiable information is shared.</li>
            <li><strong>Legal Authorities</strong>: We may disclose information if required by law, court order, or to protect our rights and the safety of our users.</li>
          </ul>
        </Section>

        <Section title="4. Cookies">
          <p>Our website uses cookies — small text files stored in your browser — to enhance your experience. Cookies help us remember your shopping cart, keep you logged in, and understand how visitors use our website.</p>
          <p style={{ marginTop: 12 }}>You can control or disable cookies through your browser settings. Please note that disabling cookies may affect the functionality of some features (such as your shopping cart).</p>
          <p style={{ marginTop: 12 }}>Types of cookies we use: <strong>Essential Cookies</strong> (required for site function), <strong>Analytics Cookies</strong> (to understand usage patterns), and <strong>Marketing Cookies</strong> (for relevant advertisements, if you have consented).</p>
        </Section>

        <Section title="5. Data Security">
          <p>We implement industry-standard security measures to protect your personal information, including:</p>
          <ul style={{ paddingLeft: 20, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>SSL/TLS encryption for all data transmitted between your browser and our servers.</li>
            <li>Secure, encrypted storage for all customer account information.</li>
            <li>Strict internal access controls — only authorized personnel can access customer data.</li>
            <li>Regular security audits and vulnerability assessments.</li>
          </ul>
          <p style={{ marginTop: 12 }}>Despite these measures, no internet transmission is 100% secure. We cannot guarantee absolute security but commit to notifying you promptly if a data breach occurs that affects your information.</p>
        </Section>

        <Section title="6. Data Retention">
          <p>We retain your personal data for as long as necessary to fulfill the purposes outlined in this policy, or as required by law. Order data is typically retained for 7 years for tax and accounting compliance under Indian law. Account data is retained until you request deletion.</p>
        </Section>

        <Section title="7. Your Rights">
          <p>Under applicable Indian data protection laws and best practices, you have the right to:</p>
          <ul style={{ paddingLeft: 20, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li><strong>Access</strong> the personal information we hold about you.</li>
            <li><strong>Correct</strong> inaccurate or outdated personal information.</li>
            <li><strong>Delete</strong> your account and personal data (subject to legal retention requirements).</li>
            <li><strong>Opt-out</strong> of marketing communications at any time.</li>
            <li><strong>Lodge a complaint</strong> with the relevant data protection authority if you believe your rights have been violated.</li>
          </ul>
          <p style={{ marginTop: 12 }}>To exercise any of these rights, please contact us at <a href="mailto:Sunttekindia@gmail.com" style={{ color: '#10523C', fontWeight: 700 }}>Sunttekindia@gmail.com</a>.</p>
        </Section>

        <Section title="8. Children's Privacy">
          <p>Our website and services are not directed at children under the age of 18. We do not knowingly collect personal information from minors. If you believe we have inadvertently collected information from a child, please contact us immediately and we will delete it.</p>
        </Section>

        <Section title="9. Changes to This Policy">
          <p>We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated effective date. Continued use of our website after changes are posted constitutes your acceptance of the updated policy.</p>
        </Section>

        <Section title="10. Contact">
          <p>For any privacy-related questions or requests, contact us at:</p>
          <p style={{ marginTop: 4 }}><strong>Sunttek Agriculture Products</strong><br />100 Footi Road, Visharambhag, Sangli – 416 415, Maharashtra, India</p>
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

export default PrivacyPolicyPage;
