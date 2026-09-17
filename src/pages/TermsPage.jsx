import { useEffect } from 'react';
import { FileText, Phone, Mail } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';
import { termsPolicyContent } from '../i18n/policyContent';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 36 }}>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid #E8F5E9' }}>{title}</h2>
    <div style={{ color: '#374151', lineHeight: 1.85, fontSize: '0.97rem' }}>{children}</div>
  </div>
);

const TermsPage = () => {
  const { language } = useTranslation();
  const c = termsPolicyContent[language] || termsPolicyContent.en;

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <FileText size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>{c.heroTitle}</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          {c.heroSubtitle}
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>

        <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 12, padding: '16px 20px', marginBottom: 36, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span style={{ fontSize: '1.4rem' }}>⚠️</span>
          <p style={{ margin: 0, color: '#92400E', fontSize: '0.92rem', lineHeight: 1.6 }}>{c.alertText}</p>
        </div>

        <Section title={c.sections.s1}>
          <p>{c.sections.s1P}</p>
        </Section>

        <Section title={c.sections.s2}>
          <p>{c.sections.s2P1}</p>
          <p style={{ marginTop: 12 }}>{c.sections.s2P2}</p>
          <ul style={{ paddingLeft: 20, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {c.sections.s2List.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </Section>

        <Section title={c.sections.s3}>
          <p>{c.sections.s3P1}</p>
          <p style={{ marginTop: 12 }}>{c.sections.s3P2}</p>
        </Section>

        <Section title={c.sections.s4}>
          <p>{c.sections.s4P1}</p>
          <p style={{ marginTop: 12 }}>{c.sections.s4P2}</p>
        </Section>

        <Section title={c.sections.s5}>
          <p>{c.sections.s5P}</p>
        </Section>

        <Section title={c.sections.s6}>
          <p>{c.sections.s6P}</p>
        </Section>

        <Section title={c.sections.s7}>
          <p>{c.sections.s7P}</p>
        </Section>

        <Section title={c.sections.s8}>
          <p>{c.sections.s8P}</p>
        </Section>

        <Section title={c.sections.s9}>
          <p>{c.sections.s9P}</p>
        </Section>

        <Section title={c.sections.s10}>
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
