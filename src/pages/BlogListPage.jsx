import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Calendar, User, Clock, ChevronRight } from 'lucide-react';
import { blogs as defaultBlogs } from '../data/blogs';

const BlogListPage = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [displayBlogs, setDisplayBlogs] = useState(defaultBlogs);

  // Load blogs from localStorage — refresh on admin save
  const loadBlogs = () => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_blogs');
      if (saved) setDisplayBlogs(JSON.parse(saved));
      else setDisplayBlogs(defaultBlogs);
    } catch { setDisplayBlogs(defaultBlogs); }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    loadBlogs();
    window.addEventListener('blogs_updated', loadBlogs);
    return () => window.removeEventListener('blogs_updated', loadBlogs);
  }, []);

  // Derive categories dynamically from actual blog data
  const categories = ['All', ...Array.from(new Set(displayBlogs.map(b => b.category).filter(Boolean)))];

  const filtered = displayBlogs.filter(b => {
    const matchesSearch = !searchQuery || b.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || b.category?.toLowerCase() === activeCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FAFAFA', overflowX: 'hidden' }}>

      {/* 1. Edge-to-Edge Hero Section */}
      <section style={{
        width: '100vw',
        minHeight: '400px',
        height: 'clamp(400px, 45vh, 550px)',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        background: '#0A1C12',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        overflow: 'hidden'
      }}>
        {/* Background Image */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'linear-gradient(90deg, rgba(8, 22, 15, 0.94) 0%, rgba(8, 22, 15, 0.78) 36%, rgba(8, 22, 15, 0.25) 55%, transparent 72%), url(/images/blog_hero_img.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'right center',
          zIndex: 1
        }} />

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'left', color: '#FFF', padding: '0 24px 0 clamp(24px, 8vw, 120px)', maxWidth: 800, width: '100%' }}>
          <span style={{ display: 'inline-block', padding: '6px 18px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', borderRadius: 100, fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 24, border: '1px solid rgba(255,255,255,0.2)' }}>
            Sunttek Agriculture products Journal
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem, 5vw, 4.2rem)', margin: '0 0 24px 0', lineHeight: 1.15, letterSpacing: '-0.02em', textShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
            Expert Fertilizers <br /><i style={{ color: '#E8612C', fontStyle: 'normal' }}>Tips & Advice.</i>
          </h1>
          <p style={{ fontSize: '1.1rem', lineHeight: 1.6, color: '#E2E8F0', textShadow: '0 2px 10px rgba(0,0,0,0.5)', maxWidth: 600, margin: '0 0 36px 0' }}>
            Grow greener, healthier plants with our complete range of organic fertilizers, micronutrients & root boosters, backed by scientific research and 15 years of agronomy experience.
          </p>

          {/* Search Bar */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(16px)', borderRadius: 100, border: '1px solid rgba(255,255,255,0.3)', overflow: 'hidden', maxWidth: 550, boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ flex: 1, border: 'none', outline: 'none', padding: '12px 20px', fontSize: '0.95rem', background: 'transparent', color: '#FFF', fontFamily: 'var(--font-primary)' }}
            />
            <button style={{ padding: '0 20px', background: '#E8612C', color: '#FFF', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }}>
              <Search size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Sticky Category Navigation */}
      <div style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #E2E8F0', padding: '16px 0' }}>
        <div style={{ width: '100%', padding: '0 clamp(24px, 4vw, 64px)', display: 'flex', gap: 12, overflowX: 'auto', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '10px 24px',
                borderRadius: 100,
                border: 'none',
                background: activeCategory === cat ? '#10523C' : 'transparent',
                color: activeCategory === cat ? '#FFF' : '#666',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                boxShadow: activeCategory === cat ? '0 4px 12px rgba(16, 82, 60, 0.2)' : 'none'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div style={{ width: '100%', padding: 'clamp(24px, 3vw, 40px) clamp(24px, 4vw, 64px)' }}>

        {/* 3. Featured Article (Full Width) */}
        {filtered.length > 0 && activeCategory === 'All' && !searchQuery && (
          <div style={{ marginBottom: 'clamp(32px, 4vw, 48px)' }}>
            <Link to={`/blogs/${filtered[0].category}/${filtered[0].slug}`} style={{ textDecoration: 'none' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 0, background: '#FFF', borderRadius: 32, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.04)', border: '1px solid #EEF2F0', transition: 'transform 0.4s, box-shadow 0.4s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.boxShadow = '0 30px 60px rgba(0,0,0,0.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.04)'; }}
              >
                <div style={{ position: 'relative', minHeight: 400 }}>
                  <img src={filtered[0].image} alt={filtered[0].title} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: 24, left: 24, background: '#E8612C', color: '#FFF', padding: '6px 16px', borderRadius: 100, fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    Featured
                  </div>
                </div>
                <div style={{ padding: 'clamp(32px, 5vw, 64px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, color: '#666', fontSize: '0.9rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={16} /> {filtered[0].date}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={16} /> {filtered[0].readTime}</span>
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 3.5vw, 3rem)', margin: '0 0 20px 0', color: '#1A1A1A', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                    {filtered[0].title}
                  </h2>
                  <p style={{ color: '#4A5568', fontSize: '1.15rem', lineHeight: 1.6, margin: '0 0 32px 0' }}>
                    {filtered[0].excerpt}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#10523C', fontWeight: 700, fontSize: '1.05rem' }}>
                    Read Full Article <ArrowRight size={20} />
                  </div>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* 4. Blog Grid */}
        <div>
          {(!searchQuery && activeCategory === 'All') && (
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: 32, color: '#1A1A1A', letterSpacing: '-0.02em' }}>Latest Articles</h3>
          )}

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#666' }}>
              <Search size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
              <h3 style={{ fontSize: '1.5rem', marginBottom: 8, color: '#1A1A1A' }}>No articles found</h3>
              <p>Try adjusting your search or selecting a different category.</p>
            </div>
          ) : (
            <div className="blog-list-grid" style={{ display: 'grid', gap: 'clamp(12px, 3vw, 40px)' }}>
              {/* Skip the first item if we are showing the featured block */}
              {filtered.slice(activeCategory === 'All' && !searchQuery ? 1 : 0).map(blog => (
                <Link key={blog.id} to={`/blogs/${blog.category}/${blog.slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', height: '100%', group: 'true' }}>
                    <div style={{ position: 'relative', aspectRatio: '4/3', borderRadius: 24, overflow: 'hidden', marginBottom: 24, background: '#F8F9FA' }}>
                      <img
                        src={blog.image}
                        alt={blog.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s ease' }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                        onError={e => { e.target.src = 'https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=600&h=400&fit=crop'; }}
                      />
                      <div style={{ position: 'absolute', top: 16, left: 16, background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)', color: '#1A1A1A', padding: '6px 12px', borderRadius: 100, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        {blog.category.replace('-', ' ')}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <div style={{ fontSize: 'clamp(0.7rem, 2vw, 0.85rem)', color: '#666', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 'clamp(4px, 2vw, 12px)', flexWrap: 'wrap' }}>
                        <span>{blog.date}</span>
                        <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#CBD5E1' }}></span>
                        <span>{blog.readTime}</span>
                      </div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.1rem, 3vw, 1.4rem)', color: '#1A1A1A', marginBottom: 12, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
                        {blog.title}
                      </h3>
                      <p style={{ color: '#666', fontSize: '1rem', lineHeight: 1.6, margin: '0 0 24px 0', flex: 1 }}>
                        {blog.excerpt.length > 120 ? blog.excerpt.substring(0, 120) + '...' : blog.excerpt}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#E8612C', fontWeight: 600, fontSize: '0.95rem', marginTop: 'auto' }}>
                        Read More <ArrowRight size={16} />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
      <style>{`
        .blog-list-grid {
          grid-template-columns: repeat(4, 1fr);
        }
        @media (max-width: 1024px) {
          .blog-list-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 768px) {
          .blog-list-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .blog-list-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default BlogListPage;
