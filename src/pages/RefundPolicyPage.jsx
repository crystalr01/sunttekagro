import { useEffect } from 'react';
import { Phone, Mail, RotateCcw, CheckCircle, Clock } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';
import { refundPolicyContent } from '../i18n/policyContent';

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
  const { language } = useTranslation();
  const c = refundPolicyContent[language] || refundPolicyContent.en;

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const cardIcons = [
    <Clock size={22} color="#10523C" />,
    <RotateCcw size={22} color="#10523C" />,
    <CheckCircle size={22} color="#10523C" />
  ];

  const eligibleLabel = language === 'mr' ? 'पात्र' : language === 'hi' ? 'पात्र' : language === 'kn' ? 'ಅರ್ಹ' : 'ELIGIBLE';
  const notEligibleLabel = language === 'mr' ? 'अपात्र' : language === 'hi' ? 'अपात्र' : language === 'kn' ? 'ಅನರ್ಹ' : 'NOT ELIGIBLE';

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <RotateCcw size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>{c.heroTitle}</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          {c.heroSubtitle}
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 48 }}>
          {c.summaryCards.map((sc, i) => (
            <div key={i} style={{ background: '#F0FBF4', border: '1px solid #C8E6C9', borderRadius: 14, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ width: 44, height: 44, background: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{cardIcons[i]}</div>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0B3C2D', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{sc.title}</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1A1A1A' }}>{sc.value}</div>
                <div style={{ fontSize: '0.82rem', color: '#6B7280' }}>{sc.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <Section title={c.sections.s1}>
          <p>{c.sections.s1P}</p>
        </Section>

        <Section title={c.sections.s2}>
          <p style={{ marginBottom: 12 }}>{c.sections.s2Sub}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {c.scenarios.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, background: '#fff', border: `1px solid ${item.eligible ? '#C8E6C9' : '#FECACA'}`, borderRadius: 10, padding: '12px 16px' }}>
                <StatusBadge 
                  label={item.eligible ? eligibleLabel : notEligibleLabel} 
                  color={item.eligible ? '#1B5E20' : '#991B1B'} 
                  bg={item.eligible ? '#E8F5E9' : '#FEF2F2'} 
                />
                <span style={{ fontSize: '0.93rem', color: '#374151', lineHeight: 1.6 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title={c.sections.s3}>
          <p>{c.sections.s3Sub}</p>
          <ol style={{ paddingLeft: 20, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {c.steps.map((step, i) => (
              <li key={i} style={{ display: 'flex', gap: 12 }}>
                <span style={{ width: 28, height: 28, background: '#0B3C2D', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.8rem', flexShrink: 0 }}>{i + 1}</span>
                <span style={{ lineHeight: 1.65, paddingTop: 3 }}>{step}</span>
              </li>
            ))}
          </ol>
        </Section>

        <Section title={c.sections.s4}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
              <thead>
                <tr style={{ background: '#E8F5E9' }}>
                  {c.tableHeaders.map((th, i) => (
                    <th key={i} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#0B3C2D' }}>{th}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.tableRows.map(([method, to, time], i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#F9FBF9', borderBottom: '1px solid #E8F0EC' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{method}</td>
                    <td style={{ padding: '12px 16px', color: '#374151' }}>{to}</td>
                    <td style={{ padding: '12px 16px', color: '#10523C', fontWeight: 700 }}>{time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 12, fontSize: '0.85rem', color: '#6B7280' }}>{c.tableNote}</p>
        </Section>

        <Section title={c.sections.s5}>
          <p>{c.sections.s5P}</p>
        </Section>

        <Section title={c.sections.s6}>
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
