export const coupons = [
  {
    code: 'Sunttekagro10',
    discountPercent: 10,
    minSpend: 1499,
    description: '10% OFF on orders above ₹1,499',
    badge: 'Popular',
    type: 'percent'
  },
  {
    code: 'PLANT15',
    discountPercent: 15,
    minSpend: 1999,
    description: '15% OFF on orders above ₹1,999',
    badge: 'Best Savings',
    type: 'percent'
  },
  {
    code: 'WELCOME20',
    discountPercent: 20,
    minSpend: 999,
    description: '20% OFF for new plant parents on orders above ₹999',
    badge: 'New User',
    type: 'percent'
  },
  {
    code: 'FREESHIP',
    discountPercent: 0,
    minSpend: 0,
    description: 'Free Shipping on any order',
    badge: 'Free Shipping',
    type: 'shipping'
  }
];

export const getAdminCoupons = () => {
  try {
    const saved = localStorage.getItem('Sunttekagro_admin_coupons');
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error(e);
  }
  return coupons;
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

export const validateCoupon = (code, totalPrice) => {
  const clean = code?.trim()?.toUpperCase();
  const list = getAdminCoupons();
  const found = list.find(c => c.code === clean);
  
  if (!found) {
    return { valid: false, error: 'Invalid coupon code. Please try a valid code.' };
  }
  if (found.maxUses && (found.usedCount || 0) >= found.maxUses) {
    return { valid: false, error: `Coupon code ${found.code} has reached its usage limit.` };
  }
  if (totalPrice < found.minSpend) {
    return { valid: false, error: `Code ${found.code} requires a minimum order of ₹${found.minSpend}. Add ₹${found.minSpend - totalPrice} more.` };
  }
  const discountAmount = found.type === 'percent' ? Math.round((totalPrice * found.discountPercent) / 100) : 0;
  return { valid: true, coupon: found, discountAmount };
};
