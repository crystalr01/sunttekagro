import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { load } from '@cashfreepayments/cashfree-js';
import { ShieldCheck, Lock, CreditCard, Smartphone, Building, Truck, ArrowLeft, CheckCircle2, Tag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { validateCoupon, incrementCouponUsage } from '../data/coupons';
import OrderSuccessModal from '../components/ui/OrderSuccessModal';
import { useAuth } from '../context/AuthContext';

const CheckoutPage = () => {
  const [searchParams] = useSearchParams();
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Shipping, 2: Payment
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('online');

  // Coupon State
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Reward Points State
  const [usePoints, setUsePoints] = useState(false);
  const walletBalance = user?.walletPoints || 0;

  // Address State
  const [address, setAddress] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    flatNo: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    landmark: ''
  });

  useEffect(() => {
    // Check for Cashfree return redirect
    const orderIdParam = searchParams.get('order_id');
    const sessionIdParam = searchParams.get('session_id');

    if (orderIdParam && sessionIdParam && token) {
      const verifyPaymentStatus = async () => {
        try {
          const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/payments/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ orderId: orderIdParam })
          });
          const data = await res.json();
          if (res.ok && data.success) {
            setGeneratedOrderId(orderIdParam);
            setOrderComplete(true);
            clearCart();
          } else {
            showToast('Payment failed or is pending', 'error');
            navigate('/orders');
          }
        } catch (error) {
          console.error('Verification error:', error);
          showToast('Failed to verify payment', 'error');
        }
      };
      verifyPaymentStatus();
    }
  }, [searchParams, token, clearCart, navigate, showToast]);

  // Effect to update address if user loads later
  useEffect(() => {
    if (user) {
      setAddress(prev => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || ''
      }));
    }
  }, [user]);

  // Saved Addresses State
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('new');

  useEffect(() => {
    const fetchAddresses = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/addresses`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setSavedAddresses(data);
          if (data.length > 0) {
            const defaultAddr = data.find(a => a.isDefault) || data[0];
            setSelectedAddressId(defaultAddr.id);
          }
        }
      } catch (err) {
        console.error('Failed to fetch addresses', err);
      }
    };
    fetchAddresses();
  }, [token]);

  // Payment inputs
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', exp: '', cvv: '' });

  // Order Success State
  const [orderComplete, setOrderComplete] = useState(false);
  const [generatedOrderId, setGeneratedOrderId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const isFreeShipping = totalPrice >= 499 || appliedCoupon?.type === 'shipping';
  const shippingCost = isFreeShipping ? 0 : 99;
  const subTotalAfterDiscount = Math.max(0, totalPrice - discountAmount + shippingCost);
  const pointsToUse = usePoints ? Math.min(walletBalance, subTotalAfterDiscount) : 0;
  const finalTotal = subTotalAfterDiscount - pointsToUse;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    
    if (!user) {
      showToast('Please login to place an order', 'error');
      navigate('/account/login?redirect=/checkout');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: items.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: item.quantity
          })),
          shippingAddress: selectedAddressId === 'new' ? address : savedAddresses.find(a => a.id === selectedAddressId),
          paymentMethod: paymentMethod,
          totalAmount: finalTotal,
          pointsUsed: pointsToUse
        })
      });

      const data = await response.json();

      if (response.ok) {
        if (paymentMethod === 'online') {
          try {
            const cashfree = await load({
              mode: "production" // Using PROD mode as per keys
            });
            
            const paymentRes = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/payments/create`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify({ orderId: data.id })
            });
            
            const sessionData = await paymentRes.json();
            
            if (paymentRes.ok && sessionData.payment_session_id) {
              const checkoutOptions = {
                paymentSessionId: sessionData.payment_session_id,
                redirectTarget: "_self" 
              };
              cashfree.checkout(checkoutOptions);
            } else {
              showToast('Failed to initialize payment gateway', 'error');
              setIsSubmitting(false);
            }
          } catch(err) {
            console.error('Cashfree SDK Error:', err);
            showToast('Error loading payment gateway', 'error');
            setIsSubmitting(false);
          }
        } else {
          setGeneratedOrderId(data.id);
          setOrderComplete(true);
          clearCart();
          if (appliedCoupon) {
            incrementCouponUsage(appliedCoupon.code);
          }
          setIsSubmitting(false);
        }
      } else {
        showToast(data.message || 'Failed to place order', 'error');
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error(error);
      showToast('Error placing order', 'error');
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && !orderComplete) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 16px', minHeight: '60vh' }}>
        <div style={{ fontSize: '4rem' }}></div>
        <h2>Your Cart is Empty</h2>
        <p style={{ color: 'var(--text-light)', marginBottom: 20 }}>Add fertilizers to your cart before proceeding to checkout.</p>
        <Link to="/collections/fertilizers" className="btn btn-primary">Shop Fertilizers</Link>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--off-white)', minHeight: '90vh', padding: '24px 0' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 40 }} className="checkout-grid">

          {/* Left Form Funnel */}
          <div>
            {/* Step Indicators (Tabs) */}
            <div style={{ display: 'flex', gap: 0, marginBottom: 28, borderBottom: '2px solid var(--border-light)' }}>
              <button
                style={{ 
                  flex: 1, padding: '14px 16px', fontSize: '0.95rem', fontWeight: 700, 
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  color: step === 1 ? 'var(--green-primary)' : 'var(--text-medium)',
                  borderBottom: step === 1 ? '3px solid var(--green-primary)' : '3px solid transparent',
                  marginBottom: '-2px', transition: 'all 0.2s ease',
                  textAlign: 'center'
                }}
                onClick={() => setStep(1)}
              >
                1. Shipping Address
              </button>
              <button
                style={{ 
                  flex: 1, padding: '14px 16px', fontSize: '0.95rem', fontWeight: 700, 
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  color: step === 2 ? 'var(--green-primary)' : 'var(--text-medium)',
                  borderBottom: step === 2 ? '3px solid var(--green-primary)' : '3px solid transparent',
                  marginBottom: '-2px', transition: 'all 0.2s ease',
                  textAlign: 'center'
                }}
                onClick={() => setStep(2)}
              >
                2. Payment Method
              </button>
            </div>

            {/* Step 1: Address Form */}
            {step === 1 && (
              <div style={{ background: 'var(--white)', padding: 32, borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 20 }}>
                  Contact & Shipping Address
                </h2>

                <form onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
                  {savedAddresses.length > 0 && (
                    <div style={{ marginBottom: 24 }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Saved Addresses</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {savedAddresses.map(addr => (
                          <label key={addr.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 16, border: selectedAddressId === addr.id ? '2px solid var(--green-primary)' : '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', background: selectedAddressId === addr.id ? 'var(--cream-light)' : '#FFF' }}>
                            <input 
                              type="radio" 
                              name="shippingAddress" 
                              checked={selectedAddressId === addr.id}
                              onChange={() => setSelectedAddressId(addr.id)}
                              style={{ marginTop: 4 }}
                            />
                            <div>
                              <div style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{addr.name} <span style={{ fontSize: '0.7rem', background: '#eee', padding: '2px 6px', borderRadius: 4, marginLeft: 8 }}>{addr.type}</span></div>
                              <div style={{ fontSize: '0.85rem', color: 'var(--text-medium)', marginTop: 4 }}>
                                {addr.flatNo && `${addr.flatNo}, `}{addr.street}<br/>
                                {addr.city}, {addr.state} {addr.zip}<br/>
                                Phone: {addr.mobile}
                              </div>
                            </div>
                          </label>
                        ))}
                        <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 16, border: selectedAddressId === 'new' ? '2px solid var(--green-primary)' : '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', background: selectedAddressId === 'new' ? 'var(--cream-light)' : '#FFF' }}>
                          <input 
                            type="radio" 
                            name="shippingAddress" 
                            checked={selectedAddressId === 'new'}
                            onChange={() => setSelectedAddressId('new')}
                          />
                          <span style={{ fontWeight: 600 }}>Use a new address</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {selectedAddressId === 'new' && (
                    <>
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>New Address Details</h3>
                      <div className="form-group">
                        <label className="form-label" htmlFor="chk-name">Full Name *</label>
                        <input id="chk-name" type="text" className="form-input" value={address.name} onChange={e => setAddress({ ...address, name: e.target.value })} required />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div className="form-group">
                          <label className="form-label" htmlFor="chk-phone">Mobile Phone *</label>
                          <input id="chk-phone" type="tel" className="form-input" value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor="chk-email">Email Address (For Order Receipt) *</label>
                          <input id="chk-email" type="email" className="form-input" value={address.email} onChange={e => setAddress({ ...address, email: e.target.value })} required />
                        </div>
                      </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="chk-flatNo">Flat/House No</label>
                      <input id="chk-flatNo" type="text" className="form-input" value={address.flatNo} onChange={e => setAddress({ ...address, flatNo: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="chk-street">Building, Street *</label>
                      <input id="chk-street" type="text" className="form-input" value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} required />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="chk-city">City *</label>
                      <input id="chk-city" type="text" className="form-input" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="chk-state">State *</label>
                      <input id="chk-state" type="text" className="form-input" value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="chk-pin">PIN Code *</label>
                      <input id="chk-pin" type="text" maxLength={6} className="form-input" value={address.pincode} onChange={e => setAddress({ ...address, pincode: e.target.value })} required />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="chk-landmark">Landmark — Optional</label>
                    <input id="chk-landmark" type="text" className="form-input" value={address.landmark || ''} onChange={e => setAddress({ ...address, landmark: e.target.value })} />
                  </div>
                  </>
                  )}

                  {/* Shipping Options */}
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-dark)', marginTop: 24, marginBottom: 12 }}>
                    Shipping Method
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
                    {[
                      { id: 'standard', label: 'Standard Fertilizer Shipping (2-4 Days)', price: totalPrice >= 499 ? 'FREE' : '₹99' }
                    ].map(opt => (
                      <div
                        key={opt.id}
                        onClick={() => setShippingMethod(opt.id)}
                        style={{
                          padding: '14px 18px',
                          borderRadius: 'var(--radius-lg)',
                          border: '1.5px solid',
                          borderColor: shippingMethod === opt.id ? 'var(--green-primary)' : 'var(--border)',
                          background: shippingMethod === opt.id ? 'var(--green-pale)' : 'var(--white)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-dark)' }}>{opt.label}</span>
                        <span style={{ fontWeight: 800, color: 'var(--green-primary)' }}>{opt.price}</span>
                      </div>
                    ))}
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} id="chk-to-payment">
                    Continue to Payment →
                  </button>
                </form>
              </div>
            )}

            {/* Step 2: Payment Gateways */}
            {step === 2 && (
              <div style={{ background: 'var(--white)', padding: 32, borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 20 }}>
                  Select Payment Gateway
                </h2>

                <form onSubmit={handlePlaceOrder}>
                  {/* Gateways */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                    {[
                      { id: 'online', label: '💳 Online Payment (UPI, Cards, NetBanking)', icon: <CreditCard size={20} /> },
                      { id: 'cod', label: '💵 Cash on Delivery (COD)', icon: <Truck size={20} /> },
                    ].map(pay => (
                      <div
                        key={pay.id}
                        onClick={() => setPaymentMethod(pay.id)}
                        style={{
                          padding: '16px 20px',
                          borderRadius: 'var(--radius-lg)',
                          border: '1.5px solid',
                          borderColor: paymentMethod === pay.id ? 'var(--green-primary)' : 'var(--border)',
                          background: paymentMethod === pay.id ? 'var(--green-pale)' : 'var(--white)',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {pay.icon}
                          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)' }}>{pay.label}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                      <ArrowLeft size={16} /> Back
                    </button>
                    <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1, justifyContent: 'center' }} id="chk-place-order">
                      Pay ₹{finalTotal} & Place Order
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Right Order Summary Sidebar */}
          <div>
            <div style={{ background: 'var(--white)', padding: 28, borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)', position: 'sticky', top: 100 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 16 }}>
                Order Items ({totalItems})
              </h3>

              <div style={{ maxHeight: 200, overflowY: 'auto', marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {items.map(item => (
                  <div key={`${item.id}-${item.variant?.id}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img src={item.image} alt={item.name} style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8, background: 'var(--green-pale)' }} />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-dark)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-light)' }}>Qty: {item.quantity}</span>
                    </div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--green-primary)' }}>
                      ₹{(item.variant?.price || item.price) * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon Widget */}
              <div style={{ marginBottom: 16, borderTop: '1px solid var(--border-light)', paddingTop: 16 }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--green-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                  ⚡ Have a Coupon Code?
                </span>

                {appliedCoupon ? (
                  <div style={{ background: 'var(--green-pale)', border: '1px solid var(--green-mint)', padding: '8px 12px', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}>
                      <Tag size={14} color="var(--green-primary)" />
                      <strong style={{ color: 'var(--green-primary)' }}>{appliedCoupon.code}</strong>
                    </div>
                    <button onClick={handleRemoveCoupon} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}>
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      type="text"
                      placeholder="Coupon (e.g. Sunttekagro10)"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      style={{ flex: 1, padding: '8px 10px', border: '1.5px solid var(--border)', borderRadius: 6, fontSize: '0.8rem', outline: 'none', textTransform: 'uppercase' }}
                    />
                    <button type="button" onClick={() => handleApplyCoupon()} className="btn btn-secondary btn-sm" style={{ padding: '8px 12px', fontSize: '0.78rem' }}>
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Reward Points Widget */}
              {user && walletBalance > 0 && (
                <div style={{ marginBottom: 16, borderTop: '1px solid var(--border-light)', paddingTop: 16 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--green-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                    🎁 Reward Points
                  </span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', background: usePoints ? 'var(--green-pale)' : '#f8fafc', padding: '12px', borderRadius: 8, border: `1px solid ${usePoints ? 'var(--green-mint)' : 'var(--border-light)'}` }}>
                    <input type="checkbox" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--green-primary)' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-dark)' }}>Use Wallet Balance</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Available: {walletBalance} Points (₹{walletBalance})</div>
                    </div>
                    {usePoints && pointsToUse > 0 && (
                      <div style={{ fontWeight: 700, color: 'var(--green-primary)' }}>-₹{pointsToUse}</div>
                    )}
                  </label>
                </div>
              )}

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.86rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Items Subtotal</span>
                  <span>₹{totalPrice}</span>
                </div>

                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green-primary)' }}>
                    <span>Coupon Discount</span>
                    <span style={{ fontWeight: 700 }}>-₹{discountAmount}</span>
                  </div>
                )}

                {pointsToUse > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green-primary)' }}>
                    <span>Points Redeemed</span>
                    <span style={{ fontWeight: 700 }}>-₹{pointsToUse}</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Shipping</span>
                  <span style={{ color: 'var(--green-primary)', fontWeight: 600 }}>{shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-dark)', paddingTop: 8, borderTop: '1px solid var(--border-light)' }}>
                  <span>Total Payable</span>
                  <span style={{ color: 'var(--green-primary)' }}>₹{finalTotal}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Order Success Modal Overlay */}
      <OrderSuccessModal
        isOpen={orderComplete}
        orderId={generatedOrderId}
        orderTotal={finalTotal}
        address={address}
        paymentMethod={paymentMethod}
      />

      <style>{`@media(max-width:900px){.checkout-grid{grid-template-columns:1fr!important;}}`}</style>
    </div>
  );
};

export default CheckoutPage;
