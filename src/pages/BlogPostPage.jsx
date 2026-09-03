import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Calendar } from 'lucide-react';
import { blogs as defaultBlogs } from '../data/blogs';

const BlogPostPage = () => {
  const { slug } = useParams();
  const [allBlogs, setAllBlogs] = useState(defaultBlogs);

  const loadBlogs = () => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_blogs');
      if (saved) setAllBlogs(JSON.parse(saved));
      else setAllBlogs(defaultBlogs);
    } catch { setAllBlogs(defaultBlogs); }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    loadBlogs();
    window.addEventListener('blogs_updated', loadBlogs);
    return () => window.removeEventListener('blogs_updated', loadBlogs);
  }, []);

  const article = allBlogs.find(b => b.slug === slug) || allBlogs[0];

  if (!article) return null;

  return (
    <div style={{ background: 'var(--white)', minHeight: '80vh', paddingBottom: '60px' }}>
      
      {/* Modern 2-Column Hero - Full Page Width */}
      <div style={{ 
        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
        gap: 0, 
        marginBottom: 'clamp(48px, 6vw, 64px)',
        background: 'var(--green-pale)',
      }}>
        
        {/* Left Side: Image */}
        <div style={{ position: 'relative', minHeight: 400 }}>
          <img
            src={article.image}
            alt={article.title}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=800&h=450&fit=crop'; }}
          />
        </div>

        {/* Right Side: Info */}
        <div style={{ padding: 'clamp(32px, 5vw, 56px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Link to="/pages/blogs" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--green-primary)', fontWeight: 700, fontSize: '0.9rem', marginBottom: 24, textDecoration: 'none' }} className="hover-opacity">
            <ArrowLeft size={16} /> Back to Blog
          </Link>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#FFF', color: '#10523C', padding: '4px 12px', borderRadius: 100, fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              🌿 {article.category || 'Fertilizer Care'}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#666', fontSize: '0.85rem', fontWeight: 600 }}>
              <Clock size={14} /> {article.readTime}
            </span>
          </div>

          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 700, color: '#1A1A1A', marginBottom: 20, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
            {article.title}
          </h1>
          
          <p style={{ fontSize: '1.05rem', color: '#4A5568', marginBottom: 32, lineHeight: 1.6, fontWeight: 400 }}>
            {article.excerpt}
          </p>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: 24 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#10523C', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}>
              GN
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#1A1A1A', fontSize: '0.95rem', marginBottom: 2 }}>Sunttek Agriculture products Team</div>
              <div style={{ color: '#666', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={14} /> {article.date}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '0 var(--container-padding)' }}>
        {/* Article Content */}
        <div style={{ maxWidth: '100%', margin: '0 auto' }}>
          <div style={{ fontSize: '1.1rem', color: '#1A1A1A', lineHeight: 1.8 }} className="article-body">

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '28px 0 14px' }}>1. Choose the Right Location and Light</h2>
          <p style={{ marginBottom: 20 }}>
            Fertilizers thrive when placed in conditions matching their natural habitat. Most fertilizers prefer bright indirect sunlight — a spot near an east-facing window or a few feet away from a sunny south-facing window is usually ideal.
          </p>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '28px 0 14px' }}>2. Master the Art of Watering</h2>
          <p style={{ marginBottom: 20 }}>
            Overwatering is the number one cause of houseplant mortality. Always test the top 1-2 inches of soil with your finger before watering. If it feels dry, water thoroughly until it drains out of the bottom holes.
          </p>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '28px 0 14px' }}>3. Feeding and Soil Care</h2>
          <p style={{ marginBottom: 20 }}>
            Feed your fertilizers with balanced organic liquid fertilizer every 2 to 4 weeks during spring and summer. During winter months when growth slows down, reduce feeding to avoid root burn.
          </p>
        </div>

        <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 28, marginTop: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/collections/fertilizers" className="btn btn-primary">
            Explore Fertilizers
          </Link>
          <Link to="/pages/blogs" className="btn btn-secondary">
            More Care Articles
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
};

export default BlogPostPage;
