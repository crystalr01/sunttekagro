// src/data/offers.js
import { apiFetch } from '../api/axios';
import { getAllProducts } from './products';

export const defaultOffers = [
  {
    id: 'offer-gm-126-b1g1',
    tag: 'BUY 1 GET 1 FREE',
    title: 'GREENO MEALL GARDEN @126',
    subtitle: 'Courier charges Rs 45 within State/Other state 60 per kg',
    desc: 'Buy 1 Get 1 Free - Courier charges Rs 45 within State/Other state 60 per kg',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 1,
    getQty: 1,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-126-b2g3',
    tag: 'BUY 2 GET 3 FREE',
    title: 'GREENO MEALL GARDEN @126',
    subtitle: 'Courier charges Rs 33 within State/Other state 45 per kg',
    desc: 'Buy 2 Get 3 Free - Courier charges Rs 33 within State/Other state 45 per kg',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 2,
    getQty: 3,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-126-b3g4',
    tag: 'BUY 3 GET 4 FREE',
    title: 'GREENO MEALL GARDEN @126',
    subtitle: 'Courier charges Rs 33 within State/Other state 45 per kg',
    desc: 'Buy 3 Get 4 Free - Courier charges Rs 33 within State/Other state 45 per kg',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 3,
    getQty: 4,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-249-b1g1',
    tag: 'BUY 1 GET 1 FREE',
    title: 'GREENO MEALL GARDEN @249',
    subtitle: 'Free home delivery all over india',
    desc: 'Buy 1 Get 1 Free - Free home delivery all over india',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 1,
    getQty: 1,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-249-b2g3',
    tag: 'BUY 2 GET 3 FREE',
    title: 'GREENO MEALL GARDEN @249',
    subtitle: 'Free home delivery all over india',
    desc: 'Buy 2 Get 3 Free - Free home delivery all over india',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 2,
    getQty: 3,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-gm-249-b3g4',
    tag: 'BUY 3 GET 4 FREE',
    title: 'GREENO MEALL GARDEN @249',
    subtitle: 'Free home delivery all over India',
    desc: 'Buy 3 Get 4 Free - Free home delivery all over india',
    img: '/images/greeno-meall.jpg',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 3,
    getQty: 4,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-mr-510-b1g1',
    tag: 'BUY 1 GET 1 FREE',
    title: 'Max Root 500 GM @ 510',
    subtitle: 'Free Home delivery all over india',
    desc: 'Buy 1 Get 1 Free - Free Home delivery all over india',
    img: '/images/Max-root.png',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 1,
    getQty: 1,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-mr-510-b2g3',
    tag: 'BUY 2 GET 3 FREE',
    title: 'Max Root 500 GM @ 510',
    subtitle: 'Free Home delivery all over india',
    desc: 'Buy 2 Get 3 Free - Free Home delivery all over india',
    img: '/images/Max-root.png',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 2,
    getQty: 3,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-mr-510-b3g4',
    tag: 'BUY 3 GET 4 FREE',
    title: 'Max Root 500 GM @ 510',
    subtitle: 'Free home delivery all over india',
    desc: 'Buy 3 Get 4 Free - Free home delivery all over india',
    img: '/images/Max-root.png',
    link: '/collections/fertilizers',
    discountType: 'BOGO',
    discountValue: 0,
    buyQty: 3,
    getQty: 4,
    applyTo: 'ALL',
    productIds: [],
    minSpend: 0,
    isActive: true
  },
  {
    id: 'offer-1',
    tag: 'BUY ANY BUNDLE',
    title: 'Buy Any 4 @ ₹799',
    subtitle: 'WITH GROPOT INCLUDED',
    desc: 'Pick any 4 high-yield liquid or organic fertilizer packs and receive a free GroPot container.',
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
    desc: 'Bestseller combo: choose any 4 items and receive Krish Pot at no additional cost.',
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
    desc: 'Premium care bundle: 4 high-performance plant nutrition packs paired with designer Lagos Pot.',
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
    const offerText = `${offer.title || ''} ${offer.subtitle || ''} ${offer.tag || ''}`.toLowerCase();
    eligibleItems = cartItems.filter(item => {
      const pId = String(item.productId || item.id || '').toLowerCase();
      const pSlug = String(item.slug || '').toLowerCase();
      const pName = String(item.name || '').toLowerCase();
      if (allowedIds.includes(pId) || allowedIds.includes(pSlug)) return true;
      if (allowedIds.some(aid => aid && pName.includes(aid))) return true;
      if (pName.includes('greeno') && offerText.includes('greeno')) return true;
      if (pName.includes('max root') && offerText.includes('max root')) return true;
      if (pName.includes('boroshine') && offerText.includes('boroshine')) return true;
      return false;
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

/**
 * Filter and prioritize offers matching items currently in the customer's cart.
 * - Shows offers specifically applicable to the cart products FIRST.
 * - Sorts BOGO offers by buyQty ascending (so "Buy 1 Get 1 Free" is prioritized and displayed first!).
 * - Hides specific offers meant for other products not in the cart.
 * - Never slices away matching offers so customer sees all relevant deals.
 */
export const getMatchingOffersForCart = (offers = [], items = []) => {
  if (!Array.isArray(offers) || offers.length === 0) return [];
  const activeOffers = offers.filter(o => o.isActive !== false);
  if (!Array.isArray(items) || items.length === 0) return activeOffers;

  const matchedProductOffers = [];
  const generalStoreOffers = [];

  activeOffers.forEach(offer => {
    let isSpecificMatch = false;

    // Check if offer specifically matches any item in the cart
    for (const item of items) {
      const itemId = String(item.id || item.productId || '').toLowerCase();
      const itemSlug = String(item.slug || '').toLowerCase();
      const itemName = String(item.name || item.title || '').toLowerCase();

      // 1. Direct ID / slug match
      if (offer.applyTo === 'SPECIFIC' && Array.isArray(offer.productIds)) {
        if (offer.productIds.some(pid => {
          const p = String(pid).toLowerCase();
          return p === itemId || p === itemSlug;
        })) {
          isSpecificMatch = true;
          break;
        }
      }

      // 2. Keyword match in title, tag, or subtitle
      const offerText = `${offer.title || ''} ${offer.subtitle || ''} ${offer.tag || ''}`.toLowerCase();
      if (
        (itemName.includes('max root') && offerText.includes('max root')) ||
        (itemName.includes('greeno') && offerText.includes('greeno')) ||
        (itemName.includes('boroshine') && offerText.includes('boroshine')) ||
        (itemName.includes('magico') && offerText.includes('magico'))
      ) {
        isSpecificMatch = true;
        break;
      }

      // 3. Substring matching of significant words
      const itemWords = itemName.split(/[\s,–—\-_@()]+/).filter(w => w.length >= 4);
      if (itemWords.length > 0 && itemWords.some(w => offerText.includes(w))) {
        isSpecificMatch = true;
        break;
      }
    }

    if (isSpecificMatch) {
      matchedProductOffers.push(offer);
    } else {
      // Check if offer specifically targets a different product not in cart
      const offerText = `${offer.title || ''} ${offer.subtitle || ''} ${offer.tag || ''}`.toLowerCase();
      const targetsMaxRoot = offerText.includes('max root');
      const targetsGreeno = offerText.includes('greeno');

      const cartHasMaxRoot = items.some(it => String(it.name || '').toLowerCase().includes('max root'));
      const cartHasGreeno = items.some(it => String(it.name || '').toLowerCase().includes('greeno'));

      const isForDifferentProduct =
        (targetsMaxRoot && !cartHasMaxRoot) ||
        (targetsGreeno && !cartHasGreeno);

      if (!isForDifferentProduct && offer.applyTo !== 'SPECIFIC') {
        generalStoreOffers.push(offer);
      }
    }
  });

  const resolveBogo = (o) => {
    let b = parseInt(o.buyQty, 10);
    let g = parseInt(o.getQty, 10);
    const m = `${o.tag || ''} ${o.title || ''}`.match(/BUY\s*(\d+)\s*GET\s*(\d+)/i);
    if (m) {
      if (!b || !g || (b === 1 && g === 1 && (parseInt(m[1], 10) !== 1 || parseInt(m[2], 10) !== 1))) {
        b = parseInt(m[1], 10);
        g = parseInt(m[2], 10);
      }
    }
    return {
      buy: Math.max(1, b || 1),
      get: Math.max(1, g || 1)
    };
  };

  // Sort matching product offers with lowest buyQty first (Buy 1 Get 1 Free is always first!)
  matchedProductOffers.sort((a, b) => {
    const isBogoA = a.discountType === 'BOGO' || a.discountType === 'BUY_X_GET_Y';
    const isBogoB = b.discountType === 'BOGO' || b.discountType === 'BUY_X_GET_Y';
    const numA = isBogoA ? resolveBogo(a) : { buy: 99, get: 99 };
    const numB = isBogoB ? resolveBogo(b) : { buy: 99, get: 99 };
    if (numA.buy !== numB.buy) return numA.buy - numB.buy;
    return numA.get - numB.get;
  });

  if (matchedProductOffers.length > 0) {
    return [...matchedProductOffers, ...generalStoreOffers];
  }

  return generalStoreOffers.length > 0 ? generalStoreOffers : activeOffers;
};

/**
 * Find matching catalog product for an offer card so it can be auto-added to cart
 */
export const findProductForOffer = (offer, productsList = []) => {
  if (!offer) return null;
  const list = (Array.isArray(productsList) && productsList.length > 0) ? productsList : getAllProducts();

  // 1. If offer specifically points to productIds
  if (Array.isArray(offer.productIds) && offer.productIds.length > 0) {
    const pids = offer.productIds.map(p => String(p).toLowerCase());
    const matched = list.find(p =>
      pids.includes(String(p.id).toLowerCase()) ||
      pids.includes(String(p.slug || '').toLowerCase()) ||
      pids.some(pid => pid && String(p.name || '').toLowerCase().includes(pid))
    );
    if (matched) return matched;
  }

  // 2. Keyword match by offer title / subtitle / tag
  const offerText = `${offer.title || ''} ${offer.subtitle || ''} ${offer.tag || ''}`.toLowerCase();

  if (offerText.includes('greeno') && (offerText.includes('249') || offerText.includes('free delivery') || offerText.includes('free home delivery'))) {
    const p = list.find(it => String(it.slug || '').toLowerCase().includes('249') || (String(it.name || '').toLowerCase().includes('greeno') && Number(it.price) === 249));
    if (p) return p;
  }
  if (offerText.includes('greeno')) {
    const p = list.find(it => String(it.slug || '').toLowerCase() === 'greeno-meall-garden' || String(it.name || '').toLowerCase().includes('greeno'));
    if (p) return p;
  }
  if (offerText.includes('max root')) {
    const p = list.find(it => String(it.slug || '').toLowerCase().includes('max-root') || String(it.name || '').toLowerCase().includes('max root'));
    if (p) return p;
  }
  if (offerText.includes('boroshine')) {
    const p = list.find(it => String(it.slug || '').toLowerCase().includes('boroshine') || String(it.name || '').toLowerCase().includes('boroshine'));
    if (p) return p;
  }

  return list[0] || null;
};

