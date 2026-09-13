import { createContext, useContext, useState, useEffect } from 'react';
import { evaluateEligibleGifts } from '../utils/giftUtils';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('Sunttekagro_cart');
    return saved ? JSON.parse(saved) : [];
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

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem('Sunttekagro_cart', JSON.stringify(items));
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

    setItems(prev => {
      // Find non-gift matching item
      const existingIndex = prev.findIndex(
        item => !item.isFreeGift && item.id === product.id && item.variant?.id === variant?.id
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        updated[existingIndex].courierType = courierType;
        updated[existingIndex].courierCharge = courierCharge;
        return updated;
      }
      return [
        ...prev,
        {
          ...product,
          quantity,
          courierType,
          courierCharge,
          variant: variant || (product.variants ? product.variants[0] : null)
        }
      ];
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

  const clearCart = () => setItems([]);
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
