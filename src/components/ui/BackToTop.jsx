import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

const BackToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <button
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        className="fab-back-to-top"
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--green-primary)'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'var(--green-primary)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'var(--white)'; e.currentTarget.style.color = 'var(--text-medium)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
      >
        <ArrowUp size={18} />
      </button>
      <style>{`
        .fab-back-to-top {
          position: fixed;
          bottom: calc(var(--fab-bottom, 24px) + 64px);
          right: 24px;
          z-index: 1090;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: var(--white);
          border: 1.5px solid var(--border);
          color: var(--text-medium);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-md);
          cursor: pointer;
          transition: all 0.25s ease;
        }
        @media (max-width: 640px) {
          .fab-back-to-top {
            bottom: calc(var(--fab-bottom, 16px) + 56px) !important;
            right: 20px !important;
            width: 38px !important;
            height: 38px !important;
          }
        }
      `}</style>
    </>
  );
};

export default BackToTop;
