import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { categories as defaultCategories } from '../../data/categories';

const CategoryGrid = () => {
  const [categories, setCategories] = useState(defaultCategories);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_categories');
      if (saved) {
        setCategories(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading categories from localStorage:', error);
    }
  }, []);

  return (
    <section
      style={{
        background: '#0B3C2D', // Dark green background
        padding: 'clamp(24px, 3vw, 32px) 0 clamp(24px, 3vw, 32px) 0',
        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        boxSizing: 'border-box'
      }}
      aria-label="Shop by category"
    >
      <div style={{ width: '100%', margin: '0' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: 'clamp(8px, 1.5vw, 24px)',
            flexWrap: 'nowrap',
            padding: '0 clamp(12px, 3vw, 48px)',
            width: '100%',
            boxSizing: 'border-box'
          }}
          className="categories-row"
        >
          {categories.map(cat => (
              <Link
                to={`/collections/${cat.slug}`}
                key={cat.id}
                style={{
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px',
                  flex: '1 1 0',
                  minWidth: 0
                }}
                className="cat-link"
                id={`category-${cat.slug}`}
              >
              <div className="cat-card">
                <div className="cat-img-wrap">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    onError={e => {
                      e.target.src = cat.fallbackImg || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=180&h=180&fit=crop';
                    }}
                  />
                </div>
              </div>
              <span className="cat-label-bottom">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    <style>{`
      .cat-card {
        width: 100%;
        max-width: 160px;
        aspect-ratio: 1;
        border-radius: 50%;
        position: relative;
        overflow: hidden;
        box-shadow: 0 10px 24px rgba(0,0,0,0.25);
        transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease;
        border: 4px solid rgba(255, 255, 255, 0.1);
      }

      .cat-img-wrap {
        width: 100%;
        height: 100%;
      }
      
      .cat-img-wrap img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
      }

      .cat-label-bottom {
        color: #FFFFFF;
        font-size: 1rem;
        font-weight: 800;
        text-align: center;
        letter-spacing: 0.5px;
        transition: color 0.3s ease, transform 0.3s ease;
      }

      .cat-link:hover .cat-card {
        transform: translateY(-8px);
        box-shadow: 0 16px 32px rgba(255, 106, 0, 0.3);
        border-color: rgba(255, 106, 0, 0.5);
      }
      
      .cat-link:hover .cat-img-wrap img {
        transform: scale(1.15) rotate(3deg);
      }

      .cat-link:hover .cat-label-bottom {
        color: var(--orange-primary);
        transform: translateY(-4px);
      }

      @media (max-width: 900px) {
        .categories-row {
          justify-content: flex-start !important;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          padding-bottom: 16px !important; /* space for scrollbar */
          padding-left: 0 !important;
          padding-right: 0 !important;
          scroll-snap-type: x mandatory;
          gap: 16px !important;
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
        .categories-row::-webkit-scrollbar {
          display: none; /* Chrome, Safari and Opera */
        }
        .cat-link {
          flex: 0 0 auto !important;
          width: 85px;
          scroll-snap-align: start;
        }
        .cat-label-bottom {
          font-size: 0.75rem;
          white-space: normal;
          line-height: 1.2;
        }
      }
    `}</style>
  </section>
  );
};

export default CategoryGrid;
