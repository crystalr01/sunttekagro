import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('Sunttekagro_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('Sunttekagro_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1, variant = null) => {
    const courierType = product.courierType || product.careGuide?.courierType || 'included';
    const rawCourierCharge = product.courierCharge !== undefined ? product.courierCharge : product.careGuide?.courierCharge;
    const courierCharge = (courierType === 'extra' && rawCourierCharge) ? parseFloat(rawCourierCharge) : 0;

    setItems(prev => {
      const existingIndex = prev.findIndex(
        item => item.id === product.id && item.variant?.id === variant?.id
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
    setItems(prev => prev.filter(item => !(item.id === id && item.variant?.id === variantId)));
  };

  const updateQuantity = (id, variantId, quantity) => {
    if (quantity < 1) return removeFromCart(id, variantId);
    setItems(prev =>
      prev.map(item =>
        item.id === id && item.variant?.id === variantId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setItems([]);
  const toggleCart = () => setIsOpen(prev => !prev);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.variant?.price || item.price) * item.quantity, 0);
  const totalCourierCharges = items.reduce((sum, item) => {
    const cType = item.courierType || item.careGuide?.courierType;
    const cCharge = item.courierCharge !== undefined ? item.courierCharge : item.careGuide?.courierCharge;
    const chargeNum = (cType === 'extra' && cCharge) ? parseFloat(cCharge) : 0;
    return sum + (chargeNum * item.quantity);
  }, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, totalCourierCharges, isOpen, toggleCart, setIsOpen }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
