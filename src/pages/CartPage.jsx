import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft, Tag, ShieldCheck, Truck, Check, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { coupons, validateCoupon } from '../data/coupons';
import { getSiteChargesSettings } from '../utils/siteSettings';

const CartPage = () => {
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [giftNote, setGiftNote] = useState('');

  const handleApplyCoupon = (codeToApply) => {
    const code = codeToApply || couponCode;
    const res = validateCoupon(code, totalPrice);
    if (res.valid) {
      setAppliedCoupon(res.coupon);
      setDiscountAmount(res.discountAmount);
      setCouponCode(res.coupon.code);
      showToast(`🎉 Coupon ${res.coupon.code} applied! Saved ₹${res.discountAmount}`, 'cart');
    } else {
      showToast(res.error, 'cart');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCode('');
    showToast('Coupon code removed', 'cart');
  };

  const [chargesSettings, setChargesSettings] = useState(() => getSiteChargesSettings());

  const totalItemCourierCharges = items.reduce((acc, item) => {
    const cType = item.courierType || item.careGuide?.courierType;
    const rawCharge = item.courierCharge !== undefined ? item.courierCharge : item.careGuide?.courierCharge;
    const charge = (cType === 'extra' && rawCharge) ? parseFloat(rawCharge) : 0;
    return acc + (charge * item.quantity);
  }, 0);

  const subTotalAfterDiscount = Math.max(0, totalPrice - discountAmount);
  const isFreeDelivery = subTotalAfterDiscount >= Number(chargesSettings.freeShippingThreshold || 999);
  const baseDeliveryFee = isFreeDelivery ? 0 : Number(chargesSettings.shippingFee || 0);
  const totalDeliveryFee = totalItemCourierCharges + baseDeliveryFee;
  const handlingFee = Number(chargesSettings.handlingFee || 0);
  const gstRate = Number(chargesSettings.gstRate || 0);
  const isGstExtra = chargesSettings.gstType === 'exclusive';
  const gstAmount = isGstExtra ? Math.round((subTotalAfterDiscount * gstRate) / 100) : 0;
  const finalTotal = Math.max(0, subTotalAfterDiscount + gstAmount + totalDeliveryFee + handlingFee);

  return (
    <div style={{ background: '#FAF9F6', minHeight: '80vh' }}>
      {/* Sleek Compact Header */}
      <div style={{ background: '#FFFFFF', borderBottom: '1px solid #E8F0EC', padding: '16px 0 20px' }}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb" style={{ padding: '0 0 10px', margin: 0 }}>
            <div className="breadcrumb-item"><Link to="/">Home</Link> <span style={{ color: '#CBD5E0' }}>/</span></div>
            <div className="breadcrumb-item active" style={{ color: '#FF6A00', fontWeight: 600 }}>Shopping Cart</div>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', fontWeight: 800, color: '#1E1E1E', margin: 0, lineHeight: 1.15 }}>
              Shopping Cart 🛒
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
            <h2 style={{ fontSize: '1.5rem', color: 'var(--text-dark)', marginBottom: 10 }}>Your cart is empty</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: 28 }}>Explore our wide collection of fertilizers, seeds, and pots!</p>
            <Link to="/collections/fertilizers" className="btn btn-primary btn-lg">
              Shop Fertilizers Now
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }} className="cart-page-layout">
            {/* Left: Cart Items Table */}
            <div>
              <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)', overflow: 'hidden', marginBottom: 24 }}>
                <div style={{ padding: '16px 24px', background: 'var(--green-pale)', fontWeight: 700, fontSize: '0.85rem', color: 'var(--green-primary)', display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr', gap: 12 }} className="cart-table-header">
                  <span>Product</span>
                  <span>Price</span>
                  <span>Quantity</span>
                  <span style={{ textAlign: 'right' }}>Total</span>
                </div>

                <div style={{ padding: '0 24px' }}>
                  {items.map(item => {
                    const price = item.variant?.price || item.price;
                    const itemTotal = price * item.quantity;
                    return (
                      <div
                        key={`${item.id}-${item.variant?.id}`}
                        style={{ padding: '20px 0', borderBottom: '1px solid var(--border-light)', display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr', gap: 12, alignItems: 'center' }}
                        className="cart-table-row"
                      >
                        {/* Product Info */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <img src={item.image} alt={item.name} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 'var(--radius-md)', background: 'var(--green-pale)', flexShrink: 0 }} />
                          <div>
                            <Link to={`/products/${item.slug}`} style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-dark)', textDecoration: 'none', display: 'block', marginBottom: 2 }}>
                              {item.name}
                            </Link>
                            {item.variant && <span style={{ fontSize: '0.76rem', color: 'var(--text-light)', display: 'block' }}>Size: {item.variant.size}</span>}
                            {((item.courierType === 'extra' || item.careGuide?.courierType === 'extra') && parseFloat(item.courierCharge || item.careGuide?.courierCharge) > 0) && (
                              <span style={{ display: 'inline-block', fontSize: '0.72rem', fontWeight: 700, color: '#EA580C', background: '#FFF7ED', border: '1px solid #FED7AA', padding: '1px 6px', borderRadius: 4, marginTop: 4 }}>
                                🚚 +₹{item.courierCharge || item.careGuide?.courierCharge} Extra Courier / item
                              </span>
                            )}
                            <button
                              onClick={() => removeFromCart(item.id, item.variant?.id)}
                              style={{ background: 'none', border: 'none', color: 'var(--accent-red)', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontWeight: 500 }}
                            >
                              <Trash2 size={13} /> Remove
                            </button>
                          </div>
                        </div>

                        {/* Price */}
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>₹{price}</div>

                        {/* Qty */}
                        <div className="qty-selector" style={{ height: 36, width: 90 }}>
                          <button className="qty-selector-btn" style={{ height: 36, width: 28 }} onClick={() => updateQuantity(item.id, item.variant?.id, item.quantity - 1)}>−</button>
                          <span className="qty-selector-val" style={{ height: 36, fontSize: '0.85rem' }}>{item.quantity}</span>
                          <button className="qty-selector-btn" style={{ height: 36, width: 28 }} onClick={() => updateQuantity(item.id, item.variant?.id, item.quantity + 1)}>+</button>
                        </div>

                        {/* Item Total */}
                        <div style={{ fontWeight: 800, color: 'var(--green-primary)', fontSize: '1rem', textAlign: 'right' }}>
                          ₹{itemTotal}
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

                {/* Summary Rows */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20, fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                    <span>Subtotal</span>
                    <span style={{ fontWeight: 600 }}>₹{totalPrice}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green-primary)' }}>
                      <span>Coupon Discount</span>
                      <span style={{ fontWeight: 700 }}>-₹{discountAmount}</span>
                    </div>
                  )}

                  {gstRate > 0 && isGstExtra && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                      <span>Estimated GST ({gstRate}%)</span>
                      <span style={{ fontWeight: 600 }}>+₹{gstAmount}</span>
                    </div>
                  )}

                  {totalItemCourierCharges > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#EA580C' }}>
                      <span>Product Courier Charges</span>
                      <span style={{ fontWeight: 700 }}>+₹{totalItemCourierCharges}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                    <span>Store Delivery Fee</span>
                    <span style={{ fontWeight: 700, color: isFreeDelivery ? 'var(--green-primary)' : 'var(--text-dark)' }}>
                      {isFreeDelivery ? 'FREE 🚚' : `₹${baseDeliveryFee}`}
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
                  onClick={() => navigate('/checkout')}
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
          .cart-page-layout{grid-template-columns:1fr!important;}
          .cart-table-header{display:none!important;}
          .cart-table-row{grid-template-columns:1fr!important;gap:8px!important;}
        }
      `}</style>
    </div>
  );
};

export default CartPage;
