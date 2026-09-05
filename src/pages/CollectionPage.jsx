import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, Grid3X3, List, Check, X, Filter } from 'lucide-react';
import { apiFetch } from '../api/axios';
import ProductCard from '../components/ui/ProductCard';
import { plantSubcategories } from '../data/categories';

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Best Rating' },
  { value: 'newest', label: 'Newest First' },
];

const collectionTitles = {
  fertilizers: 'Fertilizers',
  seeds: 'All Seeds',
  'fertilizer-care': 'Fertilizer Care',
  'indoor-fertilizers': 'Fertilizers',
  'air-purifying-fertilizers': 'Air Purifying Fertilizers',
  'beginner-friendly-fertilizers': 'Beginner-Friendly Fertilizers',
  'flowering-fertilizers': 'Flowering Fertilizers',
  'cacti-succulents': 'Cacti & Succulents',
  'new-arrivals': 'New Arrivals',
  'most-loved': 'Most Loved',
  'xl-fertilizers': 'XL Fertilizers',
  'hanging-fertilizers': 'Hanging Fertilizers',
  'fruit-fertilizer': 'Fruit Fertilizers',
  'living-room': 'Living Room Fertilizers',
  bedroom: 'Bedroom Fertilizers',
  balcony: 'Balcony Fertilizers',
  workspace: 'Office & Workspace Fertilizers',
};

const CollectionPage = () => {
  const [products, setProducts] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    apiFetch('/products')
      .then(data => {
        if (Array.isArray(data)) setProducts(data);
        else setErrorMsg('Data is not an array: ' + JSON.stringify(data));
      })
      .catch(err => {
        console.error("Failed to load products:", err);
        setErrorMsg(err.message || 'Failed to fetch API');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const { slug } = useParams();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const searchQuery = queryParams.get('search');
  
  const title = searchQuery 
    ? `Search Results for "${searchQuery}"` 
    : (collectionTitles[slug] || slug?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Collection');

  const [sort, setSort] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedTags, setSelectedTags] = useState([]);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(48);

  const toggleTag = (tag) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const filtered = useMemo(() => {
    let list = [...products];
    let afterSearch = list.length;
    let afterCategory = list.length;
    let afterPrice = list.length;
    let afterTags = list.length;
    
    // filter by search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) ||
        (p.subtitle && p.subtitle.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.tags && p.tags.some(t => t.toLowerCase().includes(q)))
      );
    }
    afterSearch = list.length;

      // filter by slug category
      if (slug && slug !== 'fertilizers') {
        if (slug === 'most-loved') {
          list = list.filter(p => p.badge === 'Bestseller');
        } else if (slug === 'new-arrivals') {
          const newItems = list.filter(p => p.badge === 'New');
          list = newItems.length > 0 ? newItems : list;
        } else if (slug === 'beginner-friendly-fertilizers') {
          const beginner = list.filter(p => 
            p.category === 'beginner-friendly' || 
            p.category === 'beginner-friendly-fertilizers' ||
            (Array.isArray(p.tags) && p.tags.some(t => t && t.toLowerCase().includes('beginner')))
          );
          list = beginner.length > 0 ? beginner : list;
        } else {
          const normalizedSlug = slug.toLowerCase().trim().replace(/-/g, ' ');
          
          list = list.filter(p => {
            const cat = (p.category || '').toLowerCase().trim();
            const normCat = cat.replace(/-/g, ' ');
          
          if (cat === slug.toLowerCase().trim() || normCat === normalizedSlug) return true;
          if (cat.includes('fertilizer') && normalizedSlug.includes('fertilizer')) return true;
          if (cat.includes('soil') && normalizedSlug.includes('soil')) return true;
          
          // Strict category enforcement: If assigned to non-fertilizer categories, don't let loose tags show them in fertilizer collections
          if (['fertilizer-care', 'seeds'].includes(cat)) {
            return false;
          }
          
          if (Array.isArray(p.tags)) {
            return p.tags.some(t => {
              if (!t) return false;
              const normTag = t.toLowerCase().trim().replace(/-/g, ' ');
              if (t.toLowerCase().trim() === slug.toLowerCase().trim() || normTag === normalizedSlug) return true;
              if (normalizedSlug.includes(normTag)) return true;
              return false;
            });
          }
          return false;
        });
      }
      }
      afterCategory = list.length;

    // price filter
    list = list.filter(p => p.price <= maxPrice);
    afterPrice = list.length;

    // tag filters
    if (selectedTags.length > 0) {
      list = list.filter(p => selectedTags.every(t => p.tags.includes(t)));
    }
    afterTags = list.length;

    // sort
    switch (sort) {
      case 'price-asc': list = [...list].sort((a, b) => a.price - b.price); break;
      case 'price-desc': list = [...list].sort((a, b) => b.price - a.price); break;
      case 'rating': list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case 'newest': 
        list = [...list].sort((a, b) => String(b.id).localeCompare(String(a.id), undefined, { numeric: true })); 
        break;
      default: 
        // Default 'featured' sorting: respect priority rank (1 = 1st position, 2 = 2nd, etc.)
        list = [...list].sort((a, b) => {
          const prioA = (a.priority && a.priority > 0) ? a.priority : 999999;
          const prioB = (b.priority && b.priority > 0) ? b.priority : 999999;
          if (prioA !== prioB) return prioA - prioB;

          if (slug === 'most-loved') {
            return (b.reviews || 0) - (a.reviews || 0);
          } else if (slug === 'new-arrivals') {
            return String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
          }
          return 0;
        });
        break;
    }

    // Attach debug info to window for easy checking
    window.debugFilter = { afterSearch, afterCategory, afterPrice, afterTags, final: list.length, slug, maxPrice };

    return list;
  }, [products, slug, searchQuery, maxPrice, selectedTags, sort]);

  return (
    <div style={{ background: '#FAF9F6', minHeight: '80vh' }}>
      {/* Sleek Compact Header */}
      <div className="collection-page-header" style={{ background: '#FFFFFF', borderBottom: '1px solid #E8F0EC', padding: '14px 0' }}>
        <div className="container">
          {/* Single-line header: breadcrumb + title + badge + sort */}
          <div className="collection-title-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'nowrap', flexShrink: 0 }}>
              <nav className="breadcrumb collection-breadcrumb" aria-label="Breadcrumb" style={{ margin: 0, padding: 0, flexShrink: 0 }}>
                <div className="breadcrumb-item"><Link to="/">Home</Link> <span style={{ color: '#CBD5E0' }}>/</span></div>
              </nav>
              <h1 className="collection-page-title" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.2rem, 2.5vw, 1.8rem)', fontWeight: 800, color: '#1E1E1E', margin: 0, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                {title}
              </h1>
              <span className="collection-products-badge" style={{ color: '#FF6A00', fontSize: '0.82rem', fontWeight: 700, background: '#FFF2E6', padding: '4px 14px', borderRadius: 'var(--radius-full)', border: '1px solid #FFE4D6', flexShrink: 0, marginLeft: 8 }}>
                {filtered.length} products
              </span>
            </div>
            
            <div className="collection-controls-right" style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <label htmlFor="sort-select" className="visually-hidden">Sort by</label>
              {/* Custom Sort Dropdown */}
              <div style={{ position: 'relative' }}>
                <button
                  className="sort-select-btn"
                  onClick={() => setSortDropdownOpen(o => !o)}
                  aria-label="Sort options"
                >
                  {sortOptions.find(o => o.value === sort)?.label || 'Sort'}
                  <ChevronDown size={14} style={{ transition: 'transform 0.2s', transform: sortDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                </button>
                {sortDropdownOpen && (
                  <div className="sort-dropdown-panel">
                    {sortOptions.map(o => (
                      <button
                        key={o.value}
                        className={`sort-dropdown-item${sort === o.value ? ' active' : ''}`}
                        onClick={() => { setSort(o.value); setSortDropdownOpen(false); }}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                className="mobile-filter-btn"
                onClick={() => setFilterPanelOpen(true)}
                aria-label="Open filters"
              >
                <Filter size={14} />
                Filter
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '12px', paddingBottom: '40px' }}>

        {/* Full width Layout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%' }}>

          {/* Main Product Grid */}
          <div style={{ width: '100%' }}>

            {/* Active Tag Pills */}
            {selectedTags.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                {selectedTags.map(t => (
                  <span
                    key={t}
                    style={{ background: 'var(--green-pale)', color: 'var(--green-primary)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
                    onClick={() => toggleTag(t)}
                  >
                    {t} <X size={12} />
                  </span>
                ))}
              </div>
            )}

              {errorMsg && (
                <div style={{ background: '#ffebee', color: '#c62828', padding: 20, borderRadius: 12, marginBottom: 20 }}>
                  <h3 style={{ margin: '0 0 10px 0' }}>Error Loading Data</h3>
                  <p style={{ margin: 0 }}>{errorMsg}</p>
                </div>
              )}

              {/* Product Grid */}
            {isLoading ? (
              <div className="product-grid" style={{ gridTemplateColumns: viewMode === 'list' ? '1fr' : undefined }}>
                {Array.from({ length: Math.min(8, visibleCount) }).map((_, i) => (
                  <div key={i} className="skeleton-box" style={{ borderRadius: 16, height: 380, width: '100%' }} />
                ))}
                <style>{`
                  .skeleton-box {
                    background: linear-gradient(90deg, #E2E8F0 25%, #F8FAFC 50%, #E2E8F0 75%);
                    background-size: 200% 100%;
                    animation: shimmer 1.5s infinite linear;
                  }
                  @keyframes shimmer {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                  }
                `}</style>
              </div>
            ) : filtered.length > 0 ? (
              <>
                <div className="product-grid" style={{ gridTemplateColumns: viewMode === 'list' ? '1fr' : undefined }}>
                  {filtered.slice(0, visibleCount).map(p => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                {visibleCount < filtered.length && (
                  <div style={{ textAlign: 'center', marginTop: 48 }}>
                    <button 
                      className="btn btn-outline" 
                      onClick={() => setVisibleCount(prev => prev + 12)}
                      style={{ padding: '12px 32px', borderRadius: 100, fontWeight: 600, fontSize: '0.9rem' }}
                    >
                      Load More
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-light)' }}>
                <div style={{ fontSize: '4rem', marginBottom: 16 }}></div>
                <h2 style={{ marginBottom: 8, color: 'var(--text-dark)' }}>No products found</h2>
                <p>Try clearing your active filters</p>
                <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => { setSelectedTags([]); setMaxPrice(5000); }}>Clear Filters</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {filterPanelOpen && (
        <div className="filter-overlay" onClick={() => setFilterPanelOpen(false)}>
          <div className="filter-bottom-sheet" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#12241E' }}>Filter by Category</span>
              <button onClick={() => setFilterPanelOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666' }}>
                <X size={22} />
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link to="/collections/fertilizers" className={`pill${!slug || slug === 'fertilizers' ? ' active' : ''}`} onClick={() => setFilterPanelOpen(false)}>All</Link>
              {plantSubcategories.slice(0, 12).map(sub => (
                <Link key={sub.slug} to={`/collections/${sub.slug}`} className={`pill${slug === sub.slug ? ' active' : ''}`} onClick={() => setFilterPanelOpen(false)}>{sub.name}</Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .mobile-filter-btn { display: none; }
        .sort-select-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 7px 12px;
          border: 1.5px solid var(--border);
          border-radius: 100px;
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-medium);
          background: var(--white);
          cursor: pointer;
          white-space: nowrap;
        }
        .sort-dropdown-panel {
          position: absolute;
          top: calc(100% + 6px);
          right: 0;
          background: #FFF;
          border: 1px solid #E4EBE7;
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
          z-index: 100;
          min-width: 180px;
          overflow: hidden;
        }
        .sort-dropdown-item {
          display: block;
          width: 100%;
          text-align: left;
          padding: 12px 16px;
          border: none;
          background: none;
          font-size: 0.88rem;
          color: #4A4A4A;
          cursor: pointer;
          transition: background 0.15s;
        }
        .sort-dropdown-item:hover { background: #F4F9F6; color: #12241E; }
        .sort-dropdown-item.active { background: #F4F9F6; color: #0B4736; font-weight: 700; }
        @media (max-width: 768px) {
          .collection-page-header { padding: 8px 0 !important; }
          .collection-breadcrumb { display: none !important; }
          .collection-page-title { font-size: 1.25rem !important; white-space: nowrap; }
          .collection-title-row { margin-bottom: 0 !important; gap: 12px !important; flex-wrap: nowrap !important; align-items: center !important; justify-content: flex-start !important; overflow-x: auto; -webkit-overflow-scrolling: touch; padding-bottom: 4px; }
          .collection-title-row::-webkit-scrollbar { display: none; }
          .collection-products-badge { font-size: 0.75rem !important; padding: 3px 10px !important; white-space: nowrap; flex-shrink: 0; }
          .subcategory-pills-desktop { display: none !important; }
          .mobile-filter-btn {
            display: flex !important;
            align-items: center;
            gap: 6px;
            background: #12241E;
            color: #FFF;
            border: none;
            padding: 7px 14px;
            border-radius: 100px;
            font-size: 0.82rem;
            font-weight: 700;
            cursor: pointer;
          }
          .filter-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.5);
            z-index: 999;
            display: flex;
            align-items: flex-end;
          }
          .filter-bottom-sheet {
            background: #FFF;
            width: 100%;
            border-radius: 24px 24px 0 0;
            padding: 24px 20px 40px;
            animation: slideUp 0.3s ease;
          }
          @keyframes slideUp {
            from { transform: translateY(100%); }
            to { transform: translateY(0); }
          }
        }
      `}</style>
    </div>
  );
};

export default CollectionPage;
