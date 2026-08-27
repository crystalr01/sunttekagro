import { useState } from 'react';
import { CheckCircle2, Package, Truck, Home, ShoppingBag, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const OrderSuccessModal = ({ isOpen, orderId, orderTotal, address, paymentMethod }) => {
  const { clearCart } = useCart();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleFinish = () => {
    clearCart();
    navigate('/');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        backdropFilter: 'blur(4px)',
        animation: 'fadeIn 0.3s ease forwards'
      }}
    >
      <div className="auth-card" style={{ maxWidth: 580, width: '100%', textAlign: 'center', padding: 'clamp(28px, 4vw, 44px)' }}>
        <div style={{ width: 72, height: 72, background: 'var(--green-pale)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--green-primary)' }}>
          <CheckCircle2 size={44} />
        </div>

        <span style={{ background: 'var(--green-pale)', color: 'var(--green-primary)', padding: '4px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'inline-block', marginBottom: 12 }}>
          Order Confirmed! 🎉
        </span>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 8 }}>
          Thank You For Your Order!
        </h2>
        <p style={{ color: 'var(--text-medium)', fontSize: '0.9rem', marginBottom: 24 }}>
          Order ID: <strong style={{ color: 'var(--green-primary)', fontFamily: 'monospace' }}>#{orderId}</strong>
        </p>

        {/* Tracking Timeline */}
        <div style={{ background: 'var(--off-white)', borderRadius: 'var(--radius-lg)', padding: 20, marginBottom: 24, border: '1px solid var(--border-light)' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase', display: 'block', marginBottom: 16 }}>
            Estimated Delivery: 2–4 Business Days 🚚
          </span>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
            {[
              { label: 'Placed', active: true, icon: '📋' },
              { label: 'Packing', active: true, icon: '📦' },
              { label: 'Shipped', active: false, icon: '🚚' },
              { label: 'Delivered', active: false, icon: '🏡' },
            ].map((step, idx) => (
              <div key={idx} style={{ textAlign: 'center', flex: 1, position: 'relative', zIndex: 2 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: step.active ? 'var(--green-primary)' : 'var(--white)', color: step.active ? '#fff' : 'var(--text-muted)', border: '2px solid var(--green-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px', fontSize: '0.9rem' }}>
                  {step.icon}
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: step.active ? 700 : 500, color: step.active ? 'var(--green-primary)' : 'var(--text-muted)' }}>{step.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div style={{ fontSize: '0.85rem', color: 'var(--text-medium)', marginBottom: 28, lineHeight: 1.6, textAlign: 'left', background: 'var(--white)', padding: 16, borderRadius: 8, border: '1px solid var(--border-light)' }}>
          <p style={{ margin: '0 0 6px' }}><strong>Payment Method:</strong> {paymentMethod.toUpperCase()}</p>
          <p style={{ margin: '0 0 6px' }}><strong>Total Paid:</strong> ₹{orderTotal}</p>
          <p style={{ margin: 0 }}><strong>Deliver to:</strong> {address.name}, {address.city} ({address.pincode})</p>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" style={{ flex: 1, justifyContent: 'center' }} onClick={handleFinish}>
            <Home size={18} /> Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessModal;
