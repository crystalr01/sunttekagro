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

  const hasMultipleVariants = Array.isArray(product.variants) && product.variants.length > 1;
  const price = (hasMultipleVariants && selectedVariant?.price) ? selectedVariant.price : product.price;

  const handleAdd = () => {
    const variantToUse = hasMultipleVariants ? selectedVariant : { ...selectedVariant, price: product.price, mrp: product.mrp };
    addToCart(product, 1, variantToUse);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const courierType = product.courierType || product.careGuide?.courierType || 'included';
  const rawCourierCharge = product.courierCharge !== undefined ? product.courierCharge : product.careGuide?.courierCharge;
  const courierCharge = (rawCourierCharge !== undefined && rawCourierCharge !== null && rawCourierCharge !== '') ? parseFloat(rawCourierCharge) : 0;
  const isExtraCourier = courierType === 'extra';
  const hasSpecificCourierCharge = isExtraCourier && courierCharge > 0;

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
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--green-primary)' }}>₹{price}</span>
          <span style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, color: isExtraCourier ? '#C2410C' : '#15803D' }}>
            {isExtraCourier ? (hasSpecificCourierCharge ? `+₹${courierCharge} courier` : 'Extra courier charges') : 'Free delivery'}
          </span>
        </div>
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
