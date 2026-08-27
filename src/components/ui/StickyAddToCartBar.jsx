import { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const StickyAddToCartBar = ({ product, selectedVariant }) => {
  const { addToCart } = useCart();
  const [visible, setVisible] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const isVisible = window.scrollY > 450;
      setVisible(isVisible);
      if (isVisible) {
        document.body.classList.add('sticky-bar-active');
      } else {
        document.body.classList.remove('sticky-bar-active');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.body.classList.remove('sticky-bar-active');
    };
  }, []);

  if (!visible || !product) return null;

  const price = selectedVariant?.price || product.price;

  const handleAdd = () => {
    addToCart(product, 1, selectedVariant);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'var(--white)',
        borderTop: '1px solid var(--border)',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
        padding: '12px 24px',
        zIndex: 900,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        animation: 'fadeInUp 0.3s ease forwards'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img
          src={product.image}
          alt={product.name}
          style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8, background: 'var(--green-pale)' }}
        />
        <div>
          <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)', margin: 0 }}>{product.name}</p>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
            {selectedVariant ? `Size: ${selectedVariant.size}` : 'Standard'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--green-primary)' }}>₹{price}</span>
        <button
          className="btn btn-primary"
          onClick={handleAdd}
          id="sticky-add-to-cart"
          style={{ padding: '10px 16px', background: added ? 'var(--green-dark)' : undefined }}
        >
          <ShoppingCart size={18} />
          <span className="hide-mobile-announce">{added ? 'Added' : 'Add to Cart'}</span>
        </button>
      </div>
    </div>
  );
};

export default StickyAddToCartBar;
