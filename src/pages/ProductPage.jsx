import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Share2, Shield, Truck, RotateCcw, MessageCircle, Ruler, Maximize2, Star, Gift, Zap, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../api/axios';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import StarRating from '../components/ui/StarRating';
import ProductCard from '../components/ui/ProductCard';
import PincodeChecker from '../components/ui/PincodeChecker';
import BundleOffer from '../components/ui/BundleOffer';
import StickyAddToCartBar from '../components/ui/StickyAddToCartBar';
import SizeGuideModal from '../components/ui/SizeGuideModal';
import ImageLightboxModal from '../components/ui/ImageLightboxModal';
import RewardsClubWidget from '../components/ui/RewardsClubWidget';
import ImageZoom from '../components/ui/ImageZoom';
import { getSiteChargesSettings, getProductEffectiveCharges } from '../utils/siteSettings';
import { defaultOffers, findProductForOffer } from '../data/offers';
import { getAllProducts } from '../data/products';

const tabs = ['Description', 'Care Guide', 'Reviews'];

const parseProductDescription = (rawText) => {
  if (!rawText) return { intro: '', points: [] };
  const text = String(rawText).trim();

  // If text has bullet symbols like ■, •, etc.
  if (text.includes('■') || text.includes('•')) {
    const firstBulletIdx = text.search(/[■•]/);
    let intro = '';
    let bulletSection = text;

    if (firstBulletIdx > 0) {
      intro = text.substring(0, firstBulletIdx).trim();
      bulletSection = text.substring(firstBulletIdx);
    }

    const points = bulletSection
      .split(/[■•]/)
      .map(p => p.trim())
      .filter(p => p.length > 0);

    return { intro, points };
  }

  // If text has newlines
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length > 1) {
    const hasBulletPrefixes = lines.some(l => /^[-*•■–✓✔\d+.]\s+/.test(l));
    if (hasBulletPrefixes) {
      const points = [];
      let intro = '';
      lines.forEach(l => {
        if (/^[-*•■–✓✔\d+.]\s+/.test(l)) {
          points.push(l.replace(/^[-*•■–✓✔\d+.]\s+/, '').trim());
        } else if (points.length === 0) {
          intro = intro ? `${intro} ${l}` : l;
        } else {
          points.push(l);
        }
      });
      return { intro, points };
    }

    return { intro: '', points: lines };
  }

  return { intro: text, points: [] };
};

const ProductPage = () => {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart, items, updateQuantity } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { showToast } = useToast();
  const { user, token } = useAuth();
  const { t, localizeProduct } = useTranslation();
  const loc = localizeProduct && product ? localizeProduct(product) : product;

  const queryParams = new URLSearchParams(location.search);
  const isReviewMode = queryParams.get('review') === 'true';

  const [selectedVariant, setSelectedVariant] = useState(product?.variants?.[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState(isReviewMode ? 'Reviews' : 'Description');
  const [added, setAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mainImage, setMainImage] = useState(product?.image);
  const [activeThumbIndex, setActiveThumbIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  
  const gallery = product?.gallery && product.gallery.length > 0 
    ? product.gallery 
    : [product?.image].filter(Boolean);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', description: '' });
  const [showReviewForm, setShowReviewForm] = useState(isReviewMode);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const [canReview, setCanReview] = useState(false);

  const userReview = useMemo(() => {
    if (!user || !reviews || !reviews.length) return null;
    return reviews.find(r => {
      if (user.id && (String(r.userId) === String(user.id) || String(r.user?.id) === String(user.id))) {
        return true;
      }
      if (user.email && r.user?.email && String(r.user.email).toLowerCase() === String(user.email).toLowerCase()) {
        return true;
      }
      if (user.name && r.user?.name && String(r.user.name).trim().toLowerCase() === String(user.name).trim().toLowerCase()) {
        return true;
      }
      return false;
    }) || null;
  }, [user, reviews]);

  const handleToggleReviewForm = () => {
    if (!showReviewForm) {
      if (userReview) {
        setReviewForm({
          rating: userReview.rating || 5,
          title: userReview.title || '',
          description: userReview.description || ''
        });
      } else {
        setReviewForm({ rating: 5, title: '', description: '' });
      }
      setShowReviewForm(true);
    } else {
      setShowReviewForm(false);
    }
  };

  useEffect(() => {
    if (userReview && showReviewForm && !reviewForm.title && !reviewForm.description) {
      setReviewForm({
        rating: userReview.rating || 5,
        title: userReview.title || '',
        description: userReview.description || ''
      });
    }
  }, [userReview, showReviewForm]);

  const [activeOffers, setActiveOffers] = useState([]);
  const [appliedOfferId, setAppliedOfferId] = useState(() => {
    try {
      const raw = localStorage.getItem('sunttekagro_applied_offer');
      if (raw) {
        if (raw.startsWith('{')) {
          const parsed = JSON.parse(raw);
          return String(parsed?.offer?.id || parsed?.id || '');
        }
        return String(raw);
      }
    } catch {}
    return '';
  });

  useEffect(() => {
    fetch('/api/offers?activeOnly=true')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setActiveOffers(data);
        } else {
          setActiveOffers(defaultOffers || []);
        }
      })
      .catch(() => {
        setActiveOffers(defaultOffers || []);
      });
  }, []);

  const productOffers = useMemo(() => {
    if (!product) return [];
    const prodId = String(product.id || '').toLowerCase();
    const prodSlug = String(product.slug || '').toLowerCase();
    const prodName = String(product.name || '').toLowerCase();

    const matching = activeOffers.filter(o => {
      if (!o.isActive && o.isActive !== undefined) return false;
      if (o.applyTo === 'ALL') return true;
      if (Array.isArray(o.productIds) && o.productIds.length > 0) {
        return o.productIds.some(pid => {
          const s = String(pid).toLowerCase();
          return s === prodId || s === prodSlug || prodSlug.includes(s) || prodName.includes(s);
        });
      }
      const text = `${o.title || ''} ${o.subtitle || ''} ${o.tag || ''}`.toLowerCase();
      if (prodName.includes('greeno') && text.includes('greeno')) return true;
      if (prodName.includes('max root') && text.includes('max root')) return true;
      return false;
    });

    if (matching.length > 0) return matching;
    return activeOffers.slice(0, 3);
  }, [activeOffers, product]);

  const handleApplyOffer = (offer) => {
    const isBogo = offer.discountType === 'BOGO' || offer.discountType === 'BUY_X_GET_Y';
    const buyQty = Math.max(1, parseInt(offer.buyQty, 10) || 1);
    const getQty = Math.max(1, parseInt(offer.getQty, 10) || 1);
    const bundleSize = isBogo ? (buyQty + getQty) : 1;

    // Determine eligible product (current product if eligible, or find from catalog)
    let targetProduct = product;
    if (offer.applyTo === 'SPECIFIC' && Array.isArray(offer.productIds) && offer.productIds.length > 0) {
      const pids = offer.productIds.map(p => String(p).toLowerCase());
      const isCurrentMatch = pids.includes(String(product?.id).toLowerCase()) || pids.includes(String(product?.slug || '').toLowerCase());
      if (!isCurrentMatch) {
        targetProduct = findProductForOffer(offer, getAllProducts()) || product;
      }
    } else {
      const offerText = `${offer.title || ''} ${offer.subtitle || ''} ${offer.tag || ''}`.toLowerCase();
      const currentName = String(product?.name || '').toLowerCase();
      if ((offerText.includes('greeno') && !currentName.includes('greeno')) ||
          (offerText.includes('max root') && !currentName.includes('max root')) ||
          (offerText.includes('boroshine') && !currentName.includes('boroshine'))) {
        targetProduct = findProductForOffer(offer, getAllProducts()) || product;
      }
    }

    if (targetProduct) {
      const matchVariant = (targetProduct === product) ? selectedVariant : (targetProduct.variants?.[0] || null);
      const existing = (items || []).find(it => !it.isFreeGift && String(it.id) === String(targetProduct.id) && it.variant?.id === matchVariant?.id);
      if (existing && updateQuantity) {
        updateQuantity(existing.id, existing.variant?.id, bundleSize);
      } else if (addToCart) {
        addToCart(targetProduct, bundleSize, matchVariant);
      }
    }

    try {
      localStorage.setItem('sunttekagro_applied_offer', JSON.stringify({ offer, discount: 0 }));
      window.dispatchEvent(new Event('offer_updated'));
    } catch {
      try {
        localStorage.setItem('sunttekagro_applied_offer', String(offer.id));
        window.dispatchEvent(new Event('offer_updated'));
      } catch (e) {}
    }
    setAppliedOfferId(String(offer.id));
    showToast(`🎁 ${bundleSize}x ${targetProduct?.name || offer.title} added to cart with offer!`, 'cart');
  };

  useEffect(() => {
    if (isReviewMode) {
      setActiveTab('Reviews');
      setShowReviewForm(true);
    }
  }, [isReviewMode]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    window.scrollTo(0, 0);
    
    // Fetch product details
    apiFetch(`/products/${slug}`)
      .then(data => {
        if (isMounted && data && data.id) {
          setProduct(data);
          setSelectedVariant(data.variants?.[0] || null);
          setMainImage(data.image);
        } else {
          setProduct(null);
        }
      })
      .catch(err => console.error("Product fetch error:", err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });
      
    // Fetch all products for related section
    apiFetch('/products')
      .then(data => {
        if (isMounted && Array.isArray(data)) {
          setAllProducts(data);
        }
      })
      .catch(err => console.error("All products fetch error:", err));

    return () => { isMounted = false; };
  }, [slug]);

  useEffect(() => {
    if (product) {
      setMainImage(product.image);
      setActiveThumbIndex(0);
      setSelectedVariant(product.variants ? product.variants[0] : null);
      
      // Fetch Reviews
      fetch(`${import.meta.env.VITE_API_URL || '/api'}/reviews/product/${product.id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setReviews(data);
        })
        .catch(err => console.error('Error fetching reviews:', err));

      // Track recently viewed if logged in
      if (user && token) {
        fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/recently-viewed`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image
          })
        }).catch(err => console.error('Error tracking recent view:', err));

        // Check if user can review
        fetch(`${import.meta.env.VITE_API_URL || '/api'}/reviews/can-review/${product.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
          .then(res => res.json())
          .then(data => setCanReview(data.canReview))
          .catch(err => console.error('Error checking review permission:', err));
      }
    }
  }, [product, user, token]);

  useEffect(() => {
    if (gallery.length > 1 && !isHovered) {
      const interval = setInterval(() => {
        setActiveThumbIndex(prev => {
          const nextIndex = (prev + 1) % gallery.length;
          setMainImage(gallery[nextIndex]);
          return nextIndex;
        });
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [gallery, isHovered]);

  if (loading) {
    return (
      <div style={{ background: 'var(--off-white)' }}>
        <div className="container" style={{ paddingBottom: 'clamp(40px,5vw,80px)' }}>
          <div className="product-detail skeleton-loader">
            <div className="product-left-column">
              <div className="skeleton-box" style={{ height: 20, width: '40%', marginBottom: 16 }} />
              <div className="skeleton-box" style={{ height: 500, borderRadius: 24 }} />
              <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                {[1, 2, 3, 4].map(i => <div key={i} className="skeleton-box" style={{ height: 80, width: 80, borderRadius: 12 }} />)}
              </div>
            </div>
            <div className="product-detail-info">
              <div className="skeleton-box" style={{ height: 48, width: '80%', marginBottom: 16 }} />
              <div className="skeleton-box" style={{ height: 24, width: '50%', marginBottom: 32 }} />
              <div className="skeleton-box" style={{ height: 32, width: '30%', marginBottom: 24 }} />
              <div className="skeleton-box" style={{ height: 80, width: '100%', borderRadius: 12, marginBottom: 24 }} />
              <div className="skeleton-box" style={{ height: 56, width: '100%', borderRadius: 12, marginBottom: 32 }} />
              <div className="skeleton-box" style={{ height: 120, width: '100%', borderRadius: 12 }} />
            </div>
          </div>
        </div>
        <style>{`
          .skeleton-loader { padding-top: 24px; }
          .skeleton-box {
            background: linear-gradient(90deg, #E2E8F0 25%, #F8FAFC 50%, #E2E8F0 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite linear;
            border-radius: 8px;
          }
          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="not-found container" style={{ minHeight: '60vh', flexDirection: 'column', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '80px 16px' }}>
        <div style={{ fontSize: '4rem' }}></div>
        <h1 style={{ fontSize: '2rem', margin: '16px 0 8px' }}>Fertilizer Not Found</h1>
        <p style={{ color: 'var(--text-light)' }}>This fertilizer may have moved or sold out.</p>
        <Link to="/collections/fertilizers" className="btn btn-primary" style={{ marginTop: 24 }}>Browse All Fertilizers</Link>
      </div>
    );
  }

  const related = allProducts.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  const hasMultipleVariants = Array.isArray(product.variants) && product.variants.length > 1;
  const price = (hasMultipleVariants && selectedVariant?.price) ? selectedVariant.price : product.price;
  const mrp = (hasMultipleVariants && selectedVariant?.mrp) ? selectedVariant.mrp : (product.mrp || product.price);
  const discount = (mrp && mrp > price) ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const chargesSettings = getSiteChargesSettings();
  const effectiveCharges = getProductEffectiveCharges(product, chargesSettings);
  const isExtraCourier = effectiveCharges.shippingFee > 0;
  const courierCharge = effectiveCharges.shippingFee;
  const hasSpecificCourierCharge = isExtraCourier && courierCharge > 0;

  const activeVariant = hasMultipleVariants ? selectedVariant : { ...selectedVariant, price: product.price, mrp: product.mrp };

  const handleAddToCart = () => {
    addToCart(product, quantity, activeVariant);
    setAdded(true);
    showToast(`🌿 ${loc.name} added to your cart!`, 'cart');
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, activeVariant);
    if (!user) {
      showToast('Please login or register first to proceed to checkout', 'error');
      navigate('/account/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  const handleThumbnailClick = (img, index) => {
    setMainImage(img);
    setActiveThumbIndex(index);
  };

  return (
    <div style={{ background: 'var(--off-white)' }}>
      <div className="container" style={{ paddingBottom: 'clamp(40px,5vw,80px)' }}>
        <div className="product-detail">
          {/* Left Column (Sticky Breadcrumb + Gallery) */}
          <div className="product-left-column">
            <nav className="breadcrumb" aria-label="Breadcrumb" style={{ padding: '0 0 16px 0' }}>
              <div className="breadcrumb-item"><Link to="/">{t('nav.home', 'Home')}</Link> <span>/</span></div>
              <div className="breadcrumb-item"><Link to="/collections/fertilizers">{t('nav.fertilizers', 'Fertilizers')}</Link> <span>/</span></div>
              <div className="breadcrumb-item active">{loc.name}</div>
            </nav>

            <div 
              className="product-gallery" 
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              {gallery.length > 1 && (
                <div className="product-thumbs">
                  {gallery.map((img, i) => {
                    const isVid = img && (img.startsWith('data:video') || img.endsWith('.mp4') || img.endsWith('.webm'));
                    return isVid ? (
                      <video 
                        key={i} 
                        src={img} 
                        className={`product-thumb${activeThumbIndex === i ? ' active' : ''}`} 
                        onClick={() => handleThumbnailClick(img, i)}
                        onMouseEnter={() => handleThumbnailClick(img, i)}
                        muted loop playsInline
                        style={{ objectFit: 'cover' }}
                      />
                    ) : (
                      <img 
                        key={i} 
                        src={img} 
                        alt={`${loc.name} view ${i + 1}`} 
                        className={`product-thumb${activeThumbIndex === i ? ' active' : ''}`} 
                        loading="lazy" 
                        onClick={() => handleThumbnailClick(img, i)}
                        onMouseEnter={() => handleThumbnailClick(img, i)}
                        onError={e => { e.target.src = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200&h=200&fit=crop'; }}
                      />
                    );
                  })}
                </div>
              )}

              <div className="product-main-img-wrapper">
                <ImageZoom
                  src={mainImage || product.image}
                  alt={loc.name}
                  onOpenLightbox={() => setLightboxOpen(true)}
                />
                <button
                  onClick={() => {
                    toggleWishlist(product);
                    showToast(isWishlisted(product.id) ? 'Removed from Wishlist' : `❤️ ${loc.name} saved to Wishlist!`, 'wishlist');
                  }}
                  style={{
                    position: 'absolute',
                    top: 14,
                    right: 14,
                    zIndex: 20,
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(226, 232, 240, 0.9)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                    color: isWishlisted(product.id) ? '#DC2626' : '#64748B',
                    transition: 'all 0.2s ease'
                  }}
                  aria-label={isWishlisted(product.id) ? 'Remove from wishlist' : 'Save to wishlist'}
                  title={isWishlisted(product.id) ? 'Saved' : 'Save'}
                >
                  <Heart size={20} fill={isWishlisted(product.id) ? '#DC2626' : 'none'} stroke={isWishlisted(product.id) ? '#DC2626' : 'currentColor'} />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Info */}
          <div className="product-detail-info">
            {product.badge && (
              <span className="badge badge-green" style={{ marginBottom: 8 }}>{product.badge}</span>
            )}
            <h1 className="product-detail-name">{loc.name}</h1>
            {loc.subtitle && (
              <p style={{ color: 'var(--text-light)', marginBottom: 12, fontSize: '1rem' }}>{loc.subtitle}</p>
            )}

            {/* Rating */}
            {product.rating && (
              <div className="product-detail-rating">
                <StarRating rating={product.rating} size={16} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{product.rating}</span>
                <span style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>({product.reviews} {t('product.reviewsCount', 'reviews')})</span>
              </div>
            )}

            {/* Price */}
            <div className="product-detail-price" style={{ marginBottom: 12 }}>
              <span className="price-main">₹{price}</span>
              {mrp && <span className="price-mrp">₹{mrp}</span>}
              {discount > 0 && <span className="price-discount">{discount}% OFF</span>}
            </div>

            {/* Order Extra Charges Badge (Product First Priority -> Settings Fallback) */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              padding: '12px 14px',
              borderRadius: 10,
              marginBottom: 20,
              background: effectiveCharges.shippingFee === 0 ? '#F0FDF4' : '#FFF7ED',
              border: `1.5px solid ${effectiveCharges.shippingFee === 0 ? '#BBF7D0' : '#FED7AA'}`
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: effectiveCharges.shippingFee === 0 ? '#16A34A' : '#EA580C',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    flexShrink: 0
                  }}>
                    <Truck size={17} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 800, color: effectiveCharges.shippingFee === 0 ? '#15803D' : '#9A3412' }}>
                      {effectiveCharges.shippingFee === 0
                        ? t('product.freeDeliveryIncluded', 'Free Delivery (Included in Price)')
                        : `${t('product.deliveryFee', 'Delivery Fee')}: ₹${effectiveCharges.shippingFee}${effectiveCharges.freeShippingThreshold > 0 ? ` (${t('product.freeAbove', 'Free on orders above ₹{threshold}', { threshold: effectiveCharges.freeShippingThreshold })})` : ''}`}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: effectiveCharges.shippingFee === 0 ? '#166534' : '#C2410C' }}>
                      {effectiveCharges.shippingFee === 0
                        ? t('product.standardShippingIncluded', 'Standard shipping included for this product.')
                        : `${t('product.standardCourierApplies', 'Standard courier charge of ₹{fee} applies.', { fee: effectiveCharges.shippingFee })}${effectiveCharges.freeShippingThreshold > 0 ? t('product.addItemsForFreeDelivery', ' Add items above ₹{threshold} for free delivery.', { threshold: effectiveCharges.freeShippingThreshold }) : ''}`}
                    </div>
                  </div>
                </div>
                {effectiveCharges.isCustom && (
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, background: '#FEF3C7', color: '#92400E', padding: '3px 8px', borderRadius: 4, border: '1px solid #FDE68A' }}>
                    🏷️ {t('product.customRateBadge', 'Product Custom Rate')}
                  </span>
                )}
              </div>

              {/* Extra Charges Details (GST, Packaging, COD) */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', paddingTop: 6, borderTop: '1px dashed rgba(0,0,0,0.1)', fontSize: '0.74rem', color: '#475569' }}>
                {effectiveCharges.gstRate > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span>🏷️</span>
                    <strong>{t('product.gst', 'GST:')}</strong> {effectiveCharges.gstType === 'exclusive' ? `+${effectiveCharges.gstRate}% ${t('product.extraAtCheckout', 'Extra at Checkout')}` : `${effectiveCharges.gstRate}% ${t('product.includedInPrice', 'Included in Price')}`}
                  </span>
                )}
                {effectiveCharges.handlingFee > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span>📦</span>
                    <strong>{t('product.handling', 'Handling:')}</strong> ₹{effectiveCharges.handlingFee} {t('product.perOrder', 'per order')}
                  </span>
                )}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span>{effectiveCharges.isCodAvailable ? '💵' : '🚫'}</span>
                  <strong>{t('product.cod', 'COD:')}</strong> {effectiveCharges.isCodAvailable ? t('product.available', 'Available') : t('product.notAvailablePrepaid', 'Not Available (Prepaid Only)')}
                </span>
              </div>
            </div>

            {/* Active Promotional Offers Section */}
            {productOffers.length > 0 && (
              <div style={{
                background: 'linear-gradient(135deg, #FFFBF5 0%, #FFF7ED 100%)',
                border: '1.5px solid #FED7AA',
                borderRadius: 12,
                padding: '12px 14px',
                marginBottom: 20,
                boxShadow: '0 2px 10px rgba(234, 88, 12, 0.06)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '1.05rem' }}>🎁</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#C2410C' }}>
                      {t('product.availableOffers', 'Available best combo Offers and Bundles')}
                    </span>
                  </div>
                  <Link
                    to="/offers"
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      color: '#EA580C',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      background: '#FFFFFF',
                      padding: '3px 10px',
                      borderRadius: 6,
                      border: '1px solid #FED7AA',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                    }}
                  >
                    {t('product.viewAllOffers', 'View All Offers')} →
                  </Link>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {productOffers.slice(0, 3).map((offer, idx) => {
                    const isOfferApplied = String(appliedOfferId) === String(offer.id) || (offer.tag && String(appliedOfferId) === String(offer.tag));
                    return (
                      <div
                        key={offer.id || idx}
                        style={{
                          background: '#FFFFFF',
                          border: isOfferApplied ? '1.5px solid #059669' : '1px solid #FED7AA',
                          borderRadius: 8,
                          padding: '8px 10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                            <span style={{
                              fontSize: '0.66rem',
                              fontWeight: 800,
                              color: isOfferApplied ? '#059669' : '#C2410C',
                              background: isOfferApplied ? '#ECFDF5' : '#FFEDD5',
                              padding: '1px 6px',
                              borderRadius: 4,
                              textTransform: 'uppercase',
                              letterSpacing: '0.03em'
                            }}>
                              {offer.tag || (offer.discountType === 'BOGO' ? 'BOGO OFFER' : 'SPECIAL')}
                            </span>
                            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {offer.title}
                            </span>
                          </div>
                          {offer.subtitle && (
                            <div style={{ fontSize: '0.72rem', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {offer.subtitle}
                            </div>
                          )}
                        </div>

                        <div>
                          {isOfferApplied ? (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              color: '#059669',
                              background: '#ECFDF5',
                              border: '1px solid #A7F3D0',
                              padding: '4px 10px',
                              borderRadius: 6,
                              whiteSpace: 'nowrap'
                            }}>
                              <CheckCircle2 size={12} /> {t('product.offerActivated', 'Activated')}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleApplyOffer(offer)}
                              style={{
                                background: 'linear-gradient(135deg, #FF6A00 0%, #EA580C 100%)',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: 6,
                                padding: '5px 12px',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                boxShadow: '0 2px 6px rgba(234, 88, 12, 0.25)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4
                              }}
                            >
                              <Gift size={12} /> {t('product.activateOffer', 'Add product')}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Reward Points Widget */}
            {product.rewardPoints > 0 && (
              <div style={{
                background: 'linear-gradient(135deg, var(--green-pale) 0%, #e6f4ea 100%)',
                border: '1.5px solid var(--green-mint)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 20
              }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--green-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                  <Gift size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--green-dark)', display: 'block' }}>
                    {t('product.rewardPoints', 'Reward Points')}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-dark)' }}>
                    {t('product.earnPoints', 'Earn {points} Points (₹{points} value) on this purchase!', { points: product.rewardPoints })}
                  </span>
                </div>
              </div>
            )}

            {/* Variants + Size Guide Button */}
            {product.variants && product.variants.length > 1 && (
              <div className="variant-selector">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <p className="variant-label" style={{ margin: 0 }}>{t('product.size', 'Size:')} <strong>{selectedVariant?.size}</strong></p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    style={{ border: 'none', background: 'none', color: 'var(--green-primary)', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}
                  >
                    <Ruler size={14} /> {t('product.sizeGuide', 'Size Guide')}
                  </button>
                </div>
                <div className="variant-options">
                  {product.variants.map(v => (
                    <button
                      key={v.id}
                      className={`variant-btn${selectedVariant?.id === v.id ? ' active' : ''}`}
                      onClick={() => setSelectedVariant(v)}
                      aria-pressed={selectedVariant?.id === v.id}
                    >
                      {v.size}
                      {v.height && v.height !== 'N/A' && <span style={{ fontSize: '0.7rem', display: 'block', opacity: 0.7 }}>{v.height}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Add to cart & Buy Now row */}
            {product.isComingSoon || product.badge === 'Coming Soon' || product.badge === 'COMING SOON' ? (
              <div style={{
                width: '100%',
                padding: '18px 24px',
                background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
                border: '2px solid #FFD8A8',
                borderRadius: 16,
                color: '#C2410C',
                fontWeight: 800,
                textAlign: 'center',
                fontSize: '1.05rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                marginBottom: 24,
                boxShadow: '0 4px 14px rgba(255,106,0,0.12)'
              }}>
                {t('product.comingSoonOrders', '🚀 Coming Soon — Orders Opening Shortly!')}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
                {/* Quantity Stepper */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: '#FFFFFF',
                  borderRadius: 50,
                  padding: '2px 4px',
                  border: '1.5px solid #E2E8F0',
                  height: 50
                }}>
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} style={{ width: 34, height: 42, border: 'none', background: 'none', fontSize: '1.2rem', fontWeight: 800, color: '#334155', cursor: 'pointer' }}>−</button>
                  <span style={{ width: 28, textAlign: 'center', fontWeight: 800, fontSize: '0.95rem', color: '#0F172A' }}>{quantity}</span>
                  <button onClick={() => setQuantity(q => q + 1)} style={{ width: 34, height: 42, border: 'none', background: 'none', fontSize: '1.2rem', fontWeight: 800, color: '#334155', cursor: 'pointer' }}>+</button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  style={{
                    flex: 1,
                    minWidth: 135,
                    height: 52,
                    background: added ? '#059669' : '#FFFFFF',
                    color: added ? '#FFFFFF' : '#0B3C2D',
                    border: added ? '2px solid #059669' : '2px solid #0B3C2D',
                    borderRadius: 50,
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 4px 14px rgba(11, 60, 45, 0.08)',
                    transition: 'all 0.2s ease'
                  }}
                  id="product-add-to-cart-btn"
                >
                  <ShoppingCart size={18} color={added ? '#FFFFFF' : '#0B3C2D'} />
                  {added ? t('product.added', '✓ Added!') : t('product.addToCart', 'Add to Cart')}
                </button>

                {/* Buy Now */}
                <button
                  onClick={handleBuyNow}
                  style={{
                    flex: 1,
                    minWidth: 135,
                    height: 52,
                    background: 'linear-gradient(135deg, #FF6A00 0%, #E05200 100%)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 50,
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 8px 24px rgba(255, 106, 0, 0.35)',
                    transition: 'all 0.2s ease'
                  }}
                  id="product-buy-now-btn"
                >
                  <Zap size={18} fill="#FFFFFF" color="#FFFFFF" />
                  {t('product.buyNow', 'Buy Now')}
                </button>
              </div>
            )}

            <div className="product-meta-grid">
              {/* Perks */}
              <div className="product-perks">
                {[
                  { 
                    icon: <Truck size={16} />, 
                    text: t('product.perkDelivery', 'Fast & Safe Doorstep Delivery') 
                  },
                  { icon: <Shield size={16} />, text: t('product.perkFarmers', 'Trusted by Farmers') },
                  { icon: <RotateCcw size={16} />, text: t('product.perkQuality', 'Quality Assured') },
                  { icon: <MessageCircle size={16} />, text: t('product.perkSupport', 'WhatsApp fertilizer support') },
                ].map((perk, i) => (
                  <div key={i} className="product-perk">
                    <span className="perk-icon">{perk.icon}</span>
                    <span style={{ fontSize: '0.78rem', flex: 1, minWidth: 0 }}>{perk.text}</span>
                  </div>
                ))}
              </div>

              {/* Pincode Checker */}
              <PincodeChecker />
            </div>

            {/* Tabs Wrapper */}
            <div style={{ background: 'rgba(255, 255, 255, 0.4)', borderRadius: '16px', padding: '24px', marginTop: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid rgba(255,255,255,0.6)' }}>
              {/* Tabs */}
              <div className="product-tabs">
                <div className="product-tab-list" role="tablist">
                  {tabs.map(tab => {
                    const label = tab === 'Description' ? t('product.description', 'Description')
                      : tab === 'Care Guide' ? t('product.howToUse', 'Care Guide')
                      : t('product.customerReviews', 'Reviews');
                    return (
                      <button
                        key={tab}
                        className={`product-tab${activeTab === tab ? ' active' : ''}`}
                        role="tab"
                        aria-selected={activeTab === tab}
                        onClick={() => setActiveTab(tab)}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div role="tabpanel">
                {activeTab === 'Description' && (() => {
                  const descText = loc.description || product.description || '';
                  const cleanDesc = (typeof descText === 'string' && !descText.toUpperCase().includes('QUERY LENGTH LIMIT') && !descText.toUpperCase().includes('MYMEMORY WARNING'))
                    ? descText
                    : (product.description || '');
                  const { intro, points } = parseProductDescription(cleanDesc);

                  if (!intro && points.length === 0) {
                    return <p className="product-description" style={{ margin: 0 }}>No description available.</p>;
                  }

                  return (
                    <div className="product-description-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {intro && (
                        <p className="product-description-intro" style={{ 
                          fontSize: '0.92rem', 
                          color: 'var(--text-dark)', 
                          lineHeight: 1.6, 
                          margin: '0 0 4px 0',
                          fontWeight: points.length > 0 ? 500 : 400
                        }}>
                          {intro}
                        </p>
                      )}

                      {points.length > 0 && (
                        <ul className="product-points-list" style={{ 
                          listStyle: 'none', 
                          padding: 0, 
                          margin: 0, 
                          display: 'flex', 
                          flexDirection: 'column', 
                          gap: '6px' 
                        }}>
                          {points.map((point, index) => (
                            <li 
                              key={index}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '8px',
                                padding: '2px 0',
                                fontSize: '0.88rem',
                                color: 'var(--text-medium)',
                                lineHeight: 1.55
                              }}
                            >
                              <CheckCircle2 
                                size={15} 
                                style={{ 
                                  color: 'var(--green-primary)', 
                                  marginTop: '3px', 
                                  flexShrink: 0 
                                }} 
                              />
                              <span style={{ flex: 1 }}>{point}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })()}
                {activeTab === 'Care Guide' && product.careGuide && (
                  <div className="care-guide-grid">
                    {Object.entries(product.careGuide)
                      .filter(([key, val]) => {
                        if (['courierType', 'courierCharge', 'extraCharges', 'translations'].includes(key)) return false;
                        return typeof val === 'string' || typeof val === 'number';
                      })
                      .map(([key, val]) => {
                      const icons = { water: '💧', light: '☀️', temperature: '🌡️', humidity: '💦' };
                      const displayLabel = {
                        water: 'Watering',
                        light: 'Sunlight',
                        temperature: 'Temperature',
                        humidity: 'Humidity'
                      }[key] || key;
                      return (
                        <div key={key} className="care-item">
                          <span className="care-icon">{icons[key] || '🌿'}</span>
                          <div>
                            <div className="care-label" style={{ textTransform: 'capitalize' }}>{displayLabel}</div>
                            <div className="care-value">{String(val)}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {activeTab === 'Reviews' && (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--green-primary)', lineHeight: 1 }}>{product.rating}</div>
                        <StarRating rating={product.rating} size={18} />
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginTop: 4 }}>{product.reviews} reviews</div>
                      </div>
                      {user ? (
                        <div style={{ marginLeft: 'auto' }}>
                          <button
                            onClick={handleToggleReviewForm}
                            className="btn btn-primary"
                            style={{
                              padding: '8px 20px',
                              borderRadius: 20,
                              fontWeight: 700,
                              background: (userReview && !showReviewForm) ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)' : undefined,
                              border: (userReview && !showReviewForm) ? 'none' : undefined,
                              boxShadow: (userReview && !showReviewForm) ? '0 2px 8px rgba(16, 185, 129, 0.3)' : undefined
                            }}
                          >
                            {showReviewForm 
                              ? t('product.cancelReview', 'Cancel') 
                              : (userReview ? t('product.updateYourReview', '✏️ Update Your Review') : t('product.writeReview', '✍️ Write a Review'))}
                          </button>
                        </div>
                      ) : (
                        <div style={{ marginLeft: 'auto' }}>
                          <Link to="/account/login" className="btn btn-outline" style={{ fontSize: '0.82rem' }}>
                            {t('product.loginToWriteReview', 'Login to Write Review')}
                          </Link>
                        </div>
                      )}
                    </div>
                    
                    {showReviewForm && (
                      <div style={{ background: '#f9f9f9', padding: 24, borderRadius: 12, marginBottom: 32, border: userReview ? '1.5px solid #A7F3D0' : '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                          <div>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-dark)' }}>
                              {userReview ? t('product.updateYourReview', 'Update Your Review') : t('product.writeReview', 'Write a Review')}
                            </h3>
                            {userReview && (
                              <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#059669' }}>
                                {t('product.alreadyReviewedNotice', 'You have already reviewed this product. You can update your rating and feedback below.')}
                              </p>
                            )}
                          </div>
                          <button 
                            type="button" 
                            onClick={() => setShowReviewForm(false)} 
                            style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}
                          >
                            ✕ {t('product.cancelReview', 'Cancel')}
                          </button>
                        </div>

                        <form onSubmit={(e) => {
                          e.preventDefault();
                          setIsSubmittingReview(true);
                          fetch(`${import.meta.env.VITE_API_URL || '/api'}/reviews`, {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({
                              productId: String(product.id),
                              rating: reviewForm.rating,
                              title: reviewForm.title,
                              description: reviewForm.description,
                              images: []
                            })
                          }).then(async (res) => {
                            const data = await res.json();
                            if (res.ok) {
                              showToast(userReview ? t('product.reviewUpdated', 'Your review has been updated successfully!') : t('product.reviewSubmitted', 'Review submitted successfully!'), 'cart');
                              setShowReviewForm(false);
                              const newReviewItem = {
                                ...data,
                                user: data.user || { id: user.id, name: user.name, email: user.email }
                              };
                              setReviews(prev => {
                                const withoutMine = prev.filter(r => 
                                  !(user.id && (String(r.userId) === String(user.id) || String(r.user?.id) === String(user.id))) &&
                                  !(user.email && String(r.user?.email).toLowerCase() === String(user.email).toLowerCase()) &&
                                  !(user.name && String(r.user?.name).trim().toLowerCase() === String(user.name).trim().toLowerCase())
                                );
                                return [newReviewItem, ...withoutMine];
                              });
                            } else {
                              showToast(data.message || 'Failed to submit review', 'error');
                            }
                          }).catch(() => showToast('Network error', 'error'))
                          .finally(() => setIsSubmittingReview(false));
                        }}>
                          <div style={{ marginBottom: 16 }}>
                            <label style={{ display: 'block', marginBottom: 8, fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-dark)' }}>Overall Rating</label>
                            <div style={{ display: 'flex', gap: 4 }}>
                              {[1, 2, 3, 4, 5].map(star => (
                                <button type="button" key={star} onClick={() => setReviewForm({ ...reviewForm, rating: star })} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                                  <Star size={24} color={star <= reviewForm.rating ? '#FFB347' : '#ddd'} fill={star <= reviewForm.rating ? '#FFB347' : 'transparent'} />
                                </button>
                              ))}
                            </div>
                          </div>
                          <div style={{ marginBottom: 16 }}>
                            <label style={{ display: 'block', marginBottom: 8, fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-dark)' }}>Add a headline</label>
                            <input type="text" required value={reviewForm.title} onChange={e => setReviewForm({ ...reviewForm, title: e.target.value })} placeholder="What's most important to know?" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', fontSize: '0.9rem' }} />
                          </div>
                          <div style={{ marginBottom: 24 }}>
                            <label style={{ display: 'block', marginBottom: 8, fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-dark)' }}>Add a written review</label>
                            <textarea required value={reviewForm.description} onChange={e => setReviewForm({ ...reviewForm, description: e.target.value })} placeholder="What did you like or dislike?" rows="4" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', fontSize: '0.9rem', resize: 'vertical' }}></textarea>
                          </div>
                          <button 
                            type="submit" 
                            className="btn btn-primary" 
                            disabled={isSubmittingReview}
                            style={{ 
                              width: '100%', 
                              background: userReview ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)' : undefined,
                              border: userReview ? 'none' : undefined,
                              fontWeight: 700
                            }}
                          >
                            {isSubmittingReview 
                              ? 'Saving...' 
                              : (userReview ? t('product.updateReviewBtn', 'Update Review') : t('product.submitReviewBtn', 'Submit Review'))}
                          </button>
                        </form>
                      </div>
                    )}

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24 }}>
                      <h3 style={{ margin: '0 0 20px', fontSize: '1.2rem', color: 'var(--text-dark)' }}>
                        {t('product.customerReviews', 'Customer Reviews')}
                      </h3>
                      {reviews.length === 0 ? (
                        <p style={{ color: 'var(--text-light)' }}>No reviews yet. Be the first to review this product!</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                          {reviews.map(review => {
                            const isMyReview = user && (
                              (user.id && (String(review.userId) === String(user.id) || String(review.user?.id) === String(user.id))) ||
                              (user.email && String(review.user?.email).toLowerCase() === String(user.email).toLowerCase()) ||
                              (user.name && String(review.user?.name).trim().toLowerCase() === String(user.name).trim().toLowerCase())
                            );

                            return (
                              <div 
                                key={review.id} 
                                style={{ 
                                  borderBottom: '1px solid var(--border)', 
                                  paddingBottom: isMyReview ? 16 : 24,
                                  background: isMyReview ? '#F8FAFC' : 'transparent',
                                  padding: isMyReview ? '16px' : '0 0 24px 0',
                                  borderRadius: isMyReview ? '10px' : 0,
                                  border: isMyReview ? '1.5px solid #CBD5E1' : undefined
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: isMyReview ? '#ECFDF5' : 'var(--green-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isMyReview ? '#059669' : 'var(--green-primary)', fontWeight: 700, fontSize: '0.9rem' }}>
                                      {review.user?.name ? review.user.name.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-dark)' }}>{review.user?.name || 'Customer'}</span>
                                      {isMyReview && (
                                        <span style={{ fontSize: '0.7rem', fontWeight: 800, background: '#DCFCE7', color: '#15803D', padding: '2px 8px', borderRadius: 4, border: '1px solid #BBF7D0' }}>
                                          ✓ {t('product.yourReviewBadge', 'Your Review')}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {isMyReview && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setReviewForm({
                                          rating: review.rating || 5,
                                          title: review.title || '',
                                          description: review.description || ''
                                        });
                                        setShowReviewForm(true);
                                      }}
                                      style={{
                                        border: '1px solid #CBD5E1',
                                        background: '#FFFFFF',
                                        color: '#0F172A',
                                        fontSize: '0.74rem',
                                        fontWeight: 700,
                                        padding: '4px 10px',
                                        borderRadius: 6,
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 4
                                      }}
                                    >
                                      ✏️ {t('product.editReview', 'Edit')}
                                    </button>
                                  )}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                  <StarRating rating={review.rating} size={14} />
                                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-dark)' }}>{review.title}</span>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: 12 }}>
                                  Reviewed on {new Date(review.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                                </div>
                                <p style={{ fontSize: '0.95rem', color: 'var(--text-dark)', lineHeight: 1.5, margin: 0 }}>
                                  {review.description}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            {/* End Tabs Wrapper */}

          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div style={{ marginTop: 24 }}>
            <h2 className="section-title" style={{ marginBottom: 24 }}>You May Also Like</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }} className="related-grid">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Add To Cart Bar */}
      <StickyAddToCartBar product={product} selectedVariant={selectedVariant} />

      {/* Size Guide Modal */}
      <SizeGuideModal isOpen={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      {/* High-Res Image Lightbox Modal */}
      <ImageLightboxModal imgSrc={mainImage || product.image} altText={product.name} isOpen={lightboxOpen} onClose={() => setLightboxOpen(false)} />

      <style>{`@media(max-width:1024px){.related-grid{grid-template-columns:repeat(2,1fr)!important;}}`}</style>

    </div>
  );
};

export default ProductPage;
