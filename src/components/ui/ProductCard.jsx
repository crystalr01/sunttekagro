import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Eye, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../context/LanguageContext';
import StarRating from './StarRating';
import QuickViewModal from './QuickViewModal';

const ProductCard = ({ product, showAddToCart = true }) => {
  const { t } = useTranslation();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { showToast } = useToast();
  const wishlisted = isWishlisted(product.id);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const discount = product.mrp
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Normalize gallery: include primary image and all gallery images without duplicates
  const gallery = (() => {
    let list = [];
    if (Array.isArray(product?.gallery)) {
      list = product.gallery.filter(Boolean);
    } else if (typeof product?.gallery === 'string') {
      try {
        const parsed = JSON.parse(product.gallery);
        if (Array.isArray(parsed)) list = parsed.filter(Boolean);
      } catch {
        if (product.gallery.trim()) list = [product.gallery.trim()];
      }
    }
    if (product?.image && !list.includes(product.image)) {
      list = [product.image, ...list];
    } else if (list.length === 0 && product?.image) {
      list = [product.image];
    }
    return list;
  })();

  // Auto-slide images ONLY when this specific product card is hovered
  useEffect(() => {
    if (gallery.length > 1 && isHovered) {
      const interval = setInterval(() => {
        setCurrentImageIndex(prev => (prev + 1) % gallery.length);
      }, 1200);
      return () => clearInterval(interval);
    } else if (!isHovered) {
      setCurrentImageIndex(0);
    }
  }, [gallery.length, isHovered]);

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart(product, 1, product.variants[0]);
    showToast(`🌿 ${product.name} added to your cart!`, 'cart');
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    toggleWishlist(product);
    showToast(wishlisted ? `Removed from Wishlist` : `❤️ ${product.name} added to Wishlist!`, 'wishlist');
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  };

  return (
    <>
      <article 
        className="product-card" 
        aria-label={product.name}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Link to={`/products/${product.slug}`} style={{ textDecoration: 'none', color: 'inherit', display: 'contents' }}>
          <div className="product-img-wrap" style={{ position: 'relative', overflow: 'hidden' }}>
            {(() => {
              const currentSrc = gallery[currentImageIndex] || product.image;
              const isVid = currentSrc && (currentSrc.startsWith('data:video') || currentSrc.endsWith('.mp4') || currentSrc.endsWith('.webm'));
              return isVid ? (
                <video
                  src={currentSrc}
                  className="product-img"
                  width="600"
                  height="600"
                  autoPlay muted loop playsInline
                  style={{ objectFit: 'cover' }}
                />
              ) : (
                <img
                  src={currentSrc}
                  alt={product.name}
                  className="product-img"
                  width="600"
                  height="600"
                  loading="lazy"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=400&fit=crop'; }}
                  style={{ transition: 'opacity 0.2s ease-in-out', objectFit: 'cover' }}
                />
              );
            })()}

            {/* Slider Dots Indicator when hovered on a product with multiple images */}
            {gallery.length > 1 && isHovered && (
              <div 
                className="product-slider-dots"
                style={{
                  position: 'absolute',
                  bottom: 8,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  display: 'flex',
                  gap: 4,
                  zIndex: 3,
                  background: 'rgba(0, 0, 0, 0.45)',
                  backdropFilter: 'blur(3px)',
                  padding: '3px 7px',
                  borderRadius: 12,
                  pointerEvents: 'none'
                }}
              >
                {gallery.map((_, idx) => (
                  <span
                    key={idx}
                    style={{
                      width: idx === currentImageIndex ? 14 : 5,
                      height: 5,
                      borderRadius: 4,
                      background: idx === currentImageIndex ? '#FFFFFF' : 'rgba(255, 255, 255, 0.55)',
                      transition: 'all 0.25s ease'
                    }}
                  />
                ))}
              </div>
            )}
            {(product.badge || product.isComingSoon) && (
              <span 
                className={`product-badge ${product.badge === 'New' ? 'product-badge-orange' : product.badge === 'Bestseller' || product.badge === 'Top Rated' ? 'product-badge-yellow' : ''}`} 
                style={{ 
                  top: 12, 
                  left: 12, 
                  textTransform: 'uppercase', 
                  padding: '6px 12px', 
                  fontSize: '0.7rem', 
                  letterSpacing: '0.05em', 
                  borderRadius: '100px',
                  background: (product.isComingSoon || product.badge === 'Coming Soon' || product.badge === 'COMING SOON') ? '#FF6A00' : undefined,
                  color: (product.isComingSoon || product.badge === 'Coming Soon' || product.badge === 'COMING SOON') ? '#FFFFFF' : undefined,
                  fontWeight: 800
                }}
              >
                {product.isComingSoon || product.badge === 'Coming Soon' || product.badge === 'COMING SOON' ? 'COMING SOON' : product.badge}
              </span>
            )}
            <div style={{ position: 'absolute', top: 10, right: 10, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 2 }}>
              <button
                className={`wishlist-btn${wishlisted ? ' active' : ''}`}
                style={{ position: 'static', opacity: wishlisted ? 1 : undefined }}
                onClick={handleWishlist}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                id={`wishlist-${product.id}`}
              >
                <Heart size={16} fill={wishlisted ? '#094B35' : 'none'} stroke={wishlisted ? '#094B35' : 'currentColor'} />
              </button>

              <button
                className="wishlist-btn"
                style={{ position: 'static' }}
                onClick={handleQuickView}
                aria-label={`Quick view ${product.name}`}
                title="Quick View"
              >
                <Eye size={16} />
              </button>
            </div>
            {product.rating && (
              <div style={{
                position: 'absolute',
                bottom: 12,
                left: 12,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(4px)',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#12241E',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                zIndex: 2
              }}>
                <span>{product.rating}</span>
                <span style={{ color: '#008554', fontSize: '10px' }}>★</span>
                <span style={{ color: '#9CA3AF', margin: '0 2px' }}>|</span>
                <span style={{ color: '#6B7280', fontWeight: 600 }}>{product.reviews}</span>
              </div>
            )}
          </div>

          <div className="product-info" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 className="product-name" style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#12241E' }}>{product.name}</h3>
            {product.subtitle && <p className="product-subtitle" style={{ margin: 0, fontSize: '0.85rem', color: '#374151', fontWeight: 500, lineHeight: 1.4 }}>{product.subtitle}</p>}

            {product.variants && product.variants.length > 0 && product.variants[0].size && (
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#094B35', background: '#E8F5EE', padding: '3px 8px', borderRadius: '4px', alignSelf: 'flex-start' }}>
                {product.variants[0].size}
              </span>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '8px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#12241E' }}>₹{product.price}</span>
                  {product.mrp && <span style={{ fontSize: '0.85rem', color: '#9CA3AF', textDecoration: 'line-through', fontWeight: 600 }}>₹{product.mrp}</span>}
                </div>
                {/* Product courier indicator commented out as requested */}
                {product.rewardPoints > 0 && (
                  <div style={{ fontSize: '0.7rem', color: 'var(--green-primary)', fontWeight: 700, marginTop: 4, background: 'var(--green-pale)', padding: '2px 6px', borderRadius: 4, display: 'inline-block' }}>
                    Earn {product.rewardPoints} Pts
                  </div>
                )}
              </div>

              {showAddToCart && (
                (product.isComingSoon || product.badge === 'Coming Soon' || product.badge === 'COMING SOON') ? (
                  <div
                    style={{
                      background: '#FF6A00',
                      color: '#FFFFFF',
                      padding: '8px 14px',
                      borderRadius: '100px',
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      letterSpacing: '0.02em',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 4px 12px rgba(255,106,0,0.25)'
                    }}
                  >
                    {t('common.loading', 'Coming Soon 🚀')}
                  </div>
                ) : (
                  <div
                    style={{
                      background: '#094B35',
                      color: '#FFF',
                      padding: '8px 16px',
                      borderRadius: '100px',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      letterSpacing: '0.02em',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                    className="view-product-btn"
                  >
                    <span className="view-product-text" style={{ whiteSpace: 'nowrap' }}>{t('common.shopNow', 'View Product')}</span>
                    <ShoppingBag size={16} className="view-product-icon" />
                  </div>
                )
              )}
            </div>
          </div>
        </Link>
      </article>

      <QuickViewModal product={product} isOpen={quickViewOpen} onClose={() => setQuickViewOpen(false)} />
    </>
  );
};

export default ProductCard;
