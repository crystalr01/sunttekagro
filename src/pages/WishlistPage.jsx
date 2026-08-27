import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import StarRating from '../components/ui/StarRating';

const WishlistPage = () => {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = (product) => {
    addToCart(product, 1, product.variants[0]);
  };

  return (
    <div style={{ background: 'var(--off-white)', minHeight: '80vh' }}>
      {/* Header */}
      <div style={{ background: 'var(--white)', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <div className="breadcrumb-item"><Link to="/">Home</Link> <span>/</span></div>
            <div className="breadcrumb-item active">Wishlist</div>
          </nav>
        </div>
      </div>

      <div className="container" style={{ padding: 'clamp(24px,4vw,48px) var(--container-padding)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,2.5rem)', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 6 }}>
              My Wishlist ❤️
            </h1>
            <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>
              {items.length} {items.length === 1 ? 'fertilizer' : 'fertilizers'} saved
            </p>
          </div>
          {items.length > 0 && (
            <Link to="/collections/fertilizers" className="btn btn-secondary">
              Continue Shopping
            </Link>
          )}
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 16px', background: 'var(--white)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)' }}>
            <div style={{ fontSize: '5rem', marginBottom: 16 }}></div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--text-dark)', marginBottom: 10 }}>Your wishlist is empty</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: 28 }}>Save fertilizers you love by clicking the ❤️ on any product</p>
            <Link to="/collections/fertilizers" className="btn btn-primary btn-lg">
              Discover Fertilizers
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }} className="wishlist-grid">
            {items.map(product => {
              const discount = product.mrp
                ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
                : 0;
              return (
                <article
                  key={product.id}
                  style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-light)', transition: 'all 0.25s', position: 'relative' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  {/* Remove button */}
                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    style={{
                      position: 'absolute', top: 10, right: 10, zIndex: 2,
                      width: 32, height: 32, borderRadius: '50%',
                      background: 'rgba(255,255,255,0.9)', border: 'none',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', color: '#E05252',
                      boxShadow: 'var(--shadow-sm)',
                      transition: 'all 0.2s'
                    }}
                  >
                    <Trash2 size={15} />
                  </button>

                  <Link to={`/products/${product.slug}`}>
                    <div style={{ background: 'var(--green-pale)', aspectRatio: '1', overflow: 'hidden' }}>
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
                        onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                        onMouseLeave={e => e.target.style.transform = 'none'}
                      />
                    </div>
                  </Link>

                  <div style={{ padding: 14 }}>
                    {product.rating && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
                        <StarRating rating={product.rating} />
                        <span style={{ fontSize: '0.73rem', color: 'var(--text-light)' }}>({product.reviews})</span>
                      </div>
                    )}
                    <Link to={`/products/${product.slug}`} style={{ textDecoration: 'none' }}>
                      <h3 style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-dark)', marginBottom: 4, lineHeight: 1.3 }}>{product.name}</h3>
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <span style={{ fontWeight: 700, color: 'var(--green-primary)', fontSize: '1rem' }}>₹{product.price}</span>
                      {product.mrp && <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.8rem' }}>₹{product.mrp}</span>}
                      {discount > 0 && <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-orange)' }}>{discount}% off</span>}
                    </div>
                    <button
                      className="product-add-btn"
                      onClick={() => handleAddToCart(product)}
                      aria-label={`Add ${product.name} to cart`}
                    >
                      <ShoppingCart size={15} /> Add to Cart
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
      <style>{`
        @media (max-width: 1024px) { .wishlist-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 640px) { .wishlist-grid { grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important; } }
      `}</style>
    </div>
  );
};

export default WishlistPage;
