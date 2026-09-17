import { useEffect } from 'react';
import { Phone, Mail, XCircle, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';
import { cancellationPolicyContent } from '../i18n/policyContent';

const Section = ({ title, children }) => (
  <div style={{ marginBottom: 36 }}>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid #E8F5E9' }}>{title}</h2>
    <div style={{ color: '#374151', lineHeight: 1.85, fontSize: '0.97rem' }}>{children}</div>
  </div>
);

const CancellationPolicyPage = () => {
  const { language } = useTranslation();
  const c = cancellationPolicyContent[language] || cancellationPolicyContent.en;

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const cardIcons = [
    <CheckCircle size={22} color="#10523C" />,
    <Clock size={22} color="#E8612C" />,
    <XCircle size={22} color="#DC2626" />
  ];

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <XCircle size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>{c.heroTitle}</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          {c.heroSubtitle}
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>

        {/* Window Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 48 }}>
          {c.windowCards.map((wc, i) => (
            <div key={i} style={{ background: wc.bg, border: `1px solid ${wc.border}`, borderRadius: 14, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ width: 44, height: 44, background: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{cardIcons[i]}</div>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0B3C2D', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{wc.label}</div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#1A1A1A' }}>{wc.value}</div>
                <div style={{ fontSize: '0.82rem', color: '#6B7280' }}>{wc.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <Section title={c.sections.s1}>
          <p>{c.sections.s1P1}</p>
          <p style={{ marginTop: 12 }}>{c.sections.s1P2}</p>
        </Section>

        <Section title={c.sections.s2}>
          <p>{c.sections.s2P1}</p>
          <p style={{ marginTop: 12 }}>{c.sections.s2P2}</p>
        </Section>

        <Section title={c.sections.s3}>
          <p>{c.sections.s3P1}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
            <div style={{ background: '#F0FBF4', border: '1px solid #C8E6C9', borderRadius: 12, padding: '16px 20px' }}>
              <div style={{ fontWeight: 700, color: '#0B3C2D', marginBottom: 6 }}>{c.optATitle}</div>
              <p style={{ margin: 0, color: '#374151', fontSize: '0.93rem', lineHeight: 1.65 }}>{c.optADesc}</p>
            </div>
            <div style={{ background: '#FFF8F5', border: '1px solid #FDDCCC', borderRadius: 12, padding: '16px 20px' }}>
              <div style={{ fontWeight: 700, color: '#B45309', marginBottom: 6 }}>{c.optBTitle}</div>
              <p style={{ margin: 0, color: '#374151', fontSize: '0.93rem', lineHeight: 1.65 }}>{c.optBDesc}</p>
            </div>
          </div>
        </Section>

        <Section title={c.sections.s4}>
          <p>{c.sections.s4P1}</p>
        </Section>

        <Section title={c.sections.s5}>
          <p>{c.sections.s5P1}</p>
          <ul style={{ paddingLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {c.reasons.map((item, i) => (
              <li key={i} style={{ display: 'flex', gap: 10 }}>
                <AlertTriangle size={16} color="#E8612C" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 12 }}>{c.sections.s5P2}</p>
        </Section>

        <Section title={c.sections.s6}>
          <p>{c.sections.s6P1}</p>
          <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
            <a href="tel:+919372219396" style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#E8F5E9', color: '#0B3C2D', padding: '10px 20px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
              <Phone size={16} /> +91 9372219396
            </a>
            <a href="mailto:Sunttekindia@gmail.com" style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#E8F5E9', color: '#0B3C2D', padding: '10px 20px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
              <Mail size={16} /> Sunttekindia@gmail.com
            </a>
          </div>
          <p style={{ marginTop: 14, fontSize: '0.85rem', color: '#6B7280' }}>{c.sections.s6Hours}</p>
        </Section>
      </div>
    </div>
  );
};

export default CancellationPolicyPage;
