import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft, Tag, ShieldCheck, Truck, Check, X, Gift, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import { coupons, validateCoupon, validateCouponWithApi } from '../data/coupons';
import { defaultOffers, getAdminOffers, validateOffer, validateOfferWithApi, getMatchingOffersForCart } from '../data/offers';
import { getSiteChargesSettings, calculateCartCharges } from '../utils/siteSettings';

const CartPage = () => {
  const { t, localizeProduct } = useTranslation();
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [giftNote, setGiftNote] = useState('');

  // Offers State - Start empty with loading to prevent showing any dummy offers
  const [availableOffers, setAvailableOffers] = useState([]);
  const [offersLoading, setOffersLoading] = useState(true);
  const [appliedOffer, setAppliedOffer] = useState(() => {
    try {
      const saved = localStorage.getItem('sunttekagro_applied_offer');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.offer || null;
      }
    } catch {}
    return null;
  });
  const [offerDiscount, setOfferDiscount] = useState(() => {
    try {
      const saved = localStorage.getItem('sunttekagro_applied_offer');
      if (saved) {
        const parsed = JSON.parse(saved);
        return Number(parsed.discount || 0);
      }
    } catch {}
    return 0;
  });

  // Fetch active promotional offers directly from database
  useEffect(() => {
    setOffersLoading(true);
    fetch('/api/offers?activeOnly=true')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setAvailableOffers(data);
        } else {
          setAvailableOffers([]);
        }
      })
      .catch(() => {
        setAvailableOffers([]);
      })
      .finally(() => {
        setOffersLoading(false);
      });
  }, []);

  const relevantOffers = useMemo(() => {
    return getMatchingOffersForCart(availableOffers, items);
  }, [availableOffers, items]);

  const handleApplyCoupon = async (codeToApply) => {
    const code = codeToApply || couponCode;
    const res = await validateCouponWithApi(code, items, totalPrice);
    if (res.valid) {
      setAppliedCoupon(res.coupon);
      setDiscountAmount(res.discountAmount);
      setCouponCode(res.coupon.code);
      showToast(`🎉 Coupon ${res.coupon.code} applied! Saved ₹${res.discountAmount}`, 'cart');
    } else {
      showToast(res.error, 'cart');
    }
  };

  // Re-verify coupon discount if cart items or total price change
  useEffect(() => {
    if (appliedCoupon) {
      const res = validateCoupon(appliedCoupon.code, items, totalPrice);
      if (res.valid) {
        setDiscountAmount(res.discountAmount);
      } else {
        setAppliedCoupon(null);
        setDiscountAmount(0);
        showToast(`Coupon removed: ${res.error}`, 'cart');
      }
    }
  }, [items, totalPrice]);

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCode('');
    showToast('Coupon code removed', 'cart');
  };

  // Track pre-offer base quantities to accurately restore when removing or switching offers
  const [preOfferQuantities, setPreOfferQuantities] = useState(() => {
    try {
      const saved = localStorage.getItem('sunttekagro_pre_offer_quantities');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Offer Handlers
  const handleApplyOffer = async (offerToApply) => {
    let currentItems = items;
    let currentTotalPrice = totalPrice;

    // For BOGO offers: adjust item quantity to match the selected offer bundle!
    if (offerToApply.discountType === 'BOGO' || offerToApply.discountType === 'BUY_X_GET_Y') {
      const buyQty = Math.max(1, parseInt(offerToApply.buyQty, 10) || 1);
      const getQty = Math.max(1, parseInt(offerToApply.getQty, 10) || 1);
      const bundleSize = buyQty + getQty;

      // Find matching item in cart
      const offerText = `${offerToApply.title || ''} ${offerToApply.subtitle || ''} ${offerToApply.tag || ''}`.toLowerCase();
      const matchItem = items.find(it => {
        const itId = String(it.id || it.productId || '').toLowerCase();
        const itSlug = String(it.slug || '').toLowerCase();
        const itName = String(it.name || it.title || '').toLowerCase();
        if (offerToApply.applyTo === 'SPECIFIC' && Array.isArray(offerToApply.productIds)) {
          if (offerToApply.productIds.some(pid => String(pid).toLowerCase() === itId || String(pid).toLowerCase() === itSlug)) return true;
        }
        if (itName.includes('max root') && offerText.includes('max root')) return true;
        if (itName.includes('greeno') && offerText.includes('greeno')) return true;
        return false;
      }) || (items.length === 1 ? items[0] : null);

      if (matchItem) {
        const itemKey = `${matchItem.id}_${matchItem.variant?.id || 'def'}`;
        // Preserve the base quantity before any offer was applied
        let baseQty = preOfferQuantities[itemKey];
        if (!baseQty || !appliedOffer) {
          baseQty = Number(matchItem.quantity || 1);
          setPreOfferQuantities(prev => {
            const next = { ...prev, [itemKey]: baseQty };
            try { localStorage.setItem('sunttekagro_pre_offer_quantities', JSON.stringify(next)); } catch (e) {}
            return next;
          });
        }

        // Set quantity to exact bundleSize so the selected offer bundle applies cleanly
        if (updateQuantity) {
          updateQuantity(matchItem.id, matchItem.variant?.id, bundleSize);
          currentItems = items.map(it => {
            if (it === matchItem || (it.id === matchItem.id && it.variant?.id === matchItem.variant?.id)) {
              return { ...it, quantity: bundleSize };
            }
            return it;
          });
          currentTotalPrice = currentItems.reduce((acc, it) => acc + (Number(it.price || 0) * Number(it.quantity || 1)), 0);
        }
      }
    }

    const res = await validateOfferWithApi(offerToApply.id, currentItems, currentTotalPrice);
    if (res.valid) {
      setAppliedOffer(res.offer);
      setOfferDiscount(res.discountAmount);
      try {
        localStorage.setItem('sunttekagro_applied_offer', JSON.stringify({ offer: res.offer, discount: res.discountAmount }));
      } catch (e) {}
      showToast(`🎁 Offer "${res.offer.title}" applied! Saved ₹${res.discountAmount}`, 'cart');
    } else {
      showToast(res.message || 'Cannot apply offer to this cart', 'error');
    }
  };

  const handleRemoveOffer = () => {
    // Restore item quantities back to the pre-offer base quantity!
    if (updateQuantity && items.length > 0) {
      items.forEach(it => {
        const itemKey = `${it.id}_${it.variant?.id || 'def'}`;
        const restoredQty = preOfferQuantities[itemKey] || 1;
        if (restoredQty > 0 && restoredQty !== it.quantity) {
          updateQuantity(it.id, it.variant?.id, restoredQty);
        }
      });
    }
    setPreOfferQuantities({});
    try { localStorage.removeItem('sunttekagro_pre_offer_quantities'); } catch (e) {}

    setAppliedOffer(null);
    setOfferDiscount(0);
    try {
      localStorage.removeItem('sunttekagro_applied_offer');
    } catch (e) {}
    showToast('Offer removed', 'cart');
  };

  // Re-verify offer if cart items or total price change
  useEffect(() => {
    if (appliedOffer) {
      const res = validateOffer(appliedOffer, items, totalPrice);
      if (res.valid) {
        setOfferDiscount(res.discountAmount);
        try {
          localStorage.setItem('sunttekagro_applied_offer', JSON.stringify({ offer: appliedOffer, discount: res.discountAmount }));
        } catch (e) {}
      } else {
        setAppliedOffer(null);
        setOfferDiscount(0);
        try {
          localStorage.removeItem('sunttekagro_applied_offer');
        } catch (e) {}
        showToast(`Offer removed: ${res.message}`, 'cart');
      }
    }
  }, [items, totalPrice]);

  const [chargesSettings, setChargesSettings] = useState(() => getSiteChargesSettings());

  const totalCombinedDiscount = discountAmount + offerDiscount;
  const {
    subTotalAfterDiscount,
    deliveryFee,
    baseDeliveryFee,
    isFreeDelivery,
    freeShippingThreshold,
    handlingFee,
    gstAmount,
    gstRate,
    isGstExtra,
    finalTotal
  } = calculateCartCharges(items, chargesSettings, totalCombinedDiscount);

  return (
    <div style={{ background: '#FAF9F6', minHeight: '80vh' }}>
      {/* Sleek Compact Header */}
      <div style={{ background: '#FFFFFF', borderBottom: '1px solid #E8F0EC', padding: '16px 0 20px' }}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb" style={{ padding: '0 0 10px', margin: 0 }}>
            <div className="breadcrumb-item"><Link to="/">{t('nav.home', 'Home')}</Link> <span style={{ color: '#CBD5E0' }}>/</span></div>
            <div className="breadcrumb-item active" style={{ color: '#FF6A00', fontWeight: 600 }}>{t('cart.title', 'Shopping Cart')}</div>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', fontWeight: 800, color: '#1E1E1E', margin: 0, lineHeight: 1.15 }}>
              {t('cart.title', 'Shopping Cart')} 🛒
            </h1>
            <span style={{ color: '#FF6A00', fontSize: '0.82rem', fontWeight: 700, background: '#FFF2E6', padding: '4px 14px', borderRadius: 'var(--radius-full)', border: '1px solid #FFE4D6' }}>
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '24px 0 40px' }}>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 16px', background: 'var(--white)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)' }}>
            <div style={{ fontSize: '5rem', marginBottom: 16 }}></div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--text-dark)', marginBottom: 10 }}>{t('cart.emptyCartTitle', 'Your cart is empty')}</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: 28 }}>{t('cart.emptyCartSubtitle', 'Explore our wide collection of fertilizers, seeds, and pots!')}</p>
            <Link to="/collections/fertilizers" className="btn btn-primary btn-lg">
              {t('cart.startShopping', 'Shop Fertilizers Now')}
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }} className="cart-page-layout">
            {/* Left: Cart Items Table */}
            <div>
              <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)', overflow: 'hidden', marginBottom: 24 }}>
                <div style={{ padding: '16px 24px', background: 'var(--green-pale)', fontWeight: 700, fontSize: '0.85rem', color: 'var(--green-primary)', display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr', gap: 12 }} className="cart-table-header">
                  <span>{t('cart.item', 'Product')}</span>
                  <span>{t('cart.price', 'Price')}</span>
                  <span>{t('cart.qty', 'Quantity')}</span>
                  <span style={{ textAlign: 'right' }}>{t('cart.total', 'Total')}</span>
                </div>

                <div style={{ padding: '0 24px' }}>
                  {items.map(item => {
                    const locItem = localizeProduct ? localizeProduct(item) : item;
                    const price = item.isFreeGift ? 0 : (item.variant?.price || item.price);
                    const itemTotal = price * item.quantity;
                    return (
                      <div
                        key={`${item.id}-${item.variant?.id}`}
                        style={{
                          padding: '16px 12px',
                          borderBottom: '1px solid var(--border-light)',
                          display: 'grid',
                          gridTemplateColumns: '3fr 1fr 1fr 1fr',
                          gap: 12,
                          alignItems: 'center',
                          background: item.isFreeGift ? '#F0FDF4' : 'transparent',
                          borderRadius: item.isFreeGift ? 10 : 0
                        }}
                        className="cart-table-row"
                      >
                        {/* Product Info */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <img
                            src={item.image || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200&h=200&fit=crop'}
                            alt={locItem.name}
                            style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 'var(--radius-md)', background: 'var(--green-pale)', flexShrink: 0 }}
                            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200&h=200&fit=crop'; }}
                          />
                          <div>
                            {item.isFreeGift && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#DCFCE7', color: '#15803D', border: '1px solid #86EFAC', padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem', fontWeight: 800, marginBottom: 4 }}>
                                🎁 FREE GIFT
                              </span>
                            )}
                            <Link to={`/products/${item.slug || item.productId || ''}`} style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-dark)', textDecoration: 'none', display: 'block', marginBottom: 2 }}>
                              {locItem.name}
                            </Link>
                            {item.variant && <span style={{ fontSize: '0.76rem', color: 'var(--text-light)', display: 'block' }}>Size: {item.variant.size}</span>}
                            {((item.courierType === 'extra' || item.careGuide?.courierType === 'extra') && parseFloat(item.courierCharge || item.careGuide?.courierCharge) > 0) && !item.isFreeGift && (
                              <span style={{ display: 'inline-block', fontSize: '0.72rem', fontWeight: 700, color: '#EA580C', background: '#FFF7ED', border: '1px solid #FED7AA', padding: '1px 6px', borderRadius: 4, marginTop: 4 }}>
                                🚚 +₹{item.courierCharge || item.careGuide?.courierCharge} Extra Courier / item
                              </span>
                            )}
                            {appliedOffer && !item.isFreeGift && (
                              appliedOffer.applyTo === 'ALL' ||
                              (appliedOffer.productIds || []).some(pid =>
                                String(pid).toLowerCase() === String(item.id || item.productId || '').toLowerCase() ||
                                String(pid).toLowerCase() === String(item.slug || '').toLowerCase()
                              )
                            ) && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.7rem', fontWeight: 700, color: '#c2410c', background: '#fff7ed', border: '1px solid #fed7aa', padding: '1px 6px', borderRadius: 4, marginTop: 4 }}>
                                <Gift size={11} color="#ea580c" /> {appliedOffer.discountType === 'BOGO' || appliedOffer.discountType === 'BUY_X_GET_Y' ? `Buy ${appliedOffer.buyQty || 1} Get ${appliedOffer.getQty || 1} Free Offer` : (appliedOffer.discountType === 'PERCENTAGE' ? `${appliedOffer.discountValue}% OFF Offer` : `₹${appliedOffer.discountValue} OFF Offer`)}
                              </span>
                            )}
                            {!item.isFreeGift && (
                              <button
                                onClick={() => removeFromCart(item.id, item.variant?.id)}
                                style={{ background: 'none', border: 'none', color: 'var(--accent-red)', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontWeight: 500 }}
                              >
                                <Trash2 size={13} /> Remove
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Price */}
                        <div>
                          {item.isFreeGift ? (
                            <div>
                              <span style={{ textDecoration: 'line-through', color: '#94A3B8', fontSize: '0.78rem', display: 'block' }}>
                                ₹{item.originalPrice}
                              </span>
                              <strong style={{ color: '#15803D', fontSize: '0.9rem' }}>FREE (₹0)</strong>
                            </div>
                          ) : (
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>₹{price}</div>
                          )}
                        </div>

                        {/* Qty */}
                        <div>
                          {item.isFreeGift ? (
                            <span style={{ display: 'inline-block', fontSize: '0.76rem', color: '#15803D', fontWeight: 700, background: '#DCFCE7', padding: '4px 10px', borderRadius: 6 }}>
                              Qty: {item.quantity}
                            </span>
                          ) : (
                            <div className="qty-selector" style={{ height: 36, width: 90 }}>
                              <button className="qty-selector-btn" style={{ height: 36, width: 28 }} onClick={() => updateQuantity(item.id, item.variant?.id, item.quantity - 1)}>−</button>
                              <span className="qty-selector-val" style={{ height: 36, fontSize: '0.85rem' }}>{item.quantity}</span>
                              <button className="qty-selector-btn" style={{ height: 36, width: 28 }} onClick={() => updateQuantity(item.id, item.variant?.id, item.quantity + 1)}>+</button>
                            </div>
                          )}
                        </div>

                        {/* Item Total */}
                        <div style={{ fontWeight: 800, color: item.isFreeGift ? '#15803D' : 'var(--green-primary)', fontSize: '1rem', textAlign: 'right' }}>
                          {item.isFreeGift ? '₹0.00' : `₹${itemTotal}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Note */}
              <div style={{ background: 'var(--white)', padding: 24, borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 8 }}>
                  🎁 Gift Message / Order Instructions (Optional)
                </h3>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Write a personalized gift card note or special delivery instructions..."
                  value={giftNote}
                  onChange={e => setGiftNote(e.target.value)}
                />
              </div>
            </div>

            {/* Right: Summary & Coupon Application */}
            <div>
              <div style={{ background: 'var(--white)', padding: 28, borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)', position: 'sticky', top: 100 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 16 }}>
                  Order Summary
                </h2>

                {/* Available Coupon Chips */}
                <div style={{ marginBottom: 16 }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--green-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                    ⚡ Available Coupon Offers (Click to Apply)
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {coupons.map(c => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleApplyCoupon(c.code)}
                        style={{
                          padding: '5px 10px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          border: '1.5px dashed',
                          borderColor: appliedCoupon?.code === c.code ? 'var(--green-primary)' : 'var(--border)',
                          background: appliedCoupon?.code === c.code ? 'var(--green-pale)' : 'var(--off-white)',
                          color: appliedCoupon?.code === c.code ? 'var(--green-primary)' : 'var(--text-medium)',
                          cursor: 'pointer'
                        }}
                      >
                        {c.code} ({c.type === 'shipping' ? 'Free Shipping' : `${c.discountPercent}% OFF`})
                      </button>
                    ))}
                  </div>
                </div>

                {/* Promo Code Form */}
                {appliedCoupon ? (
                  <div style={{ background: 'var(--green-pale)', border: '1.5px solid var(--green-mint)', padding: '10px 14px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Tag size={16} color="var(--green-primary)" />
                      <div>
                        <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--green-primary)', display: 'block' }}>{appliedCoupon.code} Applied</span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-medium)' }}>{appliedCoupon.description}</span>
                      </div>
                    </div>
                    <button onClick={handleRemoveCoupon} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', display: 'flex', padding: 2 }}>
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); handleApplyCoupon(); }} style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                    <input
                      type="text"
                      placeholder="Enter Coupon Code"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      style={{ flex: 1, padding: '10px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.84rem', outline: 'none', textTransform: 'uppercase' }}
                    />
                    <button type="submit" className="btn btn-secondary btn-sm" style={{ padding: '10px 16px' }}>
                      Apply
                    </button>
                  </form>
                )}

                {/* Promotional Offers Section */}
                {!offersLoading && (appliedOffer || relevantOffers.length > 0) && (
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-dark)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Gift size={15} color="#ea580c" /> Available Offers
                      </span>
                      <Link to="/offers" style={{ fontSize: '0.74rem', color: 'var(--green-primary)', textDecoration: 'none', fontWeight: 600 }}>
                        View All
                      </Link>
                    </div>

                    {appliedOffer ? (
                      <div style={{ background: '#fff7ed', border: '1.5px solid #fed7aa', padding: '10px 14px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Gift size={16} color="#ea580c" />
                          <div>
                            <span style={{ fontWeight: 800, fontSize: '0.86rem', color: '#c2410c', display: 'block' }}>
                              {appliedOffer.tag || 'OFFER'}: {appliedOffer.title}
                            </span>
                            <span style={{ fontSize: '0.74rem', color: '#9a3412' }}>
                              {appliedOffer.discountType === 'BOGO' || appliedOffer.discountType === 'BUY_X_GET_Y' ? `Buy ${appliedOffer.buyQty || 1} Get ${appliedOffer.getQty || 1} FREE` : (appliedOffer.discountType === 'PERCENTAGE' ? `${appliedOffer.discountValue}% OFF` : `₹${appliedOffer.discountValue} FLAT OFF`)}
                              {appliedOffer.applyTo === 'SPECIFIC' ? ' on eligible items' : ' on order'}
                            </span>
                          </div>
                        </div>
                        <button onClick={handleRemoveOffer} style={{ background: 'none', border: 'none', color: '#ea580c', cursor: 'pointer', display: 'flex', padding: 2 }} title="Remove Offer">
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
                        {relevantOffers.map((o, idx) => (
                          <div
                            key={o.id || idx}
                            style={{
                              border: '1px solid #fed7aa',
                              background: '#fffaf5',
                              borderRadius: 8,
                              padding: '8px 10px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 8
                            }}
                          >
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#ea580c', textTransform: 'uppercase' }}>{o.tag || 'SPECIAL'}</div>
                              <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.title}</div>
                              {o.subtitle && (
                                <div style={{ fontSize: '0.68rem', color: '#9a3412', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.subtitle}</div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleApplyOffer(o)}
                              style={{
                                background: '#ea580c',
                                color: '#fff',
                                border: 'none',
                                padding: '4px 10px',
                                borderRadius: 6,
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              Add product
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Summary Rows */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20, fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                    <span>Subtotal</span>
                    <span style={{ fontWeight: 600 }}>₹{totalPrice}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green-primary)' }}>
                      <span>Coupon Discount ({appliedCoupon?.code})</span>
                      <span style={{ fontWeight: 700 }}>-₹{discountAmount}</span>
                    </div>
                  )}

                  {offerDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ea580c' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Gift size={13} /> Offer Discount ({appliedOffer?.tag || 'OFFER'})
                      </span>
                      <span style={{ fontWeight: 700 }}>-₹{offerDiscount}</span>
                    </div>
                  )}

                  {gstAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                      <span>Estimated GST</span>
                      <span style={{ fontWeight: 600 }}>+₹{gstAmount}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                    <span>Delivery Fee</span>
                    <span style={{ fontWeight: 700, color: isFreeDelivery ? 'var(--green-primary)' : 'var(--text-dark)' }}>
                      {isFreeDelivery ? 'FREE 🚚' : `₹${deliveryFee}`}
                    </span>
                  </div>

                  {handlingFee > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                      <span>Packaging & Handling</span>
                      <span style={{ fontWeight: 600 }}>+₹{handlingFee}</span>
                    </div>
                  )}

                  <div style={{ height: 1, background: 'var(--border-light)', margin: '4px 0' }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-dark)' }}>
                    <span>Total</span>
                    <span style={{ color: 'var(--green-primary)' }}>₹{finalTotal}</span>
                  </div>
                </div>

                <button
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', justifyContent: 'center', marginBottom: 14 }}
                  onClick={() => {
                    if (!user) {
                      showToast('Please login or register first to proceed to checkout', 'error');
                      navigate('/account/login?redirect=/checkout');
                      return;
                    }
                    navigate('/checkout');
                  }}
                  id="cart-page-checkout-btn"
                >
                  Proceed to Checkout <ArrowRight size={18} />
                </button>

                <Link
                  to="/collections/fertilizers"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: '0.84rem', color: 'var(--green-primary)', fontWeight: 600, textDecoration: 'none' }}
                >
                  <ArrowLeft size={14} /> Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media(max-width:900px){
          .cart-page-layout{grid-template-columns:1fr!important;padding-bottom:75px!important;}
          .cart-table-header{display:none!important;}
          .cart-table-row{grid-template-columns:1fr!important;gap:8px!important;}
        }
      `}</style>
    </div>
  );
};

export default CartPage;
