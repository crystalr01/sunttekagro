import { useState } from 'react';
import { X, ShoppingCart, Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTranslation } from '../../context/LanguageContext';
import StarRating from './StarRating';

const QuickViewModal = ({ product, isOpen, onClose }) => {
  const { t, localizeProduct } = useTranslation();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [selectedVariant, setSelectedVariant] = useState(product?.variants?.[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!isOpen || !product) return null;

  const locProduct = localizeProduct(product);
  const price = selectedVariant?.price || product.price;

  const handleAdd = () => {
    addToCart(product, quantity, selectedVariant);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="cart-overlay open" style={{ zIndex: 1450, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="auth-card" style={{ maxWidth: 680, width: '100%', position: 'relative', padding: 24 }}>
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: 16, right: 16, background: 'var(--green-pale)', border: 'none', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-medium)' }}
          aria-label="Close quick view"
        >
          <X size={18} />
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'center' }} className="quickview-grid">
          <img
            src={product.image}
            alt={locProduct.name}
            style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 'var(--radius-lg)', background: 'var(--green-pale)' }}
          />

          <div>
            {product.badge && <span className="badge badge-green" style={{ marginBottom: 8 }}>{product.badge}</span>}
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 6 }}>{locProduct.name}</h3>

            {product.rating && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                <StarRating rating={product.rating} size={14} />
                <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{product.rating}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>({product.reviews})</span>
              </div>
            )}

            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--green-primary)', marginBottom: 16 }}>
              ₹{price}
              {product.mrp && <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: 8 }}>₹{product.mrp}</span>}
            </div>

            {/* Variants */}
            {product.variants && product.variants.length > 1 && (
              <div style={{ marginBottom: 16 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-medium)', display: 'block', marginBottom: 6 }}>Size</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {product.variants.map(v => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        border: '1.5px solid',
                        borderColor: selectedVariant?.id === v.id ? 'var(--green-primary)' : 'var(--border)',
                        background: selectedVariant?.id === v.id ? 'var(--green-pale)' : 'var(--white)',
                        color: selectedVariant?.id === v.id ? 'var(--green-primary)' : 'var(--text-medium)',
                        cursor: 'pointer'
                      }}
                    >
                      {v.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty & Add Button */}
            {product.isComingSoon || product.badge === 'Coming Soon' || product.badge === 'COMING SOON' ? (
              <div style={{
                width: '100%',
                padding: '12px 16px',
                background: '#FFF7ED',
                border: '1px solid #FFEDD5',
                borderRadius: 12,
                color: '#C2410C',
                fontWeight: 800,
                textAlign: 'center',
                fontSize: '0.9rem',
                marginBottom: 16
              }}>
                🚀 Coming Soon — Orders Opening Shortly!
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <div className="qty-selector" style={{ height: 42 }}>
                  <button className="qty-selector-btn" style={{ height: 42, width: 32 }} onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                  <span className="qty-selector-val" style={{ height: 42, width: 36, fontSize: '0.85rem' }}>{quantity}</span>
                  <button className="qty-selector-btn" style={{ height: 42, width: 32 }} onClick={() => setQuantity(q => q + 1)}>+</button>
                </div>

                <button
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center', padding: '10px 16px', fontSize: '0.88rem' }}
                  onClick={handleAdd}
                >
                  <ShoppingCart size={16} />
                  {added ? '✓ Added!' : 'Add to Cart'}
                </button>
              </div>
            )}

            <Link
              to={`/products/${product.slug}`}
              style={{ fontSize: '0.82rem', color: 'var(--green-primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
              onClick={onClose}
            >
              View Full Details <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
      <style>{`@media(max-width:640px){.quickview-grid{grid-template-columns:1fr!important;}}`}</style>
    </div>
  );
};

export default QuickViewModal;
