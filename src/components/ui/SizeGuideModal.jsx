import { useState } from 'react';
import { X, Check } from 'lucide-react';

const sizeData = [
  {
    size: '1 kg',
    coverage: 'Up to 50 sq.ft',
    duration: '1-2 Months',
    bestFor: 'Indoor pots, small balconies, trial usage',
    desc: 'Perfect for maintaining a few household fertilizers or testing out a new fertilizer.'
  },
  {
    size: '5 kg',
    coverage: 'Up to 250 sq.ft',
    duration: '2-4 Months',
    bestFor: 'Small gardens, terraces, vegetable patches',
    desc: 'Ideal for home gardeners with a modest outdoor space or multiple fertilizers.'
  },
  {
    size: '10 kg',
    coverage: 'Up to 500 sq.ft',
    duration: '4-6 Months',
    bestFor: 'Medium gardens, lawns, small farms',
    desc: 'A great value pack for serious gardeners looking to maintain larger planted areas.'
  },
  {
    size: '25 kg+',
    coverage: '1200+ sq.ft',
    duration: '6+ Months',
    bestFor: 'Large lawns, agricultural plots, nurseries',
    desc: 'Bulk supply for large-scale landscaping, farming, and commercial AGRO use.'
  }
];

const SizeGuideModal = ({ isOpen, onClose }) => {
  const [selected, setSelected] = useState(1);

  if (!isOpen) return null;

  return (
    <div className="cart-overlay open" style={{ zIndex: 1400, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="auth-card" style={{ maxWidth: 580, width: '100%', position: 'relative' }}>
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: 20, right: 20, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-medium)' }}
          aria-label="Close size guide"
        >
          <X size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span style={{ fontSize: '2rem', display: 'block', marginBottom: 6 }}>⚖️</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 6 }}>
            Fertilizer Size Guide
          </h2>
          <p style={{ color: 'var(--text-medium)', fontSize: '0.88rem' }}>
            Choose the right quantity for your garden's needs
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 24 }}>
          {sizeData.map((item, idx) => (
            <button
              key={idx}
              onClick={() => setSelected(idx)}
              style={{
                padding: '10px 4px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.76rem',
                fontWeight: 700,
                border: '1.5px solid',
                borderColor: selected === idx ? 'var(--green-primary)' : 'var(--border)',
                background: selected === idx ? 'var(--green-pale)' : 'var(--white)',
                color: selected === idx ? 'var(--green-primary)' : 'var(--text-medium)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {item.size.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Active Size Details */}
        <div style={{ background: 'var(--off-white)', borderRadius: 'var(--radius-lg)', padding: 24, border: '1px solid var(--border-light)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12 }}>
            {sizeData[selected].size}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div style={{ background: 'var(--white)', padding: 12, borderRadius: 8, border: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>Coverage Area</span>
              <span style={{ fontWeight: 800, color: 'var(--orange-primary)', fontSize: '1.1rem' }}>{sizeData[selected].coverage}</span>
            </div>
            <div style={{ background: 'var(--white)', padding: 12, borderRadius: 8, border: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>Lasts Approx</span>
              <span style={{ fontWeight: 800, color: 'var(--orange-primary)', fontSize: '1.1rem' }}>{sizeData[selected].duration}</span>
            </div>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-medium)', marginBottom: 8, lineHeight: 1.6 }}>
            <strong>Best For:</strong> {sizeData[selected].bestFor}
          </p>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', lineHeight: 1.5 }}>
            {sizeData[selected].desc}
          </p>
        </div>

        <button className="btn btn-primary" style={{ width: '100%', marginTop: 20, justifyContent: 'center' }} onClick={onClose}>
          Got it! <Check size={16} />
        </button>
      </div>
    </div>
  );
};

export default SizeGuideModal;
