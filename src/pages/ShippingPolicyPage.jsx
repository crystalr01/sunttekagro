import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Truck, Clock, MapPin, AlertCircle, CheckCircle, Package, Phone, Mail } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';
import { shippingPolicyContent } from '../i18n/policyContent';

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
  const { language } = useTranslation();
  const c = shippingPolicyContent[language] || shippingPolicyContent.en;

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const statIcons = [
    <Clock size={22} color="#10523C" />,
    <Truck size={22} color="#10523C" />,
    <MapPin size={22} color="#10523C" />,
    <Package size={22} color="#10523C" />
  ];

  return (
    <div style={{ background: '#FAFDF8', minHeight: '80vh', paddingBottom: 60 }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0B3C2D 0%, #10523C 100%)', padding: 'clamp(40px, 6vw, 72px) var(--container-padding)', textAlign: 'center', color: '#fff' }}>
        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <Truck size={30} color="#fff" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px' }}>{c.heroTitle}</h1>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.75)', maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>
          {c.heroSubtitle}
        </p>
      </div>

      <div className="container" style={{ padding: '48px var(--container-padding)', maxWidth: 880, margin: '0 auto' }}>
        {/* Quick Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 48 }}>
          {c.stats.map((st, idx) => (
            <InfoCard key={idx} icon={statIcons[idx]} title={st.title} value={st.value} sub={st.sub} />
          ))}
        </div>

        <Section title={c.sections.s1}>
          <p>{c.sections.s1P1}</p>
          <p style={{ marginTop: 12 }}>{c.sections.s1P2}</p>
        </Section>

        <Section title={c.sections.s2}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
              <thead>
                <tr style={{ background: '#E8F5E9' }}>
                  {c.tableHeaders.map((th, i) => (
                    <th key={i} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#0B3C2D', borderRadius: i === 0 ? '8px 0 0 8px' : i === c.tableHeaders.length - 1 ? '0 8px 8px 0' : 0 }}>{th}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.tableRows.map(([type, time, charge, coverage], i) => (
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
          <p style={{ marginTop: 14, fontSize: '0.85rem', color: '#6B7280' }}>{c.tableNote}</p>
        </Section>

        <Section title={c.sections.s3}>
          <p>{c.sections.s3P1}</p>
          <ul style={{ paddingLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {c.packagingList.map((item, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <CheckCircle size={16} color="#10523C" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={c.sections.s4}>
          <p>{c.sections.s4P1}</p>
          <p style={{ marginTop: 12 }}>{c.sections.s4P2}</p>
        </Section>

        <Section title={c.sections.s5}>
          <p>{c.sections.s5P1}</p>
          <ul style={{ paddingLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {c.undeliverableList.map((item, i) => (
              <li key={i} style={{ display: 'flex', gap: 10 }}><AlertCircle size={16} color="#E8612C" style={{ flexShrink: 0, marginTop: 3 }} /><span>{item}</span></li>
            ))}
          </ul>
        </Section>

        <Section title={c.sections.s6}>
          <p>{c.sections.s6P1}</p>
          <p style={{ marginTop: 10 }}>{c.sections.s6P2}</p>
        </Section>

        <Section title={c.sections.s7}>
          <p>{c.sections.s7P1}</p>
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
