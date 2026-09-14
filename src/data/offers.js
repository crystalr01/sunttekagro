// src/data/offers.js
import { apiFetch } from '../api/axios';

export const defaultOffers = [
  {
    id: 'offer-1',
    tag: 'BUY ANY BUNDLE',
    title: 'Buy Any 4 @ ₹799',
    subtitle: 'WITH GROPOT INCLUDED',
    img: '/images/bundle_offer_1.png',
    link: '/collections/fertilizers',
    discountType: 'PERCENTAGE',
    discountValue: 15,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 799,
    isActive: true
  },
  {
    id: 'offer-2',
    tag: 'KRISH POT SPECIAL',
    title: 'Flat ₹200 OFF on Orders Above ₹999',
    subtitle: 'WITH KRISH POT INCLUDED',
    img: '/images/bundle_offer_2.png',
    link: '/collections/fertilizers',
    discountType: 'FIXED',
    discountValue: 200,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 999,
    isActive: true
  },
  {
    id: 'offer-3',
    tag: 'LAGOS POT COMBO',
    title: '20% OFF on Premium Care Packs',
    subtitle: 'WITH LAGOS POT INCLUDED',
    img: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=800&h=600&fit=crop',
    link: '/collections/fertilizers',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 1199,
    isActive: true
  }
];

export const getAdminOffers = () => {
  try {
    const saved = localStorage.getItem('Sunttekagro_admin_offers');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed to load admin offers from localStorage', e);
  }
  return defaultOffers;
};

/**
 * Pure client-side validation and calculation for offers
 */
export const validateOffer = (offer, items = [], totalPrice = 0) => {
  if (!offer) {
    return { valid: false, message: 'Invalid offer selected.' };
  }

  if (offer.isActive === false) {
    return { valid: false, message: `Offer "${offer.title}" is currently inactive.` };
  }

  const subtotal = Number(totalPrice || 0);
  const minSpend = Number(offer.minSpend || 0);
  if (subtotal < minSpend) {
    return {
      valid: false,
      message: `Offer "${offer.title}" requires a minimum spend of ₹${minSpend.toLocaleString('en-IN')}. Add ₹${(minSpend - subtotal).toLocaleString('en-IN')} more to qualify.`
    };
  }

  let eligibleAmount = 0;
  let eligibleItems = [];
  const cartItems = Array.isArray(items) ? items : [];

  if (offer.applyTo === 'SPECIFIC') {
    const allowedIds = (offer.productIds || []).map(id => String(id).toLowerCase());
    eligibleItems = cartItems.filter(item => {
      const pId = String(item.productId || item.id || '').toLowerCase();
      const pSlug = String(item.slug || '').toLowerCase();
      return allowedIds.includes(pId) || allowedIds.includes(pSlug);
    });

    if (eligibleItems.length === 0) {
      return {
        valid: false,
        message: `Offer "${offer.title}" is applicable only to specific products. Please add eligible items to your cart.`
      };
    }

    eligibleAmount = eligibleItems.reduce((acc, item) => {
      const p = Number(item.price || 0);
      const q = Number(item.quantity || 1);
      return acc + (p * q);
    }, 0);
  } else {
    if (cartItems.length > 0) {
      eligibleAmount = cartItems.reduce((acc, item) => {
        const p = Number(item.price || 0);
        const q = Number(item.quantity || 1);
        return acc + (p * q);
      }, 0);
    } else {
      eligibleAmount = subtotal;
    }
    eligibleItems = cartItems;
  }

  if (eligibleAmount <= 0) {
    return { valid: false, message: 'Eligible items total is zero.' };
  }

  const discType = (offer.discountType || 'PERCENTAGE').toUpperCase();
  const discVal = Number(offer.discountValue || 0);
  const buyQty = Math.max(1, parseInt(offer.buyQty, 10) || 1);
  const getQty = Math.max(1, parseInt(offer.getQty, 10) || 1);

  let rawDiscount = 0;
  if (discType === 'BOGO' || discType === 'BUY_X_GET_Y') {
    const bundleSize = buyQty + getQty;
    const individualUnits = [];
    eligibleItems.forEach(item => {
      const pPrice = Number(item.price || 0);
      const pQty = Math.max(1, Number(item.quantity || 1));
      for (let i = 0; i < pQty; i++) {
        individualUnits.push(pPrice);
      }
    });

    const totalEligibleQty = individualUnits.length;
    if (totalEligibleQty < bundleSize) {
      const needed = bundleSize - totalEligibleQty;
      return {
        valid: false,
        message: `Offer requires purchasing at least ${bundleSize} items (Buy ${buyQty} Get ${getQty} Free). Please add ${needed} more eligible item${needed > 1 ? 's' : ''} to your cart.`
      };
    }

    individualUnits.sort((a, b) => a - b);
    const bundles = Math.floor(totalEligibleQty / bundleSize);
    const freeUnitsCount = bundles * getQty;
    const freeUnits = individualUnits.slice(0, freeUnitsCount);
    rawDiscount = Math.round(freeUnits.reduce((sum, p) => sum + p, 0));
  } else if (discType === 'PERCENTAGE') {
    rawDiscount = Math.round((eligibleAmount * discVal) / 100);
  } else {
    rawDiscount = Math.round(discVal);
  }

  const finalDiscount = Math.max(0, Math.min(rawDiscount, Math.round(eligibleAmount)));

  return {
    valid: true,
    offer,
    discount: finalDiscount,
    discountAmount: finalDiscount,
    eligibleAmount: Math.round(eligibleAmount),
    applyTo: offer.applyTo || 'ALL',
    eligibleProductIds: offer.productIds || [],
    eligibleItemCount: eligibleItems.length,
    message: discType === 'BOGO' || discType === 'BUY_X_GET_Y'
      ? `Buy ${buyQty} Get ${getQty} Free applied! You saved ₹${finalDiscount.toLocaleString('en-IN')}`
      : discType === 'PERCENTAGE'
        ? `${discVal}% off applied! You saved ₹${finalDiscount.toLocaleString('en-IN')}`
        : `Flat ₹${finalDiscount.toLocaleString('en-IN')} off applied!`
  };
};

/**
 * Validate offer against backend API with local fallback
 */
export const validateOfferWithApi = async (offerId, items = [], totalPrice = 0) => {
  if (!offerId) {
    return { valid: false, message: 'Please select an offer' };
  }

  try {
    const data = await apiFetch('/offers/validate', {
      method: 'POST',
      body: JSON.stringify({ offerId, items, totalPrice })
    });

    const finalDisc = data.discount !== undefined ? data.discount : data.discountAmount;
    const isBogo = data.offer?.discountType === 'BOGO' || data.offer?.discountType === 'BUY_X_GET_Y';

    return {
      valid: true,
      offer: data.offer,
      discount: finalDisc,
      discountAmount: finalDisc,
      eligibleAmount: data.eligibleAmount,
      applyTo: data.applyTo,
      eligibleProductIds: data.eligibleProductIds,
      eligibleItemCount: data.eligibleItemCount,
      message: isBogo
        ? `Buy ${data.offer?.buyQty || 1} Get ${data.offer?.getQty || 1} Free applied! You saved ₹${finalDisc.toLocaleString('en-IN')}`
        : data.offer?.discountType === 'FIXED'
          ? `Flat ₹${finalDisc.toLocaleString('en-IN')} off applied!`
          : `${data.offer?.discountValue}% off applied! You saved ₹${finalDisc.toLocaleString('en-IN')}`
    };
  } catch (err) {
    // If network or offline, attempt fallback
    const allOffers = getAdminOffers();
    const fallbackOffer = allOffers.find(o => String(o.id) === String(offerId));
    if (fallbackOffer) {
      return validateOffer(fallbackOffer, items, totalPrice);
    }
    return {
      valid: false,
      message: err.message || 'Failed to validate offer.'
    };
  }
};
