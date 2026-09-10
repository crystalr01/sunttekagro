import { CheckCircle2, Home, ShoppingBag, MapPin } from 'lucide-react';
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

  const handleGoToOrders = () => {
    clearCart();
    navigate('/account/orders');
  };

  const isCod = String(paymentMethod || '').toLowerCase().includes('cod') || 
                String(paymentMethod || '').toLowerCase().includes('cash');

  const customerName = address?.name || 'Customer';
  const customerPhone = address?.phone || address?.mobile || '';

  // Format full address components
  const line1Parts = [address?.flatNo, address?.street].filter(Boolean);
  const line1 = line1Parts.join(', ');
  const landmark = address?.landmark ? `Near ${address.landmark}` : '';
  const pin = address?.pincode || address?.zip || '';
  const cityStatePin = [
    address?.city,
    address?.state,
    pin ? pin : ''
  ].filter(Boolean).join(', ');

  const fullAddressLines = [line1, landmark, cityStatePin].filter(Boolean);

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
      <div className="auth-card" style={{ maxWidth: 580, width: '100%', textAlign: 'center', padding: 'clamp(28px, 4vw, 40px)' }}>
        <div style={{ width: 68, height: 68, background: 'var(--green-pale)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', color: 'var(--green-primary)' }}>
          <CheckCircle2 size={40} />
        </div>

        <span style={{ background: 'var(--green-pale)', color: 'var(--green-primary)', padding: '4px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'inline-block', marginBottom: 10 }}>
          Order Confirmed! 🎉
        </span>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 6 }}>
          Thank You For Your Order!
        </h2>
        <p style={{ color: 'var(--text-medium)', fontSize: '0.88rem', marginBottom: 20 }}>
          Order ID: <strong style={{ color: 'var(--green-primary)', fontFamily: 'monospace' }}>#{orderId}</strong>
        </p>

        {/* Tracking Timeline */}
        <div style={{ background: 'var(--off-white)', borderRadius: 'var(--radius-lg)', padding: 18, marginBottom: 20, border: '1px solid var(--border-light)' }}>
          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase', display: 'block', marginBottom: 14 }}>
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
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: step.active ? 'var(--green-primary)' : 'var(--white)', color: step.active ? '#fff' : 'var(--text-muted)', border: '2px solid var(--green-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px', fontSize: '0.85rem' }}>
                  {step.icon}
                </div>
                <span style={{ fontSize: '0.7rem', fontWeight: step.active ? 700 : 500, color: step.active ? 'var(--green-primary)' : 'var(--text-muted)' }}>{step.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Info Card */}
        <div style={{
          fontSize: '0.86rem',
          color: 'var(--text-medium)',
          marginBottom: 24,
          lineHeight: 1.6,
          textAlign: 'left',
          background: 'var(--white)',
          padding: '16px 18px',
          borderRadius: 12,
          border: '1px solid var(--border-light)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid var(--border-light)' }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em', display: 'block', marginBottom: 2 }}>Payment Method</span>
              <strong style={{ color: 'var(--text-dark)', fontSize: '0.9rem' }}>
                {isCod ? 'Cash on Delivery (COD)' : 'Online Payment'}
              </strong>
            </div>
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em', display: 'block', marginBottom: 2 }}>
                {isCod ? 'Total Payable on Delivery' : 'Total Paid'}
              </span>
              <strong style={{ color: 'var(--green-primary)', fontSize: '1.05rem' }}>
                ₹{Number(orderTotal || 0).toLocaleString('en-IN')}
              </strong>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
              <MapPin size={14} color="var(--green-primary)" />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em' }}>Delivery Address</span>
            </div>
            <div style={{ fontWeight: 700, color: 'var(--text-dark)', fontSize: '0.92rem' }}>
              {customerName} {customerPhone ? <span style={{ fontWeight: 500, color: 'var(--text-medium)', fontSize: '0.82rem' }}>• 📱 +{String(customerPhone).replace(/\D/g, '').slice(-10)}</span> : null}
            </div>
            {fullAddressLines.length > 0 ? (
              <div style={{ color: 'var(--text-medium)', fontSize: '0.84rem', marginTop: 3, lineHeight: 1.5 }}>
                {fullAddressLines.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 3 }}>
                Delivery address saved with order
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            className="btn btn-secondary btn-lg"
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={handleGoToOrders}
          >
            <ShoppingBag size={18} /> View Orders
          </button>
          <button
            className="btn btn-primary btn-lg"
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={handleFinish}
          >
            <Home size={18} /> Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessModal;
