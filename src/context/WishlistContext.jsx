import { createContext, useContext, useState, useEffect } from 'react';

const WishlistContext = createContext();

const sanitizeWishlistItem = (p) => {
  if (!p) return null;
  let safeImage = p.image;
  if (typeof safeImage === 'string' && safeImage.startsWith('data:') && safeImage.length > 8192) {
    safeImage = '';
  }
  return {
    id: p.id,
    slug: p.slug || '',
    name: p.name || '',
    price: Number(p.price || 0),
    mrp: Number(p.mrp || p.price || 0),
    image: safeImage || '',
    category: p.category || '',
    badge: p.badge || '',
    rating: p.rating,
    reviews: p.reviews
  };
};

export const WishlistProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_wishlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.map(sanitizeWishlistItem).filter(Boolean);
      }
    } catch (e) {
      console.warn('[WishlistContext] Could not load wishlist from localStorage:', e);
    }
    return [];
  });

  useEffect(() => {
    try {
      const sanitized = items.map(sanitizeWishlistItem).filter(Boolean);
      localStorage.setItem('Sunttekagro_wishlist', JSON.stringify(sanitized));
    } catch (e) {
      console.warn('[WishlistContext] Failed to save wishlist to localStorage (quota reached):', e);
    }
  }, [items]);

  const addToWishlist = (product) => {
    const clean = sanitizeWishlistItem(product);
    if (!clean) return;
    setItems(prev => prev.find(p => p.id === clean.id) ? prev : [...prev, clean]);
  };

  const removeFromWishlist = (id) => setItems(prev => prev.filter(p => p.id !== id));

  const isWishlisted = (id) => items.some(p => p.id === id);

  const toggleWishlist = (product) => {
    isWishlisted(product.id) ? removeFromWishlist(product.id) : addToWishlist(product);
  };

  return (
    <WishlistContext.Provider value={{ items, addToWishlist, removeFromWishlist, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
