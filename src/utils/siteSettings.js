// Centralized Site & Order Charges Settings Manager

export const DEFAULT_CHARGES_SETTINGS = {
  gstEnabled: true,
  gstRate: 5, // 5% standard for fertilizers/organic products (or 18% configurable)
  gstType: 'exclusive', // 'exclusive' = GST added to subtotal; 'inclusive' = GST included in product MRP
  shippingFee: 50, // Standard delivery fee in ₹
  freeShippingThreshold: 999, // Orders at or above this get free shipping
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
