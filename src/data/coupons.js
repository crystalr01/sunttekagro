export const initialCoupons = [
  {
    code: 'Sunttekagro10',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    discountPercent: 10,
    minSpend: 1499,
    description: '10% OFF on orders above ₹1,499',
    badge: 'Popular',
    type: 'percent',
    applyTo: 'ALL',
    productIds: [],
    isActive: true
  },
  {
    code: 'PLANT15',
    discountType: 'PERCENTAGE',
    discountValue: 15,
    discountPercent: 15,
    minSpend: 1999,
    description: '15% OFF on orders above ₹1,999',
    badge: 'Best Savings',
    type: 'percent',
    applyTo: 'ALL',
    productIds: [],
    isActive: true
  },
  {
    code: 'WELCOME20',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    discountPercent: 20,
    minSpend: 999,
    description: '20% OFF for new plant parents on orders above ₹999',
    badge: 'New User',
    type: 'percent',
    applyTo: 'ALL',
    productIds: [],
    isActive: true
  },
  {
    code: 'FREESHIP',
    discountType: 'PERCENTAGE',
    discountValue: 0,
    discountPercent: 0,
    minSpend: 0,
    description: 'Free Shipping on any order',
    badge: 'Free Shipping',
    type: 'shipping',
    applyTo: 'ALL',
    productIds: [],
    isActive: true
  }
];

export const coupons = initialCoupons;

export const getAdminCoupons = () => {
  try {
    const saved = localStorage.getItem('Sunttekagro_admin_coupons');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed to parse local coupons:', e);
  }
  return initialCoupons;
};

export const incrementCouponUsage = (code) => {
  if (!code) return;
  const list = getAdminCoupons();
  const updated = list.map(c => {
    if (c.code === code) {
      return { ...c, usedCount: (c.usedCount || 0) + 1 };
    }
    return c;
  });
  try {
    localStorage.setItem('Sunttekagro_admin_coupons', JSON.stringify(updated));
  } catch (e) {
    console.error(e);
  }
};

/**
 * Validates a coupon code locally (or from cached coupon storage).
 * Supports both signatures:
 *   validateCoupon(code, items, totalPrice)
 *   validateCoupon(code, totalPrice)
 */
export const validateCoupon = (code, itemsOrTotal, optionalTotal) => {
  const clean = code?.trim()?.toUpperCase();
  if (!clean) {
    return { valid: false, error: 'Please enter a coupon code.' };
  }

  const list = getAdminCoupons();
  const found = list.find(c => c.code?.toUpperCase() === clean);

  if (!found) {
    return { valid: false, error: `Invalid coupon code "${clean}". Please check the code and try again.` };
  }

  if (found.isActive === false) {
    return { valid: false, error: `Coupon code "${found.code}" is currently disabled.` };
  }

  if (found.maxUses && (found.usedCount || 0) >= found.maxUses) {
    return { valid: false, error: `Coupon code "${found.code}" has reached its maximum usage limit.` };
  }

  let cartItems = [];
  let cartTotal = 0;

  if (Array.isArray(itemsOrTotal)) {
    cartItems = itemsOrTotal;
    cartTotal = Number(optionalTotal !== undefined ? optionalTotal : cartItems.reduce((acc, i) => acc + (Number(i.price || 0) * Number(i.quantity || 1)), 0));
  } else {
    cartTotal = Number(itemsOrTotal || 0);
  }

  const minSpend = Number(found.minSpend || 0);
  if (cartTotal < minSpend) {
    return { 
      valid: false, 
      error: `Code "${found.code}" requires a minimum order of ₹${minSpend.toLocaleString('en-IN')}. Add ₹${(minSpend - cartTotal).toLocaleString('en-IN')} more.` 
    };
  }

  const applyTo = (found.applyTo || 'ALL').toUpperCase();
  const discountType = (found.discountType || (found.type === 'fixed' ? 'FIXED' : 'PERCENTAGE')).toUpperCase();
  const discountValue = Number(found.discountValue !== undefined ? found.discountValue : (found.discountPercent || 0));

  let eligibleAmount = 0;
  let eligibleItems = [];

  if (applyTo === 'SPECIFIC') {
    const allowedIds = (found.productIds || []).map(id => String(id).toLowerCase());

    eligibleItems = cartItems.filter(item => {
      const pId = String(item.productId || item.id || '').toLowerCase();
      const pSlug = String(item.slug || '').toLowerCase();
      return allowedIds.includes(pId) || allowedIds.includes(pSlug);
    });

    if (cartItems.length > 0 && eligibleItems.length === 0) {
      return {
        valid: false,
        error: `Coupon "${found.code}" is applicable only to specific selected products that are currently not in your cart.`
      };
    }

    eligibleAmount = eligibleItems.reduce((acc, item) => {
      return acc + (Number(item.price || 0) * Number(item.quantity || 1));
    }, 0);
  } else {
    // ALL Products
    if (cartItems.length > 0) {
      eligibleAmount = cartItems.reduce((acc, item) => {
        return acc + (Number(item.price || 0) * Number(item.quantity || 1));
      }, 0);
    } else {
      eligibleAmount = cartTotal;
    }
    eligibleItems = cartItems;
  }

  if (eligibleAmount <= 0) {
    return { valid: false, error: 'No eligible items found in cart for this coupon.' };
  }

  let calculatedDiscount = 0;
  if (discountType === 'PERCENTAGE') {
    calculatedDiscount = Math.round((eligibleAmount * discountValue) / 100);
  } else {
    calculatedDiscount = Math.round(discountValue);
  }

  const finalDiscount = Math.max(0, Math.min(calculatedDiscount, Math.round(eligibleAmount)));

  return {
    valid: true,
    coupon: found,
    discountAmount: finalDiscount,
    eligibleAmount: Math.round(eligibleAmount),
    applyTo,
    eligibleItemCount: eligibleItems.length
  };
};

/**
 * Validates a coupon code by calling the backend API with fallback to local rules.
 */
export const validateCouponWithApi = async (code, items, totalPrice) => {
  try {
    const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, items, totalPrice })
    });
    const data = await res.json();
    if (res.ok && data.valid) {
      return data;
    }
    return { valid: false, error: data.message || data.error || 'Invalid coupon code.' };
  } catch (err) {
    console.warn('Coupon API validation failed, falling back to local validation:', err.message);
    return validateCoupon(code, items, totalPrice);
  }
};
