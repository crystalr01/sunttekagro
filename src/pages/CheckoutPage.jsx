import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { load } from '@cashfreepayments/cashfree-js';
import { ShieldCheck, Lock, CreditCard, Smartphone, Building, Truck, ArrowLeft, CheckCircle2, Tag, X, MapPin, Edit2, Trash2, Plus, Check, MessageSquare, KeyRound, RefreshCw, User, Gift } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { validateCoupon, validateCouponWithApi, incrementCouponUsage } from '../data/coupons';
import { defaultOffers, getAdminOffers, validateOffer, validateOfferWithApi } from '../data/offers';
import OrderSuccessModal from '../components/ui/OrderSuccessModal';
import { useAuth } from '../context/AuthContext';
import { getSiteChargesSettings, calculateCartCharges } from '../utils/siteSettings';
import { State, City } from 'country-state-city';
import Select from 'react-select';

const customSelectStyles = {
  control: (provided, state) => ({
    ...provided,
    minHeight: '44px',
    height: '44px',
    borderColor: state.isFocused ? '#FF6A00' : '#E2E8F0',
    boxShadow: state.isFocused ? '0 0 0 3px rgba(255, 106, 0, 0.12)' : 'none',
    '&:hover': {
      borderColor: state.isFocused ? '#FF6A00' : '#CBD5E1'
    },
    backgroundColor: '#FFFFFF',
    borderRadius: '10px',
    fontSize: '0.9rem',
    fontWeight: 500,
    fontFamily: 'inherit',
    transition: 'all 0.2s ease'
  }),
  valueContainer: (provided) => ({
    ...provided,
    padding: '0 12px',
    height: '44px'
  }),
  input: (provided) => ({
    ...provided,
    margin: 0,
    padding: 0,
    color: '#0F172A'
  }),
  placeholder: (provided) => ({
    ...provided,
    color: '#94A3B8',
    fontSize: '0.88rem',
    fontWeight: 400
  }),
  singleValue: (provided) => ({
    ...provided,
    color: '#0F172A',
    fontSize: '0.9rem',
    fontWeight: 500
  }),
  indicatorsContainer: (provided) => ({
    ...provided,
    height: '44px'
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isSelected ? '#FF6A00' : state.isFocused ? '#FFF6E9' : '#FFFFFF',
    color: state.isSelected ? '#FFFFFF' : '#0F172A',
    fontSize: '0.88rem',
    fontWeight: state.isSelected ? 700 : 500,
    cursor: 'pointer',
    padding: '10px 14px',
    '&:active': {
      backgroundColor: '#FF6A00',
      color: '#FFFFFF'
    }
  }),
  menu: (provided) => ({
    ...provided,
    zIndex: 9999,
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
    border: '1px solid #E2E8F0',
    marginTop: '6px'
  }),
  menuPortal: base => ({ ...base, zIndex: 9999 })
};

const CheckoutPage = () => {
  const [searchParams] = useSearchParams();
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { user, token, loading: authLoading } = useAuth();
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
    phone: user?.phone || '',
    flatNo: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    landmark: ''
  });

  // Sync address defaults if user loads or updates
  useEffect(() => {
    if (user) {
      setAddress(prev => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

  // WhatsApp Mobile Verification OTP State
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [isCodPhoneVerified, setIsCodPhoneVerified] = useState(false);
  const [confirmedAddress, setConfirmedAddress] = useState(null);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [orderOtp, setOrderOtp] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [otpTargetPhone, setOtpTargetPhone] = useState('');

  // OTP Countdown timer
  useEffect(() => {
    if (otpCountdown > 0) {
      const timer = setTimeout(() => setOtpCountdown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpCountdown]);

  useEffect(() => {
    // Check for Cashfree return redirect parameters
    const orderIdParam = searchParams.get('order_id') || searchParams.get('orderId');
    const orderStatusParam = searchParams.get('order_status');

    if (orderIdParam) {
      const cleanOrderId = String(orderIdParam).replace(/^order_/, '');

      if (orderStatusParam === 'USER_DROPPED' || orderStatusParam === 'CANCELLED' || orderStatusParam === 'FAILED') {
        // Explicitly cancel the order on backend and restore any wallet points
        if (token) {
          fetch(`${import.meta.env.VITE_API_URL || '/api'}/payments/cancel`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ orderId: orderIdParam })
          }).catch(err => console.error('Error reporting payment cancellation:', err));
        }

        showToast('Payment was cancelled. Your order was not placed.', 'error');
        setIsSubmitting(false);
        navigate('/checkout', { replace: true });
        return;
      }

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
            setGeneratedOrderId(cleanOrderId);
            const verifiedAmount = Number(data.totalAmount || data.orderTotal || data.order?.totalAmount || 0);
            if (verifiedAmount > 0) {
              setConfirmedOrderTotal(verifiedAmount);
            }
            if (data.order?.shippingAddress) {
              setConfirmedAddress(data.order.shippingAddress);
            }
            setConfirmedPaymentMethod('online');
            setOrderComplete(true);
            clearCart();
            showToast('🎉 Order placed successfully!', 'cart');
            navigate('/checkout', { replace: true });
          } else {
            showToast('Payment was not completed or failed', 'error');
            setIsSubmitting(false);
            navigate('/checkout', { replace: true });
          }
        } catch (error) {
          console.error('Verification error:', error);
          showToast('Failed to verify payment', 'error');
          setIsSubmitting(false);
          navigate('/checkout', { replace: true });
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

  // Saved Addresses State & Modal Management
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('new');
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressFormData, setAddressFormData] = useState({
    name: '',
    mobile: '',
    flatNo: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    type: 'Home',
    isDefault: false
  });

  const fetchAddresses = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/addresses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSavedAddresses(data);
        if (data.length > 0 && selectedAddressId === 'new') {
          const defaultAddr = data.find(a => a.isDefault) || data[0];
          setSelectedAddressId(defaultAddr.id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch addresses', err);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [token]);

  const handleOpenAddAddress = (e) => {
    if (e) e.preventDefault();
    setEditingAddressId(null);
    setAddressFormData({
      name: user?.name || '',
      mobile: user?.phone || address.phone || '',
      flatNo: '',
      street: '',
      city: address.city || '',
      state: address.state || '',
      zip: address.pincode || '',
      type: 'Home',
      isDefault: savedAddresses.length === 0
    });
    setAddressModalOpen(true);
  };

  const handleOpenEditAddress = (addr, e) => {
    if (e) e.stopPropagation();
    setEditingAddressId(addr.id);
    setAddressFormData({
      name: addr.name || '',
      mobile: addr.mobile || addr.phone || '',
      flatNo: addr.flatNo || '',
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      zip: addr.zip || addr.pincode || '',
      type: addr.type || 'Home',
      isDefault: !!addr.isDefault
    });
    setAddressModalOpen(true);
  };

  const handleSaveAddressSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      const newId = editingAddressId || `addr_${Date.now()}`;
      const newAddr = { id: newId, ...addressFormData };
      if (editingAddressId) {
        setSavedAddresses(prev => prev.map(a => a.id === editingAddressId ? newAddr : a));
      } else {
        setSavedAddresses(prev => [...prev, newAddr]);
      }
      setSelectedAddressId(newId);
      setAddressModalOpen(false);
      showToast('Address saved', 'cart');
      return;
    }

    try {
      const url = editingAddressId
        ? `${import.meta.env.VITE_API_URL || '/api'}/users/addresses/${editingAddressId}`
        : `${import.meta.env.VITE_API_URL || '/api'}/users/addresses`;

      const method = editingAddressId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(addressFormData)
      });

      if (res.ok) {
        const updatedList = await res.json();
        setSavedAddresses(updatedList);
        showToast(editingAddressId ? 'Address updated successfully!' : 'New address saved!', 'cart');

        if (editingAddressId) {
          setSelectedAddressId(editingAddressId);
        } else if (Array.isArray(updatedList) && updatedList.length > 0) {
          setSelectedAddressId(updatedList[updatedList.length - 1].id);
        }
        setAddressModalOpen(false);
      } else {
        const errData = await res.json();
        showToast(errData.message || 'Failed to save address', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error saving address', 'error');
    }
  };

  const handleDeleteAddress = async (addrId, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this address?')) return;

    if (!token) {
      const updated = savedAddresses.filter(a => a.id !== addrId);
      setSavedAddresses(updated);
      if (selectedAddressId === addrId) {
        setSelectedAddressId(updated.length > 0 ? updated[0].id : 'new');
      }
      showToast('Address deleted', 'cart');
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/addresses/${addrId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const updatedList = await res.json();
        setSavedAddresses(updatedList);
        showToast('Address deleted', 'cart');
        if (selectedAddressId === addrId) {
          setSelectedAddressId(updatedList.length > 0 ? updatedList[0].id : 'new');
        }
      } else {
        showToast('Failed to delete address', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error deleting address', 'error');
    }
  };

  // Payment inputs
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', exp: '', cvv: '' });

  // Order Success State
  const [orderComplete, setOrderComplete] = useState(false);
  const [generatedOrderId, setGeneratedOrderId] = useState('');
  const [confirmedOrderTotal, setConfirmedOrderTotal] = useState(0);
  const [confirmedPaymentMethod, setConfirmedPaymentMethod] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Offers State
  const [availableOffers, setAvailableOffers] = useState(defaultOffers);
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

  // Fetch active promotional offers
  useEffect(() => {
    fetch('/api/offers?activeOnly=true')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setAvailableOffers(data);
        } else {
          setAvailableOffers(getAdminOffers());
        }
      })
      .catch(() => {
        setAvailableOffers(getAdminOffers());
      });
  }, []);

  const handleApplyOffer = async (offerToApply) => {
    const res = await validateOfferWithApi(offerToApply.id, items, totalPrice);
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

  // Tax and Admin Extra Charges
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

  const totalCombinedDiscount = discountAmount + offerDiscount;
  const {
    subTotalAfterDiscount,
    deliveryFee,
    baseDeliveryFee,
    totalItemCourierCharges,
    isFreeDelivery,
    freeShippingThreshold,
    handlingFee,
    gstAmount,
    gstRate,
    isGstExtra,
    isCodAvailable,
    anyItemDisablesCod
  } = calculateCartCharges(items, chargesSettings, totalCombinedDiscount);

  const grossPayable = subTotalAfterDiscount + gstAmount + deliveryFee + handlingFee;
  const pointsToUse = usePoints ? Math.min(walletBalance, grossPayable) : 0;
  const finalTotal = Math.max(0, grossPayable - pointsToUse);

  // Trigger dispatch of WhatsApp verification OTP
  const triggerSendOrderOtp = async (phone) => {
    const cleanDigits = String(phone || '').replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      showToast('Please provide a valid 10-digit mobile number in your shipping address', 'error');
      return false;
    }
    setOtpSending(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/orders/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Verification code sent to WhatsApp: +${data.phone}`, 'success');
        setOtpCountdown(30);
        return true;
      } else {
        showToast(data.message || 'Failed to send WhatsApp verification code', 'error');
        return false;
      }
    } catch (err) {
      showToast('Network error while dispatching WhatsApp code', 'error');
      return false;
    } finally {
      setOtpSending(false);
    }
  };

  const executeOrderPlacement = async () => {
    setIsSubmitting(true);

    const chosenAddress = selectedAddressId === 'new'
      ? address
      : (savedAddresses.find(a => a.id === selectedAddressId) || address);

    const resolvedPhone = otpTargetPhone || (selectedAddressId === 'new' ? address.phone : (chosenAddress?.mobile || chosenAddress?.phone || user?.phone || address.phone || ''));

    const targetAddress = {
      ...chosenAddress,
      phone: resolvedPhone,
      mobile: resolvedPhone
    };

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
            price: Number(item.variant?.price || item.price),
            image: item.image,
            quantity: item.quantity,
            variant: item.variant
          })),
          shippingAddress: targetAddress,
          paymentMethod: paymentMethod,
          totalAmount: finalTotal,
          pointsUsed: pointsToUse,
          subtotal: totalPrice,
          discountAmount: totalCombinedDiscount,
          couponCode: appliedCoupon?.code || (couponCode ? couponCode.trim().toUpperCase() : undefined),
          appliedOfferId: appliedOffer?.id || undefined,
          offerDiscount: offerDiscount || undefined,
          gstAmount: gstAmount,
          gstRate: gstRate,
          deliveryFee: deliveryFee,
          baseDeliveryFee: baseDeliveryFee,
          itemCourierCharges: totalItemCourierCharges,
          handlingFee: handlingFee
        })
      });

      const data = await response.json();

      if (response.ok) {
        if (paymentMethod === 'online') {
          try {
            const cashfreeMode = import.meta.env.VITE_CASHFREE_MODE || "production";
            const cashfree = await load({
              mode: cashfreeMode
            });

            const returnUrl = `${window.location.origin}/checkout`;
            const paymentRes = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/payments/create`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify({ orderId: data.id, returnUrl })
            });

            const sessionData = await paymentRes.json();

            if (paymentRes.ok && sessionData.payment_session_id) {
              const checkoutOptions = {
                paymentSessionId: sessionData.payment_session_id,
                redirectTarget: "_modal"
              };
              cashfree.checkout(checkoutOptions).then(async (result) => {
                if (result.error) {
                  // User cancelled / closed modal or error
                  console.log("Cashfree checkout cancelled or error:", result.error);
                  if (token) {
                    try {
                      await fetch(`${import.meta.env.VITE_API_URL || '/api'}/payments/cancel`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                        body: JSON.stringify({ orderId: data.id })
                      });
                    } catch (cErr) {
                      console.error('Cancel order error:', cErr);
                    }
                  }
                  showToast('Payment was cancelled. Your order was not placed.', 'error');
                  setIsSubmitting(false);
                  return;
                }

                if (result.redirect) {
                  console.log("Cashfree redirecting...");
                  return;
                }

                if (result.paymentDetails) {
                  try {
                    const verifyRes = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/payments/verify`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                      body: JSON.stringify({ orderId: data.id })
                    });
                    const verifyData = await verifyRes.json();
                    if (verifyRes.ok && verifyData.success) {
                      const verifiedAmount = Number(verifyData.totalAmount || verifyData.orderTotal || verifyData.order?.totalAmount || data.totalAmount || finalTotal);
                      setConfirmedOrderTotal(verifiedAmount);
                      setConfirmedAddress(targetAddress);
                      setGeneratedOrderId(data.orderId || data.id);
                      setConfirmedPaymentMethod('online');
                      setOrderComplete(true);
                      clearCart();
                      showToast('🎉 Order placed successfully!', 'cart');
                    } else {
                      showToast('Payment was not completed or failed', 'error');
                    }
                  } catch (vErr) {
                    console.error('Payment verify error:', vErr);
                    showToast('Failed to verify payment', 'error');
                  } finally {
                    setIsSubmitting(false);
                  }
                }
              }).catch(async (cErr) => {
                console.error('Cashfree checkout modal error:', cErr);
                if (token) {
                  fetch(`${import.meta.env.VITE_API_URL || '/api'}/payments/cancel`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ orderId: data.id })
                  }).catch(() => {});
                }
                showToast('Payment was cancelled or failed', 'error');
                setIsSubmitting(false);
              });
            } else {
              showToast(sessionData.message || 'Failed to initialize payment gateway', 'error');
              setIsSubmitting(false);
            }
          } catch (err) {
            console.error('Cashfree SDK Error:', err);
            showToast(err.message || 'Error loading payment gateway', 'error');
            setIsSubmitting(false);
          }
        } else {
          const placedTotal = Number(data.totalAmount !== undefined && data.totalAmount !== null ? data.totalAmount : finalTotal);
          setConfirmedOrderTotal(placedTotal);
          setConfirmedAddress(targetAddress);
          setGeneratedOrderId(data.orderId || data.id);
          setConfirmedPaymentMethod(paymentMethod);
          setOrderComplete(true);
          clearCart();
          showToast('🎉 Cash on Delivery Order confirmed! Confirmation message sent on WhatsApp.', 'cart');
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

  // Triggered when user clicks "Pay & Place Order" or "Verify & Place COD Order" in Step 2
  const handlePlaceOrder = async (e) => {
    if (e) e.preventDefault();

    if (!user) {
      showToast('Please login to place an order', 'error');
      navigate('/account/login?redirect=/checkout');
      return;
    }

    const currentAddr = selectedAddressId === 'new' ? address : savedAddresses.find(a => a.id === selectedAddressId);
    const targetPhone = currentAddr?.phone || currentAddr?.mobile || address.phone || user?.phone || '';

    // Cash on Delivery ALWAYS requires WhatsApp OTP verification
    const needsVerification = paymentMethod === 'cod' ? !isCodPhoneVerified : !isPhoneVerified;

    if (needsVerification) {
      const cleanDigits = String(targetPhone).replace(/\D/g, '');
      if (cleanDigits.length < 10) {
        showToast('Please provide a valid 10-digit mobile number in your shipping address', 'error');
        setStep(1);
        return;
      }
      setOtpTargetPhone(targetPhone);
      setOtpModalOpen(true);
      setOrderOtp('');
      await triggerSendOrderOtp(targetPhone);
      return;
    }

    await executeOrderPlacement();
  };

  // Verify entered OTP from WhatsApp
  const handleVerifyOrderOtp = async (e) => {
    if (e) e.preventDefault();
    if (!orderOtp || orderOtp.trim().length < 4) {
      showToast('Please enter the 6-digit verification code sent to your WhatsApp', 'error');
      return;
    }

    setOtpVerifying(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/orders/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ phone: otpTargetPhone, otp: orderOtp.trim() })
      });
      const data = await res.json();
      if (res.ok && data.verified) {
        showToast('Mobile number verified! Placing order...', 'success');
        setIsPhoneVerified(true);
        setIsCodPhoneVerified(true);
        setOtpModalOpen(false);
        // Immediately proceed with creating the order
        await executeOrderPlacement();
      } else {
        showToast(data.message || 'Incorrect verification code. Please check WhatsApp and try again.', 'error');
      }
    } catch (err) {
      showToast('Verification error: ' + err.message, 'error');
    } finally {
      setOtpVerifying(false);
    }
  };

  // Toast reminder if user lands on checkout while not logged in
  useEffect(() => {
    if (!authLoading && !user && !orderComplete) {
      showToast('Please login or register first to proceed to checkout', 'error');
    }
  }, [authLoading, user, orderComplete]);

  if (authLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #E2E8F0', borderTopColor: 'var(--green-primary)', borderRadius: '50%', animation: 'checkout-spin 0.8s linear infinite' }} />
        <style>{`@keyframes checkout-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!user && !orderComplete) {
    return (
      <div style={{ background: 'var(--off-white)', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
        <div style={{
          background: '#FFFFFF',
          borderRadius: 20,
          maxWidth: 480,
          width: '100%',
          padding: 'clamp(28px, 5vw, 44px) clamp(20px, 4vw, 36px)',
          textAlign: 'center',
          boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
          border: '1px solid #E2E8F0'
        }}>
          <div style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: '#FEF3C7',
            color: '#D97706',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
            boxShadow: '0 4px 14px rgba(217,119,6,0.18)'
          }}>
            <Lock size={34} />
          </div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: 12 }}>
            Please Login or Register First
          </h2>

          <p style={{ color: 'var(--text-medium)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 28 }}>
            To securely access the checkout page, manage delivery addresses, and complete your order, please login or register your account first.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Link
              to="/account/login?redirect=/checkout"
              className="btn btn-primary btn-lg"
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '14px 20px',
                fontSize: '1rem',
                fontWeight: 700,
                borderRadius: 10,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <User size={18} /> Login / Register First
            </Link>

            <Link
              to="/cart"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: '10px',
                color: 'var(--text-medium)',
                fontSize: '0.88rem',
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              <ArrowLeft size={16} /> Return to Cart
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
        {/* Step Indicators (Tabs) */}
        <div className="checkout-step-tabs">
          <button
            className={`checkout-step-tab ${step === 1 ? 'active' : ''}`}
            onClick={() => { setStep(1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            type="button"
          >
            <span className="step-badge">1</span>
            <span className="step-text-full">Shipping Address</span>
            <span className="step-text-short">Address</span>
          </button>
          <button
            className={`checkout-step-tab ${step === 2 ? 'active' : ''}`}
            onClick={() => { setStep(2); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            type="button"
          >
            <span className="step-badge">2</span>
            <span className="step-text-full">Payment Method</span>
            <span className="step-text-short">Payment</span>
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 40 }} className={`checkout-grid step-${step}`}>

          {/* Left Form Funnel */}
          <div className="checkout-funnel-col">
            {/* Step 1: Address Form */}
            {step === 1 && (
              <div className="checkout-card">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 20 }}>
                  Contact & Shipping Address
                </h2>

                <form onSubmit={(e) => { e.preventDefault(); setStep(2); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                  <div style={{ marginBottom: 28 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-dark)', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <MapPin size={18} color="var(--green-primary)" /> Select Shipping Address
                      </h3>
                      <button
                        type="button"
                        onClick={handleOpenAddAddress}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          background: 'var(--green-pale)',
                          color: 'var(--green-primary)',
                          border: '1px solid var(--green-mint)',
                          padding: '7px 16px',
                          borderRadius: 20,
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          boxShadow: '0 2px 6px rgba(11, 71, 54, 0.08)',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <Plus size={15} /> + Add New Address
                      </button>
                    </div>

                    {savedAddresses.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {savedAddresses.map(addr => {
                          const isSelected = selectedAddressId === addr.id;
                          return (
                            <div
                              key={addr.id}
                              onClick={() => setSelectedAddressId(addr.id)}
                              style={{
                                padding: '18px 20px',
                                borderRadius: 'var(--radius-lg)',
                                border: isSelected ? '2px solid var(--green-primary)' : '1px solid var(--border-light)',
                                background: isSelected ? 'var(--green-pale)' : '#FFFFFF',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: isSelected ? '0 4px 16px rgba(11, 71, 54, 0.08)' : '0 2px 4px rgba(0,0,0,0.02)',
                                position: 'relative'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1 }}>
                                  <div style={{
                                    width: 20,
                                    height: 20,
                                    borderRadius: '50%',
                                    border: isSelected ? '6px solid var(--green-primary)' : '2px solid var(--border)',
                                    background: '#FFF',
                                    marginTop: 2,
                                    flexShrink: 0,
                                    transition: 'all 0.2s'
                                  }} />
                                  <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                                      <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-dark)' }}>{addr.name}</span>
                                      <span style={{
                                        fontSize: '0.7rem',
                                        fontWeight: 800,
                                        textTransform: 'uppercase',
                                        background: addr.type === 'Home' ? '#E0F2FE' : addr.type === 'Work' ? '#FEF3C7' : '#F3E8FF',
                                        color: addr.type === 'Home' ? '#0369A1' : addr.type === 'Work' ? '#B45309' : '#6B21A8',
                                        padding: '3px 10px',
                                        borderRadius: 12
                                      }}>
                                        {addr.type || 'Home'}
                                      </span>
                                      {addr.isDefault && (
                                        <span style={{ fontSize: '0.68rem', fontWeight: 800, background: 'var(--green-primary)', color: '#FFF', padding: '3px 10px', borderRadius: 12 }}>
                                          DEFAULT
                                        </span>
                                      )}
                                    </div>
                                    <div style={{ fontSize: '0.86rem', color: 'var(--text-medium)', lineHeight: 1.5 }}>
                                      {addr.flatNo && `${addr.flatNo}, `}{addr.street}<br />
                                      {addr.city}, {addr.state} — <strong style={{ color: 'var(--text-dark)' }}>{addr.zip || addr.pincode}</strong>
                                    </div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-medium)', marginTop: 6, fontWeight: 600 }}>
                                      📱 {addr.mobile || addr.phone}
                                    </div>
                                  </div>
                                </div>

                                {/* Actions: Edit & Delete */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <button
                                    type="button"
                                    onClick={(e) => handleOpenEditAddress(addr, e)}
                                    style={{
                                      background: '#FFF',
                                      border: '1px solid var(--border)',
                                      color: 'var(--green-primary)',
                                      borderRadius: 8,
                                      padding: '6px 12px',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 4,
                                      transition: 'all 0.2s',
                                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                    }}
                                    title="Edit Address"
                                  >
                                    <Edit2 size={13} /> Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => handleDeleteAddress(addr.id, e)}
                                    style={{
                                      background: '#FFF',
                                      border: '1px solid #FCA5A5',
                                      color: '#DC2626',
                                      borderRadius: 8,
                                      padding: '6px 12px',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 4,
                                      transition: 'all 0.2s',
                                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                    }}
                                    title="Delete Address"
                                  >
                                    <Trash2 size={13} /> Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* Option to enter a manual brand new address */}
                        <div
                          onClick={() => setSelectedAddressId('new')}
                          style={{
                            padding: '16px 20px',
                            borderRadius: 'var(--radius-lg)',
                            border: selectedAddressId === 'new' ? '2px solid var(--green-primary)' : '1.5px dashed var(--border)',
                            background: selectedAddressId === 'new' ? 'var(--green-pale)' : '#FFF',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div style={{
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            border: selectedAddressId === 'new' ? '6px solid var(--green-primary)' : '2px solid var(--border)',
                            background: '#FFF',
                            flexShrink: 0
                          }} />
                          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Plus size={16} color="var(--green-primary)" /> Enter New Shipping Address Manually
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => setSelectedAddressId('new')}
                        style={{
                          padding: '16px 20px',
                          borderRadius: 'var(--radius-lg)',
                          border: '2px solid var(--green-primary)',
                          background: 'var(--green-pale)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12
                        }}
                      >
                        <div style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          border: '6px solid var(--green-primary)',
                          background: '#FFF',
                          flexShrink: 0
                        }} />
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)' }}>
                          Enter New Shipping Address Details
                        </span>
                      </div>
                    )}
                  </div>

                  {selectedAddressId === 'new' && (
                    <div className="checkout-address-section">
                      <h3 className="checkout-address-header">
                        <MapPin size={18} color="#FF6A00" />
                        New Address Details
                      </h3>

                      <div className="checkout-form-group">
                        <label className="checkout-form-label" htmlFor="chk-name">
                          Full Name <span className="req">*</span>
                        </label>
                        <input
                          id="chk-name"
                          type="text"
                          className="checkout-form-input"
                          value={address.name}
                          onChange={e => setAddress({ ...address, name: e.target.value })}
                          placeholder="e.g. Rameshwar Shinde"
                          required
                        />
                      </div>

                      <div className="checkout-form-row-2">
                        <div className="checkout-form-group">
                          <label className="checkout-form-label" htmlFor="chk-phone">
                            Mobile Phone <span className="req">*</span>
                          </label>
                          <input
                            id="chk-phone"
                            type="tel"
                            className="checkout-form-input"
                            value={address.phone}
                            onChange={e => setAddress({ ...address, phone: e.target.value })}
                            placeholder="10-digit mobile number"
                            required
                          />
                        </div>
                        <div className="checkout-form-group">
                          <label className="checkout-form-label" htmlFor="chk-email">
                            Email Address <span className="req">*</span>
                          </label>
                          <input
                            id="chk-email"
                            type="email"
                            className="checkout-form-input"
                            value={address.email}
                            onChange={e => setAddress({ ...address, email: e.target.value })}
                            placeholder="name@example.com"
                            required
                          />
                        </div>
                      </div>

                      <div className="checkout-form-row-3">
                        <div className="checkout-form-group pin-col">
                          <label className="checkout-form-label" htmlFor="chk-pin">
                            PIN Code <span className="req">*</span>
                          </label>
                          <input
                            id="chk-pin"
                            type="text"
                            maxLength={6}
                            className="checkout-form-input"
                            value={address.pincode}
                            onChange={e => setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })}
                            placeholder="6-digit PIN"
                            required
                          />
                        </div>
                        <div className="checkout-form-group state-col">
                          <label className="checkout-form-label" htmlFor="chk-state">
                            State <span className="req">*</span>
                          </label>
                          <Select
                            id="chk-state"
                            styles={customSelectStyles}
                            menuPortalTarget={document.body}
                            options={State.getStatesOfCountry('IN').map(st => ({ label: st.name, value: st.name }))}
                            value={address.state ? { label: address.state, value: address.state } : null}
                            onChange={selectedOption => setAddress({ ...address, state: selectedOption ? selectedOption.value : '', city: '' })}
                            placeholder="Select State"
                            isClearable
                          />
                        </div>
                        <div className="checkout-form-group city-col">
                          <label className="checkout-form-label" htmlFor="chk-city">
                            City / District <span className="req">*</span>
                          </label>
                          <Select
                            id="chk-city"
                            styles={customSelectStyles}
                            menuPortalTarget={document.body}
                            options={address.state ? City.getCitiesOfState('IN', State.getStatesOfCountry('IN').find(s => s.name === address.state)?.isoCode).map(c => ({ label: c.name, value: c.name })) : []}
                            value={address.city ? { label: address.city, value: address.city } : null}
                            onChange={selectedOption => setAddress({ ...address, city: selectedOption ? selectedOption.value : '' })}
                            placeholder="Select City"
                            isDisabled={!address.state}
                            isClearable
                          />
                        </div>
                      </div>

                      <div className="checkout-form-row-street">
                        <div className="checkout-form-group">
                          <label className="checkout-form-label" htmlFor="chk-flatNo">
                            Flat / House No <span className="optional-hint">(Optional)</span>
                          </label>
                          <input
                            id="chk-flatNo"
                            type="text"
                            className="checkout-form-input"
                            value={address.flatNo}
                            onChange={e => setAddress({ ...address, flatNo: e.target.value })}
                            placeholder="Flat 102, Wing B"
                          />
                        </div>
                        <div className="checkout-form-group">
                          <label className="checkout-form-label" htmlFor="chk-street">
                            Building, Street & Area <span className="req">*</span>
                          </label>
                          <input
                            id="chk-street"
                            type="text"
                            className="checkout-form-input"
                            value={address.street}
                            onChange={e => setAddress({ ...address, street: e.target.value })}
                            placeholder="e.g. 100 Footi Rd, Vishrambag"
                            required
                          />
                        </div>
                      </div>

                      <div className="checkout-form-group">
                        <label className="checkout-form-label" htmlFor="chk-landmark">
                          Landmark <span className="optional-hint">(Optional)</span>
                        </label>
                        <input
                          id="chk-landmark"
                          type="text"
                          className="checkout-form-input"
                          value={address.landmark || ''}
                          onChange={e => setAddress({ ...address, landmark: e.target.value })}
                          placeholder="e.g. Near Ganpati Temple, Opposite Post Office"
                        />
                      </div>
                    </div>
                  )}

                  {/* Shipping Options */}
                  <div style={{ marginTop: 24, marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <Truck size={18} color="#FF6A00" />
                      <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>
                        Shipping Method
                      </h3>
                    </div>

                    <div className="shipping-option-card">
                      <div className="shipping-option-left">
                        <div className="shipping-radio-circle">
                          <div className="shipping-radio-inner" />
                        </div>
                        <div className="shipping-option-text">
                          <span className="shipping-option-title">Standard Fertilizer Shipping</span>
                          <span className="shipping-option-desc">Estimated delivery in 2-4 business days</span>
                        </div>
                      </div>
                      <span className="shipping-option-badge">
                        {totalPrice >= 499 ? 'FREE' : '₹99'}
                      </span>
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} id="chk-to-payment">
                    Continue to Payment →
                  </button>
                </form>
              </div>
            )}

            {/* Step 2: Payment Gateways */}
            {step === 2 && (
              <div className="checkout-card">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 20 }}>
                  Select Payment Gateway
                </h2>

                <form onSubmit={handlePlaceOrder}>
                  {/* Gateways */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                    {[
                      {
                        id: 'online',
                        label: 'Online Payment (UPI, Cards, NetBanking)',
                        sublabel: 'Instant confirmation • Google Pay, PhonePe, Paytm, Cards & NetBanking',
                        badge: 'Recommended',
                        badgeColor: '#15803d',
                        badgeBg: '#dcfce7',
                        icon: <CreditCard size={20} color="var(--green-primary)" />
                      },
                      ...(isCodAvailable ? [{
                        id: 'cod',
                        label: 'Cash on Delivery (COD)',
                        sublabel: 'Pay via cash or UPI when your order arrives at your doorstep',
                        badge: 'Available',
                        badgeColor: '#c2410c',
                        badgeBg: '#ffedd5',
                        icon: <Truck size={20} color="#ea580c" />
                      }] : []),
                    ].map(pay => {
                      const isSelected = paymentMethod === pay.id;
                      return (
                        <div
                          key={pay.id}
                          onClick={() => setPaymentMethod(pay.id)}
                          style={{
                            padding: '14px 16px',
                            borderRadius: 'var(--radius-lg)',
                            border: isSelected ? '2px solid var(--green-primary)' : '1.5px solid var(--border)',
                            background: isSelected ? '#f0fdf4' : 'var(--white)',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            boxShadow: isSelected ? '0 4px 14px rgba(45,90,39,0.08)' : 'none',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12
                          }}
                        >
                          {/* Radio circle indicator */}
                          <div style={{
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            border: isSelected ? '6px solid var(--green-primary)' : '2px solid var(--border)',
                            background: '#FFFFFF',
                            flexShrink: 0,
                            transition: 'all 0.15s ease'
                          }} />

                          {/* Icon Container */}
                          <div style={{
                            width: 38,
                            height: 38,
                            borderRadius: 10,
                            background: isSelected ? '#dcfce7' : '#f1f5f9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {pay.icon}
                          </div>

                          {/* Labels */}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)' }}>
                                {pay.label}
                              </span>
                              {pay.badge && (
                                <span style={{
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  color: pay.badgeColor,
                                  background: pay.badgeBg,
                                  padding: '1px 6px',
                                  borderRadius: 4
                                }}>
                                  {pay.badge}
                                </span>
                              )}
                            </div>
                            <p style={{ margin: '2px 0 0 0', fontSize: '0.74rem', color: 'var(--text-medium)', lineHeight: 1.3 }}>
                              {pay.sublabel}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="checkout-payment-actions">
                    <button
                      type="submit"
                      className="btn btn-primary btn-lg checkout-submit-btn"
                      id="chk-place-order"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                          <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                          {paymentMethod === 'online' ? 'Opening Cashfree Gateway...' : 'Confirming COD Order...'}
                        </span>
                      ) : (
                        paymentMethod === 'cod'
                          ? `Verify & Place COD Order (₹${finalTotal})`
                          : `Pay ₹${finalTotal} & Place Order`
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary checkout-back-btn"
                      onClick={() => setStep(1)}
                      disabled={isSubmitting}
                    >
                      <ArrowLeft size={16} /> Back to Shipping Address
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Right Order Summary Sidebar */}
          <div className="checkout-sidebar-col">
            <div className="checkout-card checkout-sidebar-card" style={{ position: 'sticky', top: 100 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 16 }}>
                Order Items ({totalItems})
              </h3>

              <div style={{ maxHeight: 200, overflowY: 'auto', marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {items.map(item => (
                  <div key={`${item.id}-${item.variant?.id}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img src={item.image} alt={item.name} style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8, background: 'var(--green-pale)' }} />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-dark)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-light)' }}>Qty: {item.quantity}</span>
                        {((item.courierType === 'extra' || item.careGuide?.courierType === 'extra') && parseFloat(item.courierCharge || item.careGuide?.courierCharge) > 0) && (
                          <span style={{ fontSize: '0.68rem', color: '#EA580C', background: '#FFF7ED', border: '1px solid #FED7AA', padding: '0 5px', borderRadius: 4, fontWeight: 700 }}>
                            +₹{item.courierCharge || item.careGuide?.courierCharge} courier/ea
                          </span>
                        )}
                        {appliedOffer && (
                          appliedOffer.applyTo === 'ALL' ||
                          (appliedOffer.productIds || []).some(pid =>
                            String(pid).toLowerCase() === String(item.id || item.productId || '').toLowerCase() ||
                            String(pid).toLowerCase() === String(item.slug || '').toLowerCase()
                          )
                        ) && (
                          <span style={{ fontSize: '0.68rem', color: '#c2410c', background: '#fff7ed', border: '1px solid #fed7aa', padding: '0 5px', borderRadius: 4, fontWeight: 700 }}>
                            🎁 Offer Applied
                          </span>
                        )}
                      </div>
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

              {/* Promotional Offer Widget */}
              <div style={{ marginBottom: 16, borderTop: '1px solid var(--border-light)', paddingTop: 16 }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#c2410c', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
                  <Gift size={13} color="#ea580c" /> Promotional Offer
                </span>

                {appliedOffer ? (
                  <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', padding: '8px 12px', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', minWidth: 0 }}>
                      <Gift size={14} color="#ea580c" />
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ color: '#c2410c', display: 'block', fontSize: '0.78rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {appliedOffer.tag || 'OFFER'}: {appliedOffer.title}
                        </strong>
                        <span style={{ fontSize: '0.7rem', color: '#9a3412' }}>
                          {appliedOffer.discountType === 'PERCENTAGE' ? `${appliedOffer.discountValue}% OFF` : `₹${appliedOffer.discountValue} FLAT OFF`}
                        </span>
                      </div>
                    </div>
                    <button onClick={handleRemoveOffer} style={{ background: 'none', border: 'none', color: '#ea580c', cursor: 'pointer', padding: 2 }} title="Remove Offer">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {availableOffers.filter(o => o.isActive !== false).slice(0, 2).map((o, idx) => (
                      <div
                        key={o.id || idx}
                        style={{
                          border: '1px solid #fed7aa',
                          background: '#fffaf5',
                          borderRadius: 6,
                          padding: '6px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 6
                        }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <span style={{ fontSize: '0.64rem', fontWeight: 800, color: '#ea580c', textTransform: 'uppercase' }}>{o.tag || 'SPECIAL'}</span>
                          <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: 600, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplyOffer(o)}
                          style={{
                            background: '#ea580c',
                            color: '#fff',
                            border: 'none',
                            padding: '3px 8px',
                            borderRadius: 4,
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          Apply
                        </button>
                      </div>
                    ))}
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

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 9, fontSize: '0.86rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                  <span>Items Subtotal</span>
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

                {/* GST Tax Line Item */}
                {gstAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span>Estimated GST</span>
                      <span style={{ fontSize: '0.72rem', color: '#64748B', background: '#F1F5F9', padding: '1px 6px', borderRadius: 4 }}>
                        {isGstExtra ? 'Extra' : 'Included'}
                      </span>
                    </div>
                    <span style={{ fontWeight: 600, color: isGstExtra ? 'var(--text-dark)' : 'var(--text-light)' }}>
                      +₹{gstAmount}
                    </span>
                  </div>
                )}

                {/* Shipping & Delivery Fee */}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>Delivery Fee</span>
                    {isFreeDelivery && (
                      <span style={{ fontSize: '0.72rem', color: 'var(--green-primary)', background: 'var(--green-pale)', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>
                        Free above ₹{freeShippingThreshold}
                      </span>
                    )}
                  </div>
                  <span style={{ color: isFreeDelivery ? 'var(--green-primary)' : 'var(--text-dark)', fontWeight: 700 }}>
                    {isFreeDelivery ? 'FREE 🚚' : `+₹${deliveryFee}`}
                  </span>
                </div>

                {/* Handling Fee */}
                {handlingFee > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-medium)' }}>
                    <span>Packaging & Handling</span>
                    <span style={{ fontWeight: 600 }}>+₹{handlingFee}</span>
                  </div>
                )}

                {/* Points Redeemed */}
                {pointsToUse > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green-primary)' }}>
                    <span>Points Redeemed</span>
                    <span style={{ fontWeight: 700 }}>-₹{pointsToUse}</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-dark)', paddingTop: 10, borderTop: '2px solid var(--border-light)', marginTop: 4 }}>
                  <span>Total Payable</span>
                  <span style={{ color: 'var(--green-primary)' }}>₹{orderComplete && confirmedOrderTotal ? confirmedOrderTotal : finalTotal}</span>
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
        orderTotal={confirmedOrderTotal || finalTotal}
        address={confirmedAddress || (selectedAddressId === 'new' ? address : (savedAddresses.find(a => a.id === selectedAddressId) || savedAddresses[0] || address))}
        paymentMethod={confirmedPaymentMethod || paymentMethod}
      />

      {/* Payment Processing & Gateway Loading Overlay */}
      {isSubmitting && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(7, 22, 16, 0.75)',
          backdropFilter: 'blur(6px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '24px',
            padding: '36px 40px',
            maxWidth: 440,
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 24px 48px rgba(0,0,0,0.22)',
            border: '1px solid var(--border-light)',
            position: 'relative'
          }}>
            {/* Close / Cancel Button */}
            <button
              type="button"
              onClick={() => {
                setIsSubmitting(false);
                showToast('Payment process cancelled.', 'cart');
              }}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                background: 'var(--off-white)',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-medium)',
                transition: 'all 0.2s'
              }}
              title="Cancel Payment"
            >
              <X size={18} />
            </button>

            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'var(--green-pale)',
              margin: '0 auto 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div style={{
                width: 30,
                height: 30,
                border: '3px solid var(--green-mint)',
                borderTopColor: 'var(--green-primary)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
              }} />
            </div>

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: 8 }}>
              {paymentMethod === 'online' ? 'Opening Payment Gateway' : 'Creating Your Order'}
            </h3>

            <p style={{ fontSize: '0.88rem', color: 'var(--text-medium)', margin: 0, lineHeight: 1.5 }}>
              {paymentMethod === 'online'
                ? 'Connecting to Cashfree secure checkout. If you cancelled or need to retry, click Cancel below.'
                : 'Please wait while we process your order details...'}
            </p>

            {/* Cancel Payment Action Button */}
            <button
              type="button"
              onClick={() => {
                setIsSubmitting(false);
                showToast('Payment process cancelled. You can select another method or retry.', 'cart');
              }}
              style={{
                marginTop: 20,
                width: '100%',
                padding: '11px 18px',
                borderRadius: 14,
                background: '#FFF1F2',
                color: '#E11D48',
                border: '1px solid #FECDD3',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6
              }}
            >
              <X size={16} /> Cancel Payment & Return to Checkout
            </button>

            <div style={{ marginTop: 16, fontSize: '0.78rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <ShieldCheck size={16} color="var(--green-primary)" /> 256-Bit Encrypted & Secure Payment
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Address Modal Dialog */}
      {addressModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(7, 22, 16, 0.7)',
          backdropFilter: 'blur(6px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20
        }} onClick={(e) => { if (e.target === e.currentTarget) setAddressModalOpen(false); }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '24px',
            padding: '32px 36px',
            maxWidth: 540,
            width: '100%',
            boxShadow: '0 24px 48px rgba(0,0,0,0.18)',
            border: '1px solid var(--border-light)',
            position: 'relative',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid var(--border-light)', paddingBottom: 16 }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-dark)', margin: 0 }}>
                  {editingAddressId ? 'Edit Address' : 'Add New Shipping Address'}
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-medium)' }}>
                  {editingAddressId ? 'Update your delivery destination details' : 'Save address to your account for faster checkout'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAddressModalOpen(false)}
                style={{ background: 'var(--off-white)', border: 'none', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-dark)' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveAddressSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="checkout-form-group">
                  <label className="checkout-form-label">
                    Full Name <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="checkout-form-input"
                    value={addressFormData.name}
                    onChange={e => setAddressFormData({ ...addressFormData, name: e.target.value })}
                    placeholder="e.g. Rameshwar Shinde"
                    required
                  />
                </div>

                <div className="checkout-form-row-2">
                  <div className="checkout-form-group">
                    <label className="checkout-form-label">
                      Mobile Number <span className="req">*</span>
                    </label>
                    <input
                      type="tel"
                      className="checkout-form-input"
                      value={addressFormData.mobile}
                      onChange={e => setAddressFormData({ ...addressFormData, mobile: e.target.value })}
                      placeholder="10-digit mobile number"
                      required
                    />
                  </div>
                  <div className="checkout-form-group">
                    <label className="checkout-form-label">Address Type</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {['Home', 'Work', 'Other'].map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setAddressFormData({ ...addressFormData, type })}
                          style={{
                            flex: 1,
                            height: 44,
                            borderRadius: 10,
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            border: addressFormData.type === type ? '2px solid #FF6A00' : '1.5px solid #E2E8F0',
                            background: addressFormData.type === type ? '#FFF6E9' : '#FFF',
                            color: addressFormData.type === type ? '#FF6A00' : '#475569',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="checkout-form-row-3">
                  <div className="checkout-form-group pin-col">
                    <label className="checkout-form-label">
                      PIN Code <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      className="checkout-form-input"
                      value={addressFormData.zip}
                      onChange={e => setAddressFormData({ ...addressFormData, zip: e.target.value.replace(/\D/g, '') })}
                      placeholder="6-digit PIN"
                      required
                    />
                  </div>
                  <div className="checkout-form-group state-col">
                    <label className="checkout-form-label">
                      State <span className="req">*</span>
                    </label>
                    <Select
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      options={State.getStatesOfCountry('IN').map(st => ({ label: st.name, value: st.name }))}
                      value={addressFormData.state ? { label: addressFormData.state, value: addressFormData.state } : null}
                      onChange={selectedOption => setAddressFormData({ ...addressFormData, state: selectedOption ? selectedOption.value : '', city: '' })}
                      placeholder="Select State"
                      isClearable
                    />
                  </div>
                  <div className="checkout-form-group city-col">
                    <label className="checkout-form-label">
                      City / District <span className="req">*</span>
                    </label>
                    <Select
                      styles={customSelectStyles}
                      menuPortalTarget={document.body}
                      options={addressFormData.state ? City.getCitiesOfState('IN', State.getStatesOfCountry('IN').find(s => s.name === addressFormData.state)?.isoCode).map(c => ({ label: c.name, value: c.name })) : []}
                      value={addressFormData.city ? { label: addressFormData.city, value: addressFormData.city } : null}
                      onChange={selectedOption => setAddressFormData({ ...addressFormData, city: selectedOption ? selectedOption.value : '' })}
                      placeholder="Select City"
                      isDisabled={!addressFormData.state}
                      isClearable
                    />
                  </div>
                </div>

                <div className="checkout-form-row-street">
                  <div className="checkout-form-group">
                    <label className="checkout-form-label">
                      Flat / House No <span className="optional-hint">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      className="checkout-form-input"
                      value={addressFormData.flatNo}
                      onChange={e => setAddressFormData({ ...addressFormData, flatNo: e.target.value })}
                      placeholder="Flat 102, Wing B"
                    />
                  </div>
                  <div className="checkout-form-group">
                    <label className="checkout-form-label">
                      Building & Street <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="checkout-form-input"
                      value={addressFormData.street}
                      onChange={e => setAddressFormData({ ...addressFormData, street: e.target.value })}
                      placeholder="e.g. 100 Footi Rd, Vishrambag"
                      required
                    />
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 4 }}>
                  <input
                    type="checkbox"
                    checked={addressFormData.isDefault}
                    onChange={e => setAddressFormData({ ...addressFormData, isDefault: e.target.checked })}
                    style={{ width: 16, height: 16, accentColor: 'var(--green-primary)' }}
                  />
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-dark)' }}>Set as default address</span>
                </label>

                <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setAddressModalOpen(false)}
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ flex: 1.5, justifyContent: 'center' }}
                  >
                    {editingAddressId ? 'Update Address' : 'Save Address'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Mobile Verification Modal Overlay */}
      {otpModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(7, 22, 16, 0.75)',
          backdropFilter: 'blur(6px)',
          zIndex: 10000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '24px',
            padding: '32px 36px',
            maxWidth: 440,
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 24px 48px rgba(0,0,0,0.22)',
            border: '1px solid var(--border-light)',
            position: 'relative'
          }}>
            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                setOtpModalOpen(false);
                setOrderOtp('');
              }}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-light)',
                padding: 4,
                borderRadius: '50%'
              }}
              title="Close"
            >
              <X size={20} />
            </button>

            {/* WhatsApp Badge Icon */}
            <div style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: '#E8F5E9',
              border: '2px solid #25D366',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              color: '#25D366'
            }}>
              <MessageSquare size={30} />
            </div>

            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.35rem',
              fontWeight: 800,
              color: 'var(--text-dark)',
              marginBottom: 8
            }}>
              {paymentMethod === 'cod' ? 'Verify WhatsApp for COD' : 'Confirm Mobile Number'}
            </h3>

            <p style={{
              fontSize: '0.88rem',
              color: 'var(--text-medium)',
              lineHeight: 1.5,
              marginBottom: 20
            }}>
              {paymentMethod === 'cod'
                ? 'To confirm your Cash on Delivery order, a 6-digit verification code was dispatched to your WhatsApp at '
                : 'To confirm your order, a 6-digit verification code was dispatched to your WhatsApp at '}
              <strong style={{ color: 'var(--green-primary)' }}>+{otpTargetPhone}</strong>.
            </p>

            <form onSubmit={handleVerifyOrderOtp}>
              <div style={{ marginBottom: 20 }}>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="• • • • • •"
                  value={orderOtp}
                  onChange={(e) => setOrderOtp(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                  style={{
                    width: '100%',
                    height: 52,
                    fontSize: '1.75rem',
                    fontWeight: 800,
                    letterSpacing: '8px',
                    textAlign: 'center',
                    border: '2px solid var(--green-mint)',
                    borderRadius: '12px',
                    outline: 'none',
                    background: '#F8FAF8',
                    color: 'var(--text-dark)',
                    transition: 'border-color 0.2s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--green-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--green-mint)'}
                />
              </div>

              {/* Resend Code Action */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.82rem',
                marginBottom: 24,
                color: 'var(--text-medium)'
              }}>
                <span>Didn't receive the code?</span>
                {otpCountdown > 0 ? (
                  <span style={{ color: 'var(--text-light)', fontWeight: 600 }}>
                    Resend in {otpCountdown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => triggerSendOrderOtp(otpTargetPhone)}
                    disabled={otpSending}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--green-primary)',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: 0
                    }}
                  >
                    <RefreshCw size={13} className={otpSending ? 'animate-spin' : ''} />
                    {otpSending ? 'Sending...' : 'Resend on WhatsApp'}
                  </button>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  type="button"
                  onClick={() => {
                    setOtpModalOpen(false);
                    setStep(1); // take user back to edit phone if needed
                  }}
                  className="btn btn-secondary"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  Edit Number
                </button>
                <button
                  type="submit"
                  disabled={otpVerifying || orderOtp.length < 4}
                  className="btn btn-primary"
                  style={{
                    flex: 1.6,
                    justifyContent: 'center',
                    opacity: (otpVerifying || orderOtp.length < 4) ? 0.7 : 1,
                    cursor: (otpVerifying || orderOtp.length < 4) ? 'not-allowed' : 'pointer',
                    background: '#25D366',
                    borderColor: '#25D366'
                  }}
                >
                  {otpVerifying ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 16, height: 16, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                      Verifying...
                    </span>
                  ) : (
                    'Verify & Confirm Order'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        .checkout-step-tabs {
          display: flex;
          gap: 0;
          margin-bottom: 24px;
          border-bottom: 2px solid var(--border-light);
        }
        .checkout-step-tab {
          flex: 1;
          padding: 14px 16px;
          font-size: 0.95rem;
          font-weight: 700;
          background: transparent;
          border: none;
          cursor: pointer;
          color: var(--text-medium);
          border-bottom: 3px solid transparent;
          margin-bottom: -2px;
          transition: all 0.2s ease;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .checkout-step-tab.active {
          color: var(--green-primary);
          border-bottom: 3px solid var(--green-primary);
        }
        .checkout-step-tab .step-badge {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 800;
          background: #E2E8F0;
          color: #475569;
          transition: all 0.2s;
        }
        .checkout-step-tab.active .step-badge {
          background: var(--green-primary);
          color: #FFFFFF;
        }
        .step-text-short {
          display: none;
        }
        .checkout-card {
          background: var(--white);
          padding: 32px;
          border-radius: var(--radius-xl);
          border: 1px solid var(--border-light);
          box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        }
        .checkout-payment-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }
        .checkout-submit-btn {
          flex: 1;
          justify-content: center;
          padding: 14px 20px;
          font-size: 1rem;
          font-weight: 700;
          box-shadow: 0 4px 14px rgba(45,90,39,0.2);
        }
        .checkout-back-btn {
          padding: 14px 18px;
          font-size: 0.9rem;
          font-weight: 600;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        /* ── Compact Modern Address Form Styles ── */
        .checkout-address-section {
          background: #FFFFFF;
          border: 1px solid #E8EEEC;
          border-radius: 16px;
          padding: 24px;
          margin-top: 16px;
          margin-bottom: 20px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
        }
        .checkout-address-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 1.05rem;
          font-weight: 800;
          color: #0F172A;
          margin: 0 0 16px 0;
          padding-bottom: 12px;
          border-bottom: 1px solid #F1F5F9;
        }
        .checkout-form-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        .checkout-form-row-3 {
          display: grid;
          grid-template-columns: 1fr 1.2fr 1.2fr;
          gap: 14px;
        }
        .checkout-form-row-street {
          display: grid;
          grid-template-columns: 1fr 1.6fr;
          gap: 14px;
        }
        .checkout-form-group {
          margin-bottom: 14px;
          display: flex;
          flex-direction: column;
        }
        .checkout-form-label {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.82rem;
          font-weight: 700;
          color: #1E293B;
          margin-bottom: 6px;
        }
        .checkout-form-label .req {
          color: #EF4444;
          font-weight: 800;
        }
        .checkout-form-label .optional-hint {
          font-size: 0.74rem;
          font-weight: 500;
          color: #64748B;
          margin-left: 4px;
        }
        .checkout-form-input {
          width: 100%;
          height: 44px;
          padding: 10px 14px;
          border: 1.5px solid #E2E8F0;
          border-radius: 10px;
          font-size: 0.9rem;
          font-weight: 500;
          color: #0F172A;
          background: #FFFFFF !important;
          transition: all 0.2s ease;
          outline: none;
          box-sizing: border-box;
          font-family: inherit;
        }
        .checkout-form-input:focus {
          border-color: #FF6A00 !important;
          box-shadow: 0 0 0 3px rgba(255, 106, 0, 0.12) !important;
          background: #FFFFFF !important;
        }
        .checkout-form-input::placeholder {
          color: #94A3B8;
          font-weight: 400;
        }
        .checkout-form-input:-webkit-autofill,
        .checkout-form-input:-webkit-autofill:hover,
        .checkout-form-input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0px 1000px #FFFFFF inset !important;
          -webkit-text-fill-color: #0F172A !important;
          transition: background-color 5000s ease-in-out 0s;
        }

        /* Shipping Option Card */
        .shipping-option-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 18px;
          border-radius: 14px;
          border: 1.5px solid #FF6A00;
          background: #FFF9F5;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .shipping-option-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          flex: 1;
        }
        .shipping-radio-circle {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid #FF6A00;
          background: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .shipping-radio-inner {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #FF6A00;
        }
        .shipping-option-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .shipping-option-title {
          font-size: 0.9rem;
          font-weight: 700;
          color: #1E293B;
          line-height: 1.3;
        }
        .shipping-option-desc {
          font-size: 0.76rem;
          color: #64748B;
          margin-top: 2px;
        }
        .shipping-option-badge {
          font-size: 0.78rem;
          font-weight: 800;
          color: #15803D;
          background: #DCFCE7;
          border: 1px solid #BBF7D0;
          padding: 4px 12px;
          border-radius: 8px;
          flex-shrink: 0;
          letter-spacing: 0.04em;
        }

        @media (max-width: 900px) {
          .checkout-grid {
            display: flex !important;
            flex-direction: column !important;
            gap: 20px !important;
            padding-bottom: 75px !important;
          }
          /* In Step 2 on mobile: Order items & summary on TOP, Payment gateway & Pay button BELOW */
          .checkout-grid.step-2 .checkout-sidebar-col {
            order: 1 !important;
          }
          .checkout-grid.step-2 .checkout-funnel-col {
            order: 2 !important;
          }
          .checkout-sidebar-card {
            position: static !important;
            top: auto !important;
          }
        }

        @media (max-width: 640px) {
          .checkout-card {
            padding: 18px 14px !important;
            border-radius: 14px !important;
          }
          .checkout-step-tab {
            padding: 10px 8px !important;
            font-size: 0.85rem !important;
            gap: 6px !important;
          }
          .step-text-full {
            display: none !important;
          }
          .step-text-short {
            display: inline !important;
          }
          .checkout-payment-actions {
            flex-direction: column !important;
            gap: 10px !important;
            width: 100% !important;
          }
          .checkout-submit-btn {
            width: 100% !important;
            padding: 14px 16px !important;
            font-size: 0.92rem !important;
            white-space: normal !important;
            text-align: center !important;
            line-height: 1.35 !important;
          }
          .checkout-back-btn {
            width: 100% !important;
            padding: 11px 16px !important;
            font-size: 0.84rem !important;
            justify-content: center !important;
          }
          /* Responsive Form Collapsing on Mobile */
          .checkout-address-section {
            padding: 16px 12px !important;
            border-radius: 14px !important;
          }
          .checkout-form-row-2 {
            display: flex !important;
            flex-direction: column !important;
            gap: 12px !important;
          }
          .checkout-form-row-3 {
            display: flex !important;
            flex-direction: column !important;
            gap: 12px !important;
          }
          .checkout-form-row-street {
            display: flex !important;
            flex-direction: column !important;
            gap: 12px !important;
          }
          .checkout-form-group {
            margin-bottom: 12px !important;
          }
          .checkout-form-input {
            height: 42px !important;
            font-size: 0.88rem !important;
            padding: 8px 12px !important;
          }
          .shipping-option-card {
            padding: 12px 14px !important;
          }
          .shipping-option-title {
            font-size: 0.84rem !important;
          }
          .shipping-option-badge {
            padding: 3px 8px !important;
            font-size: 0.74rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default CheckoutPage;
