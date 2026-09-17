import { useState, useEffect } from 'react';
import { Download, ShieldCheck, FileText, CheckCircle } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';

const PolicyPage = () => {
  const { t } = useTranslation();
  const [policies, setPolicies] = useState([]);

  const getDownloadName = (policy) => {
    if (policy.fileName) return policy.fileName;
    if (policy.fileUrl?.includes('wordprocessingml')) return `${policy.title.replace(/\s+/g, '_')}.docx`;
    if (policy.fileUrl?.includes('msword')) return `${policy.title.replace(/\s+/g, '_')}.doc`;
    return `${policy.title.replace(/\s+/g, '_')}.pdf`;
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_policies');
      if (saved) {
        setPolicies(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error loading policies', e);
    }
  }, []);

  return (
    <>
      <main style={{ background: '#FAF7F2', minHeight: '80vh', padding: '30px 0' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
          
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <div style={{ width: 48, height: 48, background: 'var(--green-pale)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--green-primary)' }}>
              <ShieldCheck size={24} />
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: '#0B3C2D', marginBottom: 8 }}>
              {t('policiesHub.title', 'Store Policies')}
            </h1>
            <p style={{ fontSize: '1rem', color: '#475569', maxWidth: 650, margin: '0 auto', lineHeight: 1.5 }}>
              {t('policiesHub.subtitle', 'Transparency is our priority. Browse and download our official store policies, including shipping, returns, and refunds.')}
            </p>
          </div>

          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E8F0EC', padding: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #E8F0EC', paddingBottom: 16, marginBottom: 20 }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0B3C2D', display: 'flex', alignItems: 'center', gap: 10, margin: 0 }}>
                <FileText size={20} color="var(--green-primary)" /> {t('policiesHub.legalDocs', 'Legal Documents')}
              </h2>
              <div style={{ background: 'var(--green-pale)', color: 'var(--green-primary)', padding: '4px 12px', borderRadius: 20, fontSize: '0.85rem', fontWeight: 800 }}>
                {t('policiesHub.policiesCount', '{count} Policies', { count: policies.length })}
              </div>
            </div>
            
            {policies.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', background: '#F8FAFC', borderRadius: 12, border: '1px dashed #CBD5E1' }}>
                <p style={{ color: '#64748B', margin: 0, fontWeight: 500, fontSize: '1.1rem' }}>{t('policiesHub.noPolicies', 'No policies available right now.')}</p>
                <p style={{ color: '#94A3B8', marginTop: 8, fontSize: '0.9rem' }}>{t('policiesHub.checkBack', 'Please check back later.')}</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                {policies.map(policy => (
                  <div key={policy.id} style={{ border: '1px solid #E2E8F0', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', transition: 'all 0.3s ease', background: '#fff', position: 'relative', overflow: 'hidden' }} className="policy-card">
                    <div style={{ position: 'absolute', top: -20, right: -20, opacity: 0.03, transform: 'rotate(15deg)' }}>
                      <ShieldCheck size={80} />
                    </div>
                    
                    <div style={{ zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1E293B', marginBottom: 8, lineHeight: 1.3 }}>{policy.title}</h3>
                      <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: 12, flex: 1, lineHeight: 1.5 }}>{policy.description}</p>
                      
                      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: '#94A3B8', fontWeight: 600 }}><CheckCircle size={12} color="var(--green-primary)" /> {t('policiesHub.verifiedOfficial', 'Verified Official')}</span>
                      </div>

                      <a 
                        href={policy.fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        download={getDownloadName(policy)}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: 'var(--green-pale)', color: 'var(--green-primary)', padding: '12px 20px', borderRadius: 10, textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem', transition: 'all 0.2s', border: '1px solid transparent' }}
                        className="download-btn"
                      >
                        <Download size={18} /> {t('policiesHub.downloadPolicy', 'Download Policy')}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <style>{`
        .policy-card:hover {
          border-color: var(--green-primary);
          box-shadow: 0 12px 30px rgba(46,125,50,0.08);
          transform: translateY(-4px);
        }
        .download-btn:hover {
          background: var(--green-primary) !important;
          color: #fff !important;
          border-color: var(--green-primary) !important;
        }
      `}</style>
    </>
  );
};

export default PolicyPage;
