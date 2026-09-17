import { createContext, useContext, useState, useEffect } from 'react';
import { evaluateEligibleGifts } from '../utils/giftUtils';
import { getAllProducts } from '../data/products';

const CartContext = createContext();

export const sanitizeCartItem = (item) => {
  if (!item) return null;

  // Preserve image for UI rendering
  let safeImage = item.image || item.imageUrl || (Array.isArray(item.images) ? item.images[0] : '');

  // If image is empty or missing, resolve from catalog
  if (!safeImage && typeof window !== 'undefined') {
    try {
      const allProds = getAllProducts();
      const itemIdStr = String(item.id || item.productId || '');
      const itemSlug = String(item.slug || '');
      const found = allProds.find(p =>
        String(p.id) === itemIdStr ||
        String(p.productId) === itemIdStr ||
        (p.slug && (p.slug === itemSlug || String(p.slug) === itemIdStr))
      );
      if (found && found.image) {
        safeImage = found.image;
      }
    } catch (_) {}
  }

  // Fallback default image if none found
  if (!safeImage) {
    safeImage = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200&h=200&fit=crop';
  }

  return {
    id: item.id,
    productId: item.productId || item.id,
    slug: item.slug || '',
    name: item.name || '',
    price: Number(item.price || 0),
    mrp: Number(item.mrp || item.price || 0),
    image: safeImage,
    quantity: Math.max(1, Number(item.quantity || 1)),
    variant: item.variant ? {
      id: item.variant.id,
      size: item.variant.size,
      title: item.variant.title,
      price: Number(item.variant.price || item.price || 0),
      mrp: Number(item.variant.mrp || item.mrp || item.price || 0),
      weight: item.variant.weight
    } : null,
    courierType: item.courierType || 'included',
    courierCharge: Number(item.courierCharge || 0),
    careGuide: (item.courierType === 'extra' || item.careGuide?.courierType === 'extra') ? {
      courierType: item.courierType || item.careGuide?.courierType,
      courierCharge: Number(item.courierCharge || item.careGuide?.courierCharge || 0)
    } : undefined,
    isFreeGift: Boolean(item.isFreeGift),
    giftRuleName: item.giftRuleName || '',
    giftRuleId: item.giftRuleId || '',
    originalPrice: Number(item.originalPrice || 0),
    rewardPoints: item.rewardPoints,
    category: item.category || '',
    badge: item.badge || ''
  };
};

export const safeSaveCartToStorage = (items) => {
  if (typeof window === 'undefined') return;
  try {
    const sanitized = (Array.isArray(items) ? items : []).map(sanitizeCartItem).filter(Boolean);
    const serialized = JSON.stringify(sanitized);

    // Primary attempt: localStorage
    try {
      localStorage.setItem('Sunttekagro_cart', serialized);
      return;
    } catch (quotaErr) {
      console.warn('[CartContext] QuotaExceededError on localStorage. Handling fallback...', quotaErr);
    }

    // Step 1: Evict ONLY disposable temporary caches (DO NOT delete Sunttekagro_admin_products!)
    const disposableKeys = [
      'sunttekagro_pre_offer_quantities',
      'sunttekagro_temp_cache'
    ];
    for (const key of disposableKeys) {
      try {
        localStorage.removeItem(key);
      } catch (_) {}
    }

    // Step 2: Retry normal write after clearing temporary caches
    try {
      localStorage.setItem('Sunttekagro_cart', serialized);
      return;
    } catch (_) {}

    // Step 3: If still exceeding quota, create a storage-only compact payload where large base64 data URLs are omitted
    // Note: In-memory React items state still keeps full images so user's display is never broken!
    try {
      const storageCompact = sanitized.map(item => {
        const copy = { ...item };
        if (typeof copy.image === 'string' && copy.image.startsWith('data:') && copy.image.length > 8192) {
          copy.image = '';
        }
        return copy;
      });
      localStorage.setItem('Sunttekagro_cart', JSON.stringify(storageCompact));
      return;
    } catch (_) {}

    // Step 4: Fallback to sessionStorage so cart is preserved during current session
    try {
      sessionStorage.setItem('Sunttekagro_cart', serialized);
    } catch (sessErr) {
      console.warn('[CartContext] Fallback to sessionStorage also failed:', sessErr);
    }
  } catch (err) {
    console.error('[CartContext] Unexpected error saving cart:', err);
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      let saved = localStorage.getItem('Sunttekagro_cart');
      if (!saved) {
        saved = sessionStorage.getItem('Sunttekagro_cart');
      }
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map(sanitizeCartItem).filter(Boolean);
        }
      }
    } catch (err) {
      console.warn('[CartContext] Failed loading cart from storage:', err);
    }
    return [];
  });
  const [isOpen, setIsOpen] = useState(false);
  const [activeGifts, setActiveGifts] = useState([]);

  // Load active gift rules from backend
  const fetchActiveGifts = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/gifts?activeOnly=true`);
      if (res.ok) {
        const data = await res.json();
        setActiveGifts(data.gifts || []);
      }
    } catch (err) {
      console.warn('Could not load active gifts:', err);
    }
  };

  useEffect(() => {
    fetchActiveGifts();
    window.addEventListener('gifts_updated', fetchActiveGifts);
    return () => window.removeEventListener('gifts_updated', fetchActiveGifts);
  }, []);

  // Save cart safely to storage without throwing QuotaExceededError
  useEffect(() => {
    safeSaveCartToStorage(items);
  }, [items]);

  // Reconcile and auto-apply / auto-remove free gifts whenever items or active rules change
  useEffect(() => {
    const nonGiftItems = items.filter(item => !item.isFreeGift);
    const eligibleGifts = evaluateEligibleGifts(nonGiftItems, activeGifts);
    const currentGiftItems = items.filter(item => item.isFreeGift);

    const isGiftsIdentical =
      currentGiftItems.length === eligibleGifts.length &&
      eligibleGifts.every(eg => currentGiftItems.some(cg => cg.id === eg.id && cg.quantity === eg.quantity));

    if (!isGiftsIdentical) {
      setItems([...nonGiftItems, ...eligibleGifts]);
    }
  }, [items, activeGifts]);

  const addToCart = (product, quantity = 1, variant = null) => {
    const courierType = product.courierType || product.careGuide?.courierType || 'included';
    const rawCourierCharge = product.courierCharge !== undefined ? product.courierCharge : product.careGuide?.courierCharge;
    const courierCharge = (courierType === 'extra' && rawCourierCharge) ? parseFloat(rawCourierCharge) : 0;
    const selectedVariant = variant || (product.variants ? product.variants[0] : null);

    const cleanItem = sanitizeCartItem({
      ...product,
      quantity,
      courierType,
      courierCharge,
      variant: selectedVariant
    });

    setItems(prev => {
      // Find non-gift matching item
      const existingIndex = prev.findIndex(
        item => !item.isFreeGift && item.id === cleanItem.id && item.variant?.id === cleanItem.variant?.id
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
          courierType,
          courierCharge
        };
        return updated;
      }
      return [...prev, cleanItem];
    });
    setIsOpen(true);
  };

  const removeFromCart = (id, variantId) => {
    setItems(prev => prev.filter(item => {
      if (item.isFreeGift) {
        // Free gifts are auto-managed by qualifying items
        return item.id !== id;
      }
      return !(item.id === id && item.variant?.id === variantId);
    }));
  };

  const updateQuantity = (id, variantId, quantity) => {
    setItems(prev => {
      const target = prev.find(item => item.id === id && item.variant?.id === variantId);
      // Disallow manual quantity manipulation for free gifts
      if (target && target.isFreeGift) {
        return prev;
      }
      if (quantity < 1) return prev.filter(item => !(item.id === id && item.variant?.id === variantId));
      return prev.map(item =>
        item.id === id && item.variant?.id === variantId ? { ...item, quantity } : item
      );
    });
  };

  const clearCart = () => {
    setItems([]);
    try { localStorage.removeItem('Sunttekagro_cart'); } catch (_) {}
    try { sessionStorage.removeItem('Sunttekagro_cart'); } catch (_) {}
  };
  const toggleCart = () => setIsOpen(prev => !prev);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  // Free gift price is strictly ₹0
  const totalPrice = items.reduce((sum, item) => {
    if (item.isFreeGift) return sum;
    return sum + (item.variant?.price || item.price) * item.quantity;
  }, 0);

  const totalCourierCharges = items.reduce((sum, item) => {
    if (item.isFreeGift) return sum;
    const cType = item.courierType || item.careGuide?.courierType;
    const cCharge = item.courierCharge !== undefined ? item.courierCharge : item.careGuide?.courierCharge;
    const chargeNum = (cType === 'extra' && cCharge) ? parseFloat(cCharge) : 0;
    return sum + (chargeNum * item.quantity);
  }, 0);

  return (
    <CartContext.Provider value={{
      items,
      activeGifts,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
      totalCourierCharges,
      isOpen,
      toggleCart,
      setIsOpen
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
