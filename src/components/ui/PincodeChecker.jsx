import { useState } from 'react';
import { Truck, CheckCircle2, AlertCircle } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

const PincodeChecker = () => {
  const { t } = useTranslation();
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState(null);

  const handleCheck = (e) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode.trim())) {
      setResult({
        success: true,
        text: t('product.expressAvailable', 'Express Delivery Available (2 - 4 Business Days)'),
        cod: true
      });
    } else {
      setResult({
        success: false,
        text: t('product.enterValidPincode', 'Please enter a valid 6-digit Indian PIN code.')
      });
    }
  };

  return (
    <div style={{ background: 'rgba(255, 106, 0, 0.04)', padding: 24, borderRadius: 20, border: 'none', margin: 0, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-dark)' }}>
        <Truck size={18} color="var(--green-primary)" />
        <span style={{ flex: 1, minWidth: 0 }}>{t('product.checkDelivery', 'Check Delivery & COD Availability')}</span>
      </div>

      <form onSubmit={handleCheck} style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          maxLength={6}
          placeholder={t('product.enterPincode', 'Enter 6-digit PIN code')}
          value={pincode}
          onChange={e => { setPincode(e.target.value); setResult(null); }}
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '1.5px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.88rem',
            outline: 'none'
          }}
          id="pincode-input"
          aria-label="Pincode lookup"
        />
        <button type="submit" className="btn btn-primary btn-sm" id="pincode-check-btn">
          {t('product.check', 'Check')}
        </button>
      </form>

      {result && (
        <div style={{ marginTop: 10, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6, color: result.success ? 'var(--green-primary)' : 'var(--accent-red)', fontWeight: 500 }}>
          {result.success ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{result.text}</span>
        </div>
      )}
    </div>
  );
};

export default PincodeChecker;
