import { X, ShoppingCart, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../context/LanguageContext';

const CartDrawer = () => {
  const { t, localizeProduct } = useTranslation();
  const { items, isOpen, setIsOpen, removeFromCart, updateQuantity, totalItems, totalPrice, totalCourierCharges = 0 } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Milestones: ₹499 Free Delivery, ₹999 Free Fertilizer Food
  const targetDelivery = 499;
  const targetGift = 999;
  const progressPercent = Math.min(100, Math.round((totalPrice / targetGift) * 100));

  const handleProceedToCheckout = () => {
    setIsOpen(false);
    if (!user) {
      showToast('Please login or register first to proceed to checkout', 'error');
      navigate('/account/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  const handleContinueShopping = () => {
    setIsOpen(false);
    navigate('/collections/fertilizers');
  };

  return (
    <>
      <div className={`cart-overlay${isOpen ? ' open' : ''}`} onClick={() => setIsOpen(false)} aria-hidden="true" />
      <aside className={`cart-drawer${isOpen ? ' open' : ''}`} aria-label="Shopping cart" role="dialog" aria-modal="true">
        <div className="cart-header">
          <h2>🛒 {t('cart.title', 'Your Cart')} ({totalItems})</h2>
          <button className="cart-close" onClick={() => setIsOpen(false)} aria-label={t('common.close', 'Close cart')}>
            <X size={20} />
          </button>
        </div>

        {/* Milestone Progress Bar */}
        {items.length > 0 && (
          <div style={{ background: 'var(--green-pale)', padding: '12px 20px', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--green-primary)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              {totalPrice >= targetGift ? (
                <>🎉 Unlocked FREE Delivery + FREE Organic Fertilizer Food!</>
              ) : totalPrice >= targetDelivery ? (
                <>🚚 FREE Delivery unlocked! Add ₹{targetGift - totalPrice} for a FREE Organic Fertilizer Food Gift 🎁</>
              ) : (
                <>Add ₹{targetDelivery - totalPrice} more for FREE delivery 🚚</>
              )}
            </div>
            <div style={{ height: 6, background: 'var(--white)', borderRadius: 3, overflow: 'hidden', border: '1px solid var(--border-light)' }}>
              <div style={{ width: `${progressPercent}%`, height: '100%', background: 'var(--green-primary)', transition: 'width 0.3s' }} />
            </div>
          </div>
        )}

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon"></div>
              <p style={{ fontWeight: 600, color: 'var(--text-dark)', marginTop: 8 }}>{t('cart.emptyCartTitle', 'Your cart is empty')}</p>
              <p style={{ fontSize: '0.84rem' }}>{t('cart.emptyCartSubtitle', 'Add some fertilizers and start your garden!')}</p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }} onClick={handleContinueShopping}>
                {t('cart.startShopping', 'Shop Fertilizers')}
              </button>
            </div>
          ) : (
            items.map((item) => {
              const locItem = localizeProduct ? localizeProduct(item) : item;
              const price = item.variant?.price || item.price;
              const hasCourierExtra = (item.courierType === 'extra' || item.careGuide?.courierType === 'extra') && (parseFloat(item.courierCharge || item.careGuide?.courierCharge) > 0);
              const courierAmount = parseFloat(item.courierCharge || item.careGuide?.courierCharge || 0);

              return (
                <div key={`${item.id}-${item.variant?.id}`} className="cart-item" style={item.isFreeGift ? { background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 10, padding: 8 } : {}}>
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200&h=200&fit=crop'}
                    alt={locItem.name}
                    className="cart-item-img"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200&h=200&fit=crop'; }}
                  />
                  <div className="cart-item-info">
                    {item.isFreeGift && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#DCFCE7', color: '#15803D', padding: '2px 8px', borderRadius: 4, fontSize: '0.68rem', fontWeight: 800, marginBottom: 4, border: '1px solid #86EFAC' }}>
                        🎁 FREE GIFT
                      </span>
                    )}
                    <p className="cart-item-name">{locItem.name}</p>
                    {item.variant && <p className="cart-item-variant">{item.variant.size}</p>}
                    
                    {item.isFreeGift ? (
                      <p className="cart-item-price" style={{ margin: '4px 0' }}>
                        <span style={{ textDecoration: 'line-through', color: '#94A3B8', marginRight: 6, fontSize: '0.8rem' }}>
                          ₹{item.originalPrice}
                        </span>
                        <strong style={{ color: '#15803D' }}>FREE (₹0)</strong>
                      </p>
                    ) : (
                      <p className="cart-item-price">₹{price}</p>
                    )}

                    {hasCourierExtra && !item.isFreeGift && (
                      <span style={{ display: 'inline-block', fontSize: '0.7rem', fontWeight: 700, color: '#EA580C', background: '#FFF7ED', padding: '1px 6px', borderRadius: 4, marginBottom: 4 }}>
                        +₹{courierAmount} courier/item
                      </span>
                    )}

                    {item.isFreeGift ? (
                      <div style={{ fontSize: '0.72rem', color: '#166534', fontWeight: 700, marginTop: 4 }}>
                        Qty: {item.quantity} (Unlocked Free Gift)
                      </div>
                    ) : (
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, item.variant?.id, item.quantity - 1)} aria-label="Decrease quantity">−</button>
                        <span className="qty-value">{item.quantity}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, item.variant?.id, item.quantity + 1)} aria-label="Increase quantity">+</button>
                        <button className="cart-remove" onClick={() => removeFromCart(item.id, item.variant?.id)}>{t('common.delete', 'Remove')}</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary"><span>{t('cart.subtotal', 'Subtotal')} ({totalItems} items)</span><span>₹{totalPrice}</span></div>
            {totalCourierCharges > 0 && (
              <div className="cart-summary" style={{ color: '#EA580C' }}>
                <span>Item Courier Charges</span>
                <span style={{ fontWeight: 700 }}>+₹{totalCourierCharges}</span>
              </div>
            )}
            <div className="cart-total"><span>{t('cart.total', 'Total')}</span><span>₹{totalPrice + (totalCourierCharges || 0)}</span></div>
            <button className="cart-checkout" id="checkout-btn" onClick={handleProceedToCheckout}>
              {t('cart.proceedToCheckout', 'Proceed to Checkout')} <ArrowRight size={18} />
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: '0.82rem' }}>
              <Link to="/cart" style={{ color: 'var(--text-medium)', fontWeight: 600 }} onClick={() => setIsOpen(false)}>
                {t('cart.title', 'View Full Cart')}
              </Link>
              <button onClick={handleContinueShopping} style={{ background: 'none', border: 'none', color: 'var(--green-primary)', fontWeight: 600, cursor: 'pointer' }}>
                {t('cart.continueShopping', 'Continue Shopping →')}
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
