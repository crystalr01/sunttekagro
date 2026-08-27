import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';

const ProductSection = ({ title, subtitle, products = [], viewAllHref, sectionClass = '' }) => {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    const amount = 260 * 2;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  if (!products.length) return null;

  return (
    <section className={`section product-section ${sectionClass}`} aria-label={title}>
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">{title}</h2>
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>
          {viewAllHref && (
            <Link to={viewAllHref} className="view-all-link" aria-label={`View all ${title}`}>
              View all <ChevronRight size={16} />
            </Link>
          )}
        </div>

        <div className="carousel-wrapper">
          {/* Desktop grid — 4 col */}
          <div className="carousel-track" style={{ display: 'grid' }}>
            {products.slice(0, 4).map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {/* Mobile horizontal scroll */}
          <div
            className="carousel-scroll"
            ref={scrollRef}
            style={{ display: 'none' }}
            aria-label={`${title} carousel`}
          >
            {products.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {products.length > 4 && (
            <div className="carousel-nav">
              <button className="carousel-btn" onClick={() => scroll('left')} aria-label="Previous products">
                <ChevronLeft size={18} />
              </button>
              <button className="carousel-btn" onClick={() => scroll('right')} aria-label="Next products">
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Show all 8 in a wider grid on large screen */}
        {products.length > 4 && (
          <div
            className="carousel-track"
            style={{
              gridTemplateColumns: 'repeat(4, 1fr)',
              marginTop: '16px',
              display: 'none'
            }}
          >
            {products.slice(4, 8).map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @media (min-width: 1025px) {
          .carousel-track { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; }
          .carousel-scroll { display: none !important; }
        }
        @media (max-width: 1024px) {
          .carousel-track { display: none !important; }
          .carousel-scroll { display: flex !important; }
        }
      `}</style>
    </section>
  );
};

// Full 8-product section
export const ProductSectionFull = ({ title, subtitle, products = [], viewAllHref, bg }) => {
  return (
    <section className="product-section product-section-full" style={{
      ...(bg ? { background: bg } : {}),
      position: 'relative',
      padding: 'clamp(16px, 2vw, 24px) 0',
      boxSizing: 'border-box'
    }} aria-label={title}>
      <div style={{ width: '100%', margin: '0' }}>
        <div className="section-header product-section-full-header">
          <div>
            <h2 className="product-section-full-title" style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 'clamp(1.5rem, 3.8vw, 2.4rem)',
              fontWeight: 500,
              color: '#12241E',
              margin: 0,
              letterSpacing: '-0.01em',
              textAlign: 'left'
            }}>
              {title}
            </h2>
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>
          {viewAllHref && (
            <Link to={viewAllHref} className="view-all-link">
              View all <ChevronRight size={16} />
            </Link>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}
          className="products-grid-full">
          {products.slice(0, 8).map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
      <style>{`
        .product-section-full-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: clamp(24px, 4vw, 40px);
          padding: 0 var(--container-padding);
        }
        .products-grid-full {
          padding: 0 var(--container-padding);
        }
        .view-all-link {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #E8612C;
          font-weight: 700;
          text-decoration: none;
        }
        @media (max-width: 1024px) { .products-grid-full { grid-template-columns: repeat(3, 1fr) !important; } }
        @media (max-width: 768px) {
          .product-section-full-header {
            align-items: center !important;
            padding: 0 20px !important;
          }
          .product-section-full-title {
            font-size: clamp(1.35rem, 5vw, 1.8rem) !important;
            white-space: nowrap;
          }
          .view-all-link {
            font-size: 0.9rem;
            white-space: nowrap;
          }
          .products-grid-full {
            display: grid !important;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 12px !important;
            overflow-x: visible !important;
            padding: 0 20px !important;
          }
          .products-grid-full > * {
            flex: unset !important;
            width: 100% !important;
          }
        }
      `}</style>
    </section>
  );
};

export default ProductSection;
