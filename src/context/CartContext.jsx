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
    setItems(prev => {
      const existingIndex = prev.findIndex(
        item => item.id === product.id && item.variant?.id === variant?.id
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [...prev, { ...product, quantity, variant: variant || (product.variants ? product.variants[0] : null) }];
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

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, isOpen, toggleCart, setIsOpen }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
