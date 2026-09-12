import { createContext, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShoppingCart, Heart, X, AlertCircle } from 'lucide-react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'cart', actionLink = '/collections/plants') => {
    setToast({ message, type, actionLink, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const hideToast = () => setToast(null);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: 24,
            right: 24,
            zIndex: 999999,
            background: '#FFFFFF',
            borderRadius: 14,
            padding: '14px 18px',
            boxShadow: '0 20px 40px -10px rgba(0,0,0,0.3)',
            border: toast.type === 'error' ? '1.5px solid #FCA5A5' : '1.5px solid #86EFAC',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            maxWidth: 420,
            animation: 'fadeInDown 0.3s ease forwards'
          }}
          role="alert"
          aria-live="polite"
        >
          <div style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: toast.type === 'error' ? '#FEE2E2' : toast.type === 'wishlist' ? '#FEE2E2' : '#DCFCE7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: toast.type === 'error' ? '#DC2626' : 'var(--green-primary)',
            flexShrink: 0
          }}>
            {toast.type === 'error' ? (
              <AlertCircle size={18} color="#DC2626" />
            ) : toast.type === 'wishlist' ? (
              <Heart size={18} fill="#E05252" color="#E05252" />
            ) : (
              <ShoppingCart size={18} />
            )}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '0.85rem', fontWeight: 600, color: toast.type === 'error' ? '#991B1B' : 'var(--text-dark)', margin: 0, lineHeight: 1.3 }}>
              {toast.message}
            </p>
          </div>
          <button
            onClick={hideToast}
            style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', display: 'flex', padding: 2 }}
            aria-label="Close notification"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
