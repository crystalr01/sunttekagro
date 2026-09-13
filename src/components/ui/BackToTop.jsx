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
      >
        <ArrowUp size={20} />
      </button>
      <style>{`
        .fab-back-to-top {
          position: fixed;
          bottom: 88px;
          right: 28px;
          z-index: 1090;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #FFFFFF;
          border: 1.5px solid #E2E8F0;
          color: #1E293B;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16);
          cursor: pointer;
          transition: all 0.25s ease;
        }
        body.sticky-bar-active .fab-back-to-top {
          bottom: 154px !important;
        }
        .fab-back-to-top:hover {
          background: #0B3C2D !important;
          color: #FFFFFF !important;
          border-color: #0B3C2D !important;
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(11, 60, 45, 0.3) !important;
        }
        @media (max-width: 640px) {
          .fab-back-to-top {
            bottom: 76px !important;
            right: 22px !important;
            width: 40px !important;
            height: 40px !important;
          }
          body.sticky-bar-active .fab-back-to-top {
            bottom: 146px !important;
          }
        }
      `}</style>
    </>
  );
};

export default BackToTop;
