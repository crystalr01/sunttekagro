import { useState } from 'react';
import { X, ArrowRight, RefreshCw, CheckCircle, Leaf } from 'lucide-react';
import { products } from '../../data/products';
import ProductCard from './ProductCard';

const PlantFinderModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({
    location: '',
    light: '',
    watering: '',
    pets: ''
  });

  const resetQuiz = () => {
    setStep(1);
    setAnswers({ location: '', light: '', watering: '', pets: '' });
  };

  const handleSelect = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
    setStep(prev => prev + 1);
  };

  // Filter products based on answers
  const recommendations = products.filter(p => {
    if (answers.pets === 'safe' && !p.tags.includes('pet-friendly')) return false;
    if (answers.light === 'low' && !p.tags.includes('low-light')) return false;
    if (answers.watering === 'rare' && !p.tags.includes('low-maintenance')) return false;
    return true;
  }).slice(0, 3);

  const matchedList = recommendations.length >= 2 ? recommendations : products.slice(0, 3);

  if (!isOpen) return null;

  return (
    <div className="cart-overlay open" style={{ zIndex: 1400, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="auth-card" style={{ maxWidth: 640, width: '100%', position: 'relative', overflow: 'hidden' }}>
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: 20, right: 20, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-medium)' }}
          aria-label="Close quiz"
        >
          <X size={18} />
        </button>

        {step <= 4 && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
            {[1, 2, 3, 4].map(s => (
              <div
                key={s}
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  background: s <= step ? 'var(--green-primary)' : 'var(--border)'
                }}
              />
            ))}
          </div>
        )}

        {/* Step 1: Location */}
        {step === 1 && (
          <div>
            <span style={{ color: 'var(--green-secondary)', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8, display: 'block' }}>
              Step 1 of 4 · Space Selection
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 20 }}>
              Where do you plan to place your fertilizer?
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { label: 'Living Room', icon: '🛋️', val: 'living-room' },
                { label: 'Bedroom', icon: '🛏️', val: 'bedroom' },
                { label: 'Balcony / Terrace', icon: '☀️', val: 'balcony' },
                { label: 'Office Desk', icon: '💻', val: 'workspace' },
              ].map(opt => (
                <button
                  key={opt.val}
                  onClick={() => handleSelect('location', opt.val)}
                  style={{ padding: '20px 16px', borderRadius: 'var(--radius-lg)', border: '1.5px solid var(--border)', background: 'var(--white)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 12 }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--green-primary)'; e.currentTarget.style.background = 'var(--green-pale)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--white)'; }}
                >
                  <span style={{ fontSize: '1.8rem' }}>{opt.icon}</span>
                  <span style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-dark)' }}>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Light */}
        {step === 2 && (
          <div>
            <span style={{ color: 'var(--green-secondary)', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8, display: 'block' }}>
              Step 2 of 4 · Natural Light
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 20 }}>
              How much sunlight does this spot get?
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
              {[
                { label: 'Direct Sun (4+ hours of intense sunlight)', icon: '☀️', val: 'direct' },
                { label: 'Bright Indirect Light (Well lit room near window)', icon: '🌤️', val: 'indirect' },
                { label: 'Low Light (Far from window / artificial light)', icon: '☁️', val: 'low' },
              ].map(opt => (
                <button
                  key={opt.val}
                  onClick={() => handleSelect('light', opt.val)}
                  style={{ padding: '16px 20px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border)', background: 'var(--white)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 14 }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--green-primary)'; e.currentTarget.style.background = 'var(--green-pale)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--white)'; }}
                >
                  <span style={{ fontSize: '1.5rem' }}>{opt.icon}</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-dark)' }}>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Watering */}
        {step === 3 && (
          <div>
            <span style={{ color: 'var(--green-secondary)', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8, display: 'block' }}>
              Step 3 of 4 · Fertilizer Care Habits
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 20 }}>
              How often do you remember to water?
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
              {[
                { label: 'I water daily & love caring for fertilizers', icon: '💧', val: 'regular' },
                { label: 'Once a week is ideal for me', icon: '📅', val: 'weekly' },
                { label: 'I travel often / forget to water (need low maintenance)', icon: '🌵', val: 'rare' },
              ].map(opt => (
                <button
                  key={opt.val}
                  onClick={() => handleSelect('watering', opt.val)}
                  style={{ padding: '16px 20px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border)', background: 'var(--white)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 14 }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--green-primary)'; e.currentTarget.style.background = 'var(--green-pale)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--white)'; }}
                >
                  <span style={{ fontSize: '1.5rem' }}>{opt.icon}</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-dark)' }}>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Pets */}
        {step === 4 && (
          <div>
            <span style={{ color: 'var(--green-secondary)', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8, display: 'block' }}>
              Step 4 of 4 · Pet Safety
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 20 }}>
              Do you have pets at home (dogs/cats)?
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { label: 'Yes, need pet-safe fertilizers', icon: '🐶', val: 'safe' },
                { label: 'No pets at home', icon: '🏡', val: 'any' },
              ].map(opt => (
                <button
                  key={opt.val}
                  onClick={() => handleSelect('pets', opt.val)}
                  style={{ padding: '20px 16px', borderRadius: 'var(--radius-lg)', border: '1.5px solid var(--border)', background: 'var(--white)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 12 }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--green-primary)'; e.currentTarget.style.background = 'var(--green-pale)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--white)'; }}
                >
                  <span style={{ fontSize: '1.8rem' }}>{opt.icon}</span>
                  <span style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-dark)' }}>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results View */}
        {step > 4 && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: 8 }}>🎉</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 6 }}>
                Your Perfect Fertilizer Matches!
              </h2>
              <p style={{ color: 'var(--text-medium)', fontSize: '0.88rem' }}>
                Based on your light, care, and space preferences:
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
              {matchedList.map(p => (
                <ProductCard key={p.id} product={p} showAddToCart={true} />
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-secondary btn-sm" onClick={resetQuiz}>
                <RefreshCw size={14} /> Retake Quiz
              </button>
              <button className="btn btn-primary btn-sm" onClick={onClose}>
                Done <CheckCircle size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlantFinderModal;
