import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { blogs } from '../../data/blogs';

const BlogSection = () => {
  const featured = blogs[0];
  const sideList = blogs.slice(1, 4);

  return (
    <section style={{
      width: '100vw',
      position: 'relative',
      left: '50%',
      right: '50%',
      marginLeft: '-50vw',
      marginRight: '-50vw',
      paddingTop: 'clamp(24px, 4vw, 48px)',
      paddingBottom: 'clamp(24px, 4vw, 48px)',
      background: '#FAFAFA'
    }} aria-label="Blog articles">
      <div style={{ width: '100%', padding: '0' }}>

        {/* Header */}
        <div className="blog-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'clamp(40px, 6vw, 60px)', borderBottom: '2px solid #1A1A1A', paddingBottom: 24, padding: '0 clamp(24px, 4vw, 64px)', boxSizing: 'border-box' }}>
          <div style={{ flex: 1 }}>
            <h2 className="blog-section-title" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', margin: '0 0 8px 0', color: '#1A1A1A', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              Fertilizer care, simplified.
            </h2>
          </div>
          <Link to="/pages/blogs" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1rem', fontWeight: 700, color: '#E8612C', textDecoration: 'none', transition: 'gap 0.2s' }} className="blog-view-all">
            View all articles <ArrowRight size={20} />
          </Link>
        </div>

        {/* Editorial Grid - Desktop */}
        <div className="editorial-grid desktop-blog-grid">

          {/* Featured Post (Left) */}
          <Link to={`/blogs/${featured.category}/${featured.slug}`} className="featured-post group">
            <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 24, aspectRatio: '16/10', marginBottom: 32 }}>
              <img
                src={featured.image}
                alt={featured.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)' }}
                className="featured-img"
                loading="lazy"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=600&h=400&fit=crop'; }}
              />
              <div style={{ position: 'absolute', top: 24, left: 24, background: '#FFF', padding: '6px 16px', borderRadius: 100, fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.1em', color: '#10523C', textTransform: 'uppercase' }}>
                Latest Guide
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 2.5vw, 2.5rem)', margin: '0 0 16px 0', color: '#1A1A1A', lineHeight: 1.2, letterSpacing: '-0.01em' }}>
                  {featured.title}
                </h3>
                <p style={{ fontSize: '1.1rem', color: '#666', lineHeight: 1.6, margin: '0 0 24px 0', maxWidth: 600 }}>
                  {featured.excerpt}
                </p>
                <div style={{ fontSize: '0.9rem', color: '#8A9E92', fontWeight: 600 }}>{featured.date} • 5 min read</div>
              </div>

              <div className="featured-arrow" style={{ width: 56, height: 56, borderRadius: '50%', border: '1px solid #E4EBE7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10523C', transition: 'all 0.3s ease', flexShrink: 0 }}>
                <ArrowUpRight size={24} />
              </div>
            </div>
          </Link>

          {/* Side List (Right) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            {sideList.map((blog) => (
              <Link
                key={blog.id}
                to={`/blogs/${blog.category}/${blog.slug}`}
                className="side-post group"
                style={{ display: 'flex', gap: 24, alignItems: 'center', paddingBottom: 32, borderBottom: '1px solid #E4EBE7' }}
              >
                <div style={{ width: 140, height: 140, borderRadius: 16, overflow: 'hidden', flexShrink: 0 }}>
                  <img
                    src={blog.image}
                    alt={blog.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                    className="side-img"
                    loading="lazy"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=600&h=400&fit=crop'; }}
                  />
                </div>

                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.1em', color: '#E8612C', textTransform: 'uppercase', marginBottom: 8, display: 'block' }}>
                    Fertilizer Care
                  </span>
                  <h3 style={{ fontSize: '1.25rem', margin: '0 0 12px 0', color: '#1A1A1A', lineHeight: 1.4, fontWeight: 700 }}>
                    {blog.title}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: '#8A9E92' }}>{blog.date}</div>
                </div>
              </Link>
            ))}
          </div>

        </div>

        {/* Editorial Slider - Mobile */}
        <div className="mobile-blog-slider">
          {blogs.slice(0, 4).map((blog) => (
            <Link
              key={blog.id}
              to={`/blogs/${blog.category}/${blog.slug}`}
              className="mobile-blog-card"
            >
              <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 16, aspectRatio: '16/10', marginBottom: 16 }}>
                <img
                  src={blog.image}
                  alt={blog.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  loading="lazy"
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=600&h=400&fit=crop'; }}
                />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', margin: '0 0 8px 0', color: '#1A1A1A', lineHeight: 1.2 }}>
                {blog.title}
              </h3>
              <div style={{ fontSize: '0.85rem', color: '#8A9E92', fontWeight: 600 }}>{blog.date} • 5 min read</div>
            </Link>
          ))}
        </div>

      </div>

      <style>{`
        .editorial-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr;
          gap: clamp(40px, 6vw, 80px);
          padding: 0 clamp(24px, 4vw, 64px);
          box-sizing: border-box;
        }
        .mobile-blog-slider {
          display: none;
        }
        .featured-post, .side-post {
          text-decoration: none;
          display: block;
        }
        .featured-post:hover .featured-img {
          transform: scale(1.05);
        }
        .featured-post:hover .featured-arrow {
          background: #E8612C;
          border-color: #E8612C;
          color: #FFF;
          transform: scale(1.1);
        }
        .side-post:hover .side-img {
          transform: scale(1.08);
        }
        .side-post:hover h3 {
          color: #E8612C;
        }
        .blog-view-all:hover {
          gap: 12px !important;
        }
        .side-post:last-child {
          border-bottom: none !important;
          padding-bottom: 0 !important;
        }
        
        @media (max-width: 992px) {
          .desktop-blog-grid {
            display: none !important;
          }
          .mobile-blog-slider {
            display: flex !important;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scroll-snap-type: x mandatory;
            padding: 0 var(--container-padding) !important;
            padding-bottom: 24px !important;
            gap: 16px !important;
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          .mobile-blog-slider::-webkit-scrollbar {
            display: none;
          }
          .mobile-blog-card {
            flex: 0 0 85%;
            scroll-snap-align: center;
            text-decoration: none;
          }
        }
        @media (max-width: 768px) {
          .blog-section-header {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 16px;
          }
          .blog-section-title {
            font-size: clamp(1.6rem, 6vw, 2.5rem) !important;
            white-space: nowrap;
          }
          .blog-section-desc {
            font-size: 0.95rem !important;
          }
        }
      `}</style>
    </section>
  );
};

export default BlogSection;
