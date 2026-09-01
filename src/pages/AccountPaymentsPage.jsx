import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, CreditCard, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const AccountPaymentsPage = () => {
  const { showToast } = useToast();
  
  const [cards, setCards] = useState([
    {
      id: 'card_1',
      name: 'Admin User',
      type: 'Visa',
      last4: '4242',
      expiry: '12/28',
      isDefault: true
    },
    {
      id: 'card_2',
      name: 'Admin User',
      type: 'Mastercard',
      last4: '8899',
      expiry: '05/26',
      isDefault: false
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);

  const handleDelete = (id) => {
    setCards(cards.filter(c => c.id !== id));
    showToast('Payment method removed successfully', 'success');
  };

  const handleMakeDefault = (id) => {
    setCards(cards.map(c => ({
      ...c,
      isDefault: c.id === id
    })));
    showToast('Default payment method updated', 'success');
  };

  const renderCardLogo = (type) => {
    if (type === 'Visa') {
      return (
        <div style={{ background: '#1434CB', color: '#FFF', padding: '4px 10px', borderRadius: 4, fontWeight: 900, fontStyle: 'italic', fontSize: '1rem', letterSpacing: '-0.05em' }}>
          VISA
        </div>
      );
    }
    if (type === 'Mastercard') {
      return (
        <div style={{ display: 'flex' }}>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#EB001B', zIndex: 1 }}></div>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#F79E1B', marginLeft: -10, mixBlendMode: 'multiply' }}></div>
        </div>
      );
    }
    return <CreditCard size={32} color="var(--text-light)" />;
  };

  return (
    <div style={{ background: '#FAF9F6', minHeight: '80vh', padding: '40px 0' }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Link to="/profile" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-light)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', marginBottom: 16 }}>
              <ChevronLeft size={16} /> Back to Account
            </Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <CreditCard size={32} color="var(--green-primary)" />
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', margin: 0, color: 'var(--text-dark)' }}>
                Payment Options
              </h1>
            </div>
          </div>
          
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddForm(!showAddForm)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px' }}
          >
            <Plus size={18} /> Add Payment Method
          </button>
        </div>

        {showAddForm && (
          <div style={{ background: '#FFF', padding: 32, borderRadius: 16, border: '1px solid var(--border)', marginBottom: 32, boxShadow: '0 8px 24px rgba(0,0,0,0.04)' }}>
            <h3 style={{ margin: '0 0 24px 0', fontSize: '1.25rem' }}>Add a credit or debit card</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Card Number</label>
                <input type="text" className="form-control" placeholder="0000 0000 0000 0000" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Name on Card</label>
                <input type="text" className="form-control" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Expiration Date</label>
                <input type="text" className="form-control" placeholder="MM/YY" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>CVV</label>
                <input type="text" className="form-control" placeholder="123" />
              </div>
            </div>
            
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" onClick={() => {
                setShowAddForm(false);
                showToast('Card added successfully', 'success');
              }}>
                Save Card
              </button>
              <button className="btn btn-outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {cards.map((card) => (
            <div key={card.id} style={{ 
              background: '#FFF', 
              borderRadius: 12, 
              border: card.isDefault ? '2px solid var(--green-primary)' : '1px solid var(--border)',
              padding: '24px 32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: card.isDefault ? '0 8px 24px rgba(11,71,54,0.08)' : 'none'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                {renderCardLogo(card.type)}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-dark)' }}>
                      {card.type} ending in {card.last4}
                    </h3>
                    {card.isDefault && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', background: 'var(--cream-light)', color: 'var(--green-primary)', padding: '2px 8px', borderRadius: 100, fontWeight: 700 }}>
                        <CheckCircle2 size={12} /> Default
                      </span>
                    )}
                  </div>
                  <div style={{ color: 'var(--text-medium)', fontSize: '0.9rem' }}>
                    Name on card: {card.name} <br/>
                    Expires: {card.expiry}
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
                {!card.isDefault && (
                  <button 
                    onClick={() => handleMakeDefault(card.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--green-primary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}
                  >
                    Set as Default
                  </button>
                )}
                <button 
                  onClick={() => handleDelete(card.id)}
                  style={{ background: 'none', border: 'none', color: '#E53E3E', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                >
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .form-control {
          width: 100%;
          padding: 12px 16px;
          border-radius: 8px;
          border: 1px solid var(--border);
          outline: none;
          font-family: inherit;
          font-size: 0.95rem;
          transition: border-color 0.2s;
        }
        .form-control:focus {
          border-color: var(--green-primary);
        }
      `}</style>
    </div>
  );
};

export default AccountPaymentsPage;
