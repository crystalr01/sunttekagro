import { useState, useEffect, useMemo } from 'react';
import { X, ShoppingCart, ArrowRight, Gift } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../context/LanguageContext';
import { validateOffer } from '../../data/offers';
import { getSiteChargesSettings, calculateCartCharges } from '../../utils/siteSettings';

const CartDrawer = () => {
  const { t, localizeProduct } = useTranslation();
  const { items, isOpen, setIsOpen, removeFromCart, updateQuantity, totalItems, totalPrice, totalCourierCharges = 0 } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Load and reactively sync applied offer from localStorage
  const [appliedOffer, setAppliedOffer] = useState(() => {
    try {
      const saved = localStorage.getItem('sunttekagro_applied_offer');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.offer || parsed;
      }
    } catch {}
    return null;
  });

  useEffect(() => {
    const syncOffer = () => {
      try {
        const saved = localStorage.getItem('sunttekagro_applied_offer');
        if (saved) {
          const parsed = JSON.parse(saved);
          setAppliedOffer(parsed.offer || parsed);
        } else {
          setAppliedOffer(null);
        }
      } catch {
        setAppliedOffer(null);
      }
    };
    syncOffer();
    window.addEventListener('storage', syncOffer);
    window.addEventListener('offer_updated', syncOffer);
    return () => {
      window.removeEventListener('storage', syncOffer);
      window.removeEventListener('offer_updated', syncOffer);
    };
  }, [isOpen, items]);

  // Validate applied offer against current items and calculate discount
  const offerValidation = useMemo(() => {
    if (!appliedOffer || items.length === 0) return { valid: false, discountAmount: 0 };
    return validateOffer(appliedOffer, items, totalPrice);
  }, [appliedOffer, items, totalPrice]);

  const offerDiscount = offerValidation.valid ? offerValidation.discountAmount : 0;

  // Site Charges & Tax settings
  const [chargesSettings, setChargesSettings] = useState(() => getSiteChargesSettings());

  useEffect(() => {
    const handleSettingsUpdate = () => {
      setChargesSettings(getSiteChargesSettings());
    };
    window.addEventListener('charges_settings_updated', handleSettingsUpdate);
    window.addEventListener('settings_updated', handleSettingsUpdate);
    return () => {
      window.removeEventListener('charges_settings_updated', handleSettingsUpdate);
      window.removeEventListener('settings_updated', handleSettingsUpdate);
    };
  }, []);

  const {
    subTotalAfterDiscount,
    deliveryFee,
    isFreeDelivery,
    freeShippingThreshold,
    gstAmount,
    isGstExtra,
    finalTotal
  } = calculateCartCharges(items, chargesSettings, offerDiscount);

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
          <div style={{ background: 'var(--green-pale)', padding: '6px 14px', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--green-primary)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
              {totalPrice >= targetGift ? (
                <>🎉 Unlocked FREE Delivery + FREE Organic Fertilizer Food!</>
              ) : totalPrice >= targetDelivery ? (
                <>🚚 FREE Delivery! Add ₹{targetGift - totalPrice} for FREE Gift 🎁</>
              ) : (
                <>Add ₹{targetDelivery - totalPrice} more for FREE delivery 🚚</>
              )}
            </div>
            <div style={{ height: 4, background: 'var(--white)', borderRadius: 2, overflow: 'hidden', border: '1px solid var(--border-light)' }}>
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

              const isItemInOffer = appliedOffer && offerDiscount > 0 && !item.isFreeGift && (
                appliedOffer.applyTo === 'ALL' ||
                (appliedOffer.productIds || []).some(pid =>
                  String(pid).toLowerCase() === String(item.id || item.productId || '').toLowerCase() ||
                  String(pid).toLowerCase() === String(item.slug || '').toLowerCase()
                ) ||
                (String(item.name || '').toLowerCase().includes('greeno') && `${appliedOffer.title || ''} ${appliedOffer.tag || ''}`.toLowerCase().includes('greeno')) ||
                (String(item.name || '').toLowerCase().includes('max root') && `${appliedOffer.title || ''} ${appliedOffer.tag || ''}`.toLowerCase().includes('max root')) ||
                (String(item.name || '').toLowerCase().includes('boroshine') && `${appliedOffer.title || ''} ${appliedOffer.tag || ''}`.toLowerCase().includes('boroshine'))
              );

              return (
                <div key={`${item.id}-${item.variant?.id}`} className="cart-item" style={item.isFreeGift ? { background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: '6px 8px' } : {}}>
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200&h=200&fit=crop'}
                    alt={locItem.name}
                    className="cart-item-img"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200&h=200&fit=crop'; }}
                  />
                  <div className="cart-item-info">
                    {/* Row 1: Name and Item Total Price */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6, minWidth: 0 }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        {item.isFreeGift && (
                          <span style={{ display: 'inline-block', background: '#DCFCE7', color: '#15803D', padding: '1px 5px', borderRadius: 3, fontSize: '0.62rem', fontWeight: 800, marginRight: 4, border: '1px solid #86EFAC' }}>
                            🎁 GIFT
                          </span>
                        )}
                        <span className="cart-item-name" title={locItem.name}>{locItem.name}</span>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        {item.isFreeGift ? (
                          <strong style={{ color: '#15803D', fontSize: '0.8rem' }}>FREE</strong>
                        ) : (
                          <strong style={{ color: 'var(--text-dark)', fontSize: '0.86rem', fontWeight: 700 }}>₹{price * item.quantity}</strong>
                        )}
                      </div>
                    </div>

                    {/* Row 2: Variant, Unit Price, and Badges Inline */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', margin: '2px 0 4px' }}>
                      {item.variant && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-light)' }}>{item.variant.size}</span>
                      )}
                      {!item.isFreeGift && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-light)' }}>· ₹{price}/ea</span>
                      )}
                      {isItemInOffer && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontSize: '0.62rem', fontWeight: 700, color: '#c2410c', background: '#fff7ed', border: '1px solid #fed7aa', padding: '0px 4px', borderRadius: 3 }}>
                          🎁 Offer Applied
                        </span>
                      )}
                      {hasCourierExtra && !item.isFreeGift && (
                        <span style={{ fontSize: '0.62rem', fontWeight: 600, color: '#EA580C', background: '#FFF7ED', padding: '0px 4px', borderRadius: 3 }}>
                          +₹{courierAmount} courier
                        </span>
                      )}
                    </div>

                    {/* Row 3: Quantity Controls & Delete */}
                    {item.isFreeGift ? (
                      <div style={{ fontSize: '0.7rem', color: '#166534', fontWeight: 600 }}>
                        Qty: {item.quantity} (Unlocked Free Gift)
                      </div>
                    ) : (
                      <div className="qty-controls" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border-light)', borderRadius: 4, background: '#F8FAFC' }}>
                          <button className="qty-btn" onClick={() => updateQuantity(item.id, item.variant?.id, item.quantity - 1)} aria-label="Decrease quantity">−</button>
                          <span className="qty-value" style={{ minWidth: 20, textAlign: 'center', fontSize: '0.78rem', fontWeight: 700 }}>{item.quantity}</span>
                          <button className="qty-btn" onClick={() => updateQuantity(item.id, item.variant?.id, item.quantity + 1)} aria-label="Increase quantity">+</button>
                        </div>
                        <button className="cart-remove" onClick={() => removeFromCart(item.id, item.variant?.id)} style={{ fontSize: '0.72rem', color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px' }}>
                          {t('common.delete', 'Delete')}
                        </button>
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
            <div className="cart-summary" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-medium)' }}>{t('cart.subtotal', 'Subtotal')} ({totalItems} items)</span>
              <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>₹{totalPrice}</span>
            </div>

            {offerDiscount > 0 && (
              <div className="cart-summary" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', marginBottom: 4, color: '#ea580c', fontWeight: 600 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '75%' }}>
                  <Gift size={12} color="#ea580c" style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Offer Discount ({appliedOffer?.tag || 'OFFER'})
                  </span>
                </span>
                <span style={{ fontWeight: 700, flexShrink: 0 }}>-₹{offerDiscount}</span>
              </div>
            )}

            {isGstExtra && gstAmount > 0 && (
              <div className="cart-summary" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', marginBottom: 4, color: 'var(--text-medium)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                  <span>Estimated GST</span>
                  <span style={{ fontSize: '0.68rem', color: '#64748B', background: '#F1F5F9', padding: '1px 4px', borderRadius: 3 }}>
                    Extra
                  </span>
                </span>
                <span style={{ fontWeight: 600 }}>+₹{gstAmount}</span>
              </div>
            )}

            <div className="cart-summary" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', marginBottom: 6, color: 'var(--text-medium)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                <span>Delivery Fee</span>
                {isFreeDelivery && (
                  <span style={{ fontSize: '0.68rem', color: 'var(--green-primary)', background: 'var(--green-pale)', padding: '1px 5px', borderRadius: 3, fontWeight: 700 }}>
                    Free above ₹{freeShippingThreshold}
                  </span>
                )}
              </span>
              <span style={{ color: isFreeDelivery ? 'var(--green-primary)' : 'var(--text-dark)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                {isFreeDelivery ? 'FREE 🚚' : `+₹${deliveryFee}`}
              </span>
            </div>

            {totalCourierCharges > 0 && (
              <div className="cart-summary" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#EA580C', fontSize: '0.78rem', marginBottom: 4 }}>
                <span>Item Courier Charges</span>
                <span style={{ fontWeight: 700 }}>+₹{totalCourierCharges}</span>
              </div>
            )}

            <div className="cart-total" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, borderTop: '1px solid var(--border-light)', marginTop: 4, marginBottom: 8 }}>
              <div>
                <span style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-dark)' }}>{t('cart.total', 'Total Amount')}</span>
                {offerDiscount > 0 && (
                  <span style={{ display: 'block', fontSize: '0.68rem', color: '#059669', fontWeight: 700, marginTop: 1 }}>
                    You save ₹{offerDiscount}!
                  </span>
                )}
              </div>
              <div style={{ textAlign: 'right', display: 'flex', alignItems: 'baseline', gap: 6 }}>
                {offerDiscount > 0 && (
                  <span style={{ fontSize: '0.78rem', textDecoration: 'line-through', color: '#94a3b8' }}>
                    ₹{totalPrice + (totalCourierCharges || 0)}
                  </span>
                )}
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#FF6A00' }}>
                  ₹{finalTotal + (totalCourierCharges || 0)}
                </span>
              </div>
            </div>

            <button className="cart-checkout" id="checkout-btn" onClick={handleProceedToCheckout} style={{ padding: '9px 14px', fontSize: '0.88rem', height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              {t('cart.proceedToCheckout', 'Proceed to Checkout')} <ArrowRight size={16} />
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.78rem' }}>
              <Link to="/cart" style={{ color: 'var(--text-medium)', fontWeight: 600 }} onClick={() => setIsOpen(false)}>
                {t('cart.title', 'View Full Cart')}
              </Link>
              <button onClick={handleContinueShopping} style={{ background: 'none', border: 'none', color: 'var(--green-primary)', fontWeight: 600, cursor: 'pointer', padding: 0 }}>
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
