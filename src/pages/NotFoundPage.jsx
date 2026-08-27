import { Link } from 'react-router-dom';
import { Home, Search, Sprout } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #F8FAF9 0%, #E8F0EC 100%)',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative background elements */}
      <div style={{ position: 'absolute', top: '-10%', left: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(37,211,102,0.08) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }} />
      <div style={{ position: 'absolute', bottom: '-15%', right: '-5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(255,106,0,0.06) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }} />
      
      <div style={{
        background: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(16px)',
        borderRadius: '24px',
        padding: '60px 40px',
        maxWidth: '560px',
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 20px 40px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,1)',
        border: '1px solid rgba(255,255,255,0.6)',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
          <div style={{ 
            background: 'var(--green-pale)', 
            width: '80px', height: '80px', 
            borderRadius: '50%', 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--green-primary)'
          }}>
            <Sprout size={40} />
          </div>
        </div>
        
        <h1 style={{ 
          fontSize: 'clamp(4rem, 8vw, 6rem)', 
          fontWeight: 900, 
          fontFamily: 'var(--font-display)',
          lineHeight: 1,
          margin: '0 0 16px 0',
          background: 'linear-gradient(90deg, var(--green-primary), #1A9260)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          404
        </h1>
        
        <h2 style={{ 
          fontSize: '1.75rem', 
          fontWeight: 700, 
          color: 'var(--text-dark)', 
          margin: '0 0 16px 0',
          fontFamily: 'var(--font-display)'
        }}>
          Oops! You've strayed off the garden path.
        </h2>
        
        <p style={{ 
          fontSize: '1.05rem', 
          color: 'var(--text-light)', 
          marginBottom: '32px',
          lineHeight: 1.6
        }}>
          The page you are looking for might have been moved, deleted, or perhaps it just hasn't sprouted yet.
        </p>
        
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'var(--green-primary)', color: '#fff',
            padding: '14px 28px', borderRadius: 'var(--radius-full)',
            fontWeight: 700, fontSize: '0.95rem',
            textDecoration: 'none',
            boxShadow: '0 8px 20px rgba(11, 71, 54, 0.2)',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }} onMouseEnter={e => {e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(11, 71, 54, 0.3)'}}
             onMouseLeave={e => {e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(11, 71, 54, 0.2)'}}
          >
            <Home size={18} />
            Back to Home
          </Link>
          
          <Link to="/collections/fertilizers" style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: '#FFFFFF', color: 'var(--text-dark)',
            border: '1.5px solid #E8F0EC',
            padding: '14px 28px', borderRadius: 'var(--radius-full)',
            fontWeight: 700, fontSize: '0.95rem',
            textDecoration: 'none',
            transition: 'border-color 0.2s, background 0.2s'
          }} onMouseEnter={e => {e.currentTarget.style.borderColor = 'var(--green-primary)'; e.currentTarget.style.color = 'var(--green-primary)'}}
             onMouseLeave={e => {e.currentTarget.style.borderColor = '#E8F0EC'; e.currentTarget.style.color = 'var(--text-dark)'}}
          >
            <Search size={18} />
            Browse Fertilizers
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
