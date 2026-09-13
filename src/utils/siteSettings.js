// Centralized Site & Order Charges Settings Manager

export const DEFAULT_CHARGES_SETTINGS = {
  gstEnabled: true,
  gstRate: 5, // 5% standard for fertilizers/organic products (or 18% configurable)
  gstType: 'exclusive', // 'exclusive' = GST added to subtotal; 'inclusive' = GST included in product MRP
  shippingFee: 50, // Standard delivery fee in ₹
  freeShippingThreshold: 250, // Orders at or above this get free shipping
  handlingFee: 0, // Packaging or handling charge in ₹
  isCodAvailable: true, // COD toggle
};

const STORAGE_KEY = 'Sunttekagro_charges_settings';

/**
 * Retrieve current charges & tax settings from localStorage with fallback to defaults
 */
export const getSiteChargesSettings = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_CHARGES_SETTINGS,
        ...parsed,
        gstRate: Number(parsed.gstRate !== undefined ? parsed.gstRate : DEFAULT_CHARGES_SETTINGS.gstRate),
        shippingFee: Number(parsed.shippingFee !== undefined ? parsed.shippingFee : DEFAULT_CHARGES_SETTINGS.shippingFee),
        freeShippingThreshold: Number(parsed.freeShippingThreshold !== undefined ? parsed.freeShippingThreshold : DEFAULT_CHARGES_SETTINGS.freeShippingThreshold),
        handlingFee: Number(parsed.handlingFee !== undefined ? parsed.handlingFee : DEFAULT_CHARGES_SETTINGS.handlingFee),
      };
    }
  } catch (e) {
    console.error('Failed to parse site charges settings:', e);
  }
  return DEFAULT_CHARGES_SETTINGS;
};

/**
 * Save updated charges settings and trigger reactive updates across the app
 */
export const saveSiteChargesSettings = (newSettings) => {
  try {
    const current = getSiteChargesSettings();
    const updated = {
      ...current,
      ...newSettings,
      gstRate: Number(newSettings.gstRate !== undefined ? newSettings.gstRate : current.gstRate),
      shippingFee: Number(newSettings.shippingFee !== undefined ? newSettings.shippingFee : current.shippingFee),
      freeShippingThreshold: Number(newSettings.freeShippingThreshold !== undefined ? newSettings.freeShippingThreshold : current.freeShippingThreshold),
      handlingFee: Number(newSettings.handlingFee !== undefined ? newSettings.handlingFee : current.handlingFee),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('charges_settings_updated'));
    window.dispatchEvent(new Event('settings_updated'));
    return updated;
  } catch (e) {
    console.error('Failed to save site charges settings:', e);
    return null;
  }
};

/**
 * Resolves effective extra charges for a single product.
 * Gives first priority to product-level custom charges, falling back to global settings if not set.
 */
export const getProductEffectiveCharges = (product, globalSettings = getSiteChargesSettings()) => {
  if (!product) return globalSettings;

  const pCharges = product.extraCharges || product.careGuide?.extraCharges || {};

  // Standard Delivery / Shipping Fee
  let shippingFee = globalSettings.shippingFee;
  let hasCustomShipping = false;
  if (pCharges.shippingFee !== undefined && pCharges.shippingFee !== null && pCharges.shippingFee !== '') {
    shippingFee = Math.max(0, Number(pCharges.shippingFee));
    hasCustomShipping = true;
  } else if (product.courierCharge !== undefined && product.courierCharge !== null && product.courierCharge !== '') {
    shippingFee = Math.max(0, Number(product.courierCharge));
    hasCustomShipping = true;
  } else if (product.careGuide?.courierCharge !== undefined && product.careGuide?.courierCharge !== null && product.careGuide?.courierCharge !== '') {
    shippingFee = Math.max(0, Number(product.careGuide?.courierCharge));
    hasCustomShipping = true;
  }

  // Free Delivery Threshold
  let freeShippingThreshold = globalSettings.freeShippingThreshold;
  let hasCustomThreshold = false;
  if (pCharges.freeShippingThreshold !== undefined && pCharges.freeShippingThreshold !== null && pCharges.freeShippingThreshold !== '') {
    freeShippingThreshold = Math.max(0, Number(pCharges.freeShippingThreshold));
    hasCustomThreshold = true;
  }

  // Packaging / Handling Fee
  let handlingFee = globalSettings.handlingFee;
  let hasCustomHandling = false;
  if (pCharges.handlingFee !== undefined && pCharges.handlingFee !== null && pCharges.handlingFee !== '') {
    handlingFee = Math.max(0, Number(pCharges.handlingFee));
    hasCustomHandling = true;
  }

  // GST Rate (%)
  let gstRate = globalSettings.gstRate;
  let hasCustomGstRate = false;
  if (pCharges.gstRate !== undefined && pCharges.gstRate !== null && pCharges.gstRate !== '') {
    gstRate = Math.max(0, Number(pCharges.gstRate));
    hasCustomGstRate = true;
  }

  // GST Mode ('exclusive' | 'inclusive')
  let gstType = globalSettings.gstType;
  let hasCustomGstType = false;
  if (pCharges.gstType && pCharges.gstType !== 'default') {
    gstType = pCharges.gstType;
    hasCustomGstType = true;
  }

  // Cash on Delivery Available
  let isCodAvailable = globalSettings.isCodAvailable;
  let hasCustomCod = false;
  if (pCharges.isCodAvailable !== undefined && pCharges.isCodAvailable !== null && pCharges.isCodAvailable !== 'default') {
    isCodAvailable = pCharges.isCodAvailable === true || pCharges.isCodAvailable === 'true';
    hasCustomCod = true;
  }

  return {
    shippingFee,
    freeShippingThreshold,
    handlingFee,
    gstRate,
    gstType,
    isCodAvailable,
    hasCustomShipping,
    hasCustomThreshold,
    hasCustomHandling,
    hasCustomGstRate,
    hasCustomGstType,
    hasCustomCod,
    isCustom: hasCustomShipping || hasCustomThreshold || hasCustomHandling || hasCustomGstRate || hasCustomGstType || hasCustomCod
  };
};

/**
 * Calculates cart / checkout total charges with product-level first priority
 * and global settings fallback.
 */
export const calculateCartCharges = (items, chargesSettings = getSiteChargesSettings(), discountAmount = 0) => {
  if (!items || items.length === 0) {
    return {
      totalPrice: 0,
      subTotalAfterDiscount: 0,
      deliveryFee: 0,
      baseDeliveryFee: 0,
      totalItemCourierCharges: 0,
      isFreeDelivery: true,
      freeShippingThreshold: Number(chargesSettings.freeShippingThreshold !== undefined ? chargesSettings.freeShippingThreshold : 250),
      handlingFee: 0,
      gstAmount: 0,
      gstRate: Number(chargesSettings.gstRate || 0),
      isGstExtra: chargesSettings.gstType === 'exclusive',
      finalTotal: 0,
      isCodAvailable: chargesSettings.isCodAvailable,
      anyItemDisablesCod: false
    };
  }

  const totalPrice = items.reduce((acc, item) => {
    const price = item.variant?.price || item.price;
    return acc + (price * item.quantity);
  }, 0);

  const subTotalAfterDiscount = Math.max(0, totalPrice - discountAmount);

  let maxCustomShippingFee = 0;
  let hasProductCustomShipping = false;
  let minFreeThreshold = Number(chargesSettings.freeShippingThreshold !== undefined ? chargesSettings.freeShippingThreshold : 250);
  let maxHandlingFee = Number(chargesSettings.handlingFee || 0);
  let totalGstAmount = 0;
  let anyItemDisablesCod = false;

  items.forEach(item => {
    const effective = getProductEffectiveCharges(item, chargesSettings);

    if (effective.hasCustomShipping) {
      hasProductCustomShipping = true;
      if (effective.shippingFee > maxCustomShippingFee) {
        maxCustomShippingFee = effective.shippingFee;
      }
    }

    if (effective.hasCustomThreshold && effective.freeShippingThreshold > 0) {
      if (effective.freeShippingThreshold < minFreeThreshold) {
        minFreeThreshold = effective.freeShippingThreshold;
      }
    }

    if (effective.hasCustomHandling && effective.handlingFee > maxHandlingFee) {
      maxHandlingFee = effective.handlingFee;
    }

    // Per-product GST calculation
    const price = item.variant?.price || item.price;
    const itemTotal = price * item.quantity;
    const itemDiscountShare = totalPrice > 0 ? (itemTotal / totalPrice) * discountAmount : 0;
    const itemSubtotal = Math.max(0, itemTotal - itemDiscountShare);
    if (effective.gstType === 'exclusive' && effective.gstRate > 0) {
      totalGstAmount += Math.round((itemSubtotal * effective.gstRate) / 100);
    }

    // Per-product COD restriction
    if (!effective.isCodAvailable) {
      anyItemDisablesCod = true;
    }
  });

  const isFreeDelivery = subTotalAfterDiscount >= minFreeThreshold;
  const applicableShippingFee = hasProductCustomShipping
    ? maxCustomShippingFee
    : Number(chargesSettings.shippingFee || 0);

  const deliveryFee = isFreeDelivery ? 0 : applicableShippingFee;
  const handlingFee = maxHandlingFee;
  const gstAmount = totalGstAmount;
  const isCodAvailable = chargesSettings.isCodAvailable && !anyItemDisablesCod;
  const finalTotal = Math.max(0, subTotalAfterDiscount + gstAmount + deliveryFee + handlingFee);

  return {
    totalPrice,
    subTotalAfterDiscount,
    deliveryFee,
    baseDeliveryFee: applicableShippingFee,
    totalItemCourierCharges: 0,
    isFreeDelivery,
    freeShippingThreshold: minFreeThreshold,
    handlingFee,
    gstAmount,
    gstRate: Number(chargesSettings.gstRate || 0),
    isGstExtra: chargesSettings.gstType === 'exclusive',
    finalTotal,
    isCodAvailable,
    anyItemDisablesCod
  };
};
