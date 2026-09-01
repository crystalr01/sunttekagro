import React, { useEffect, useState } from 'react';

const Preloader = () => {
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // Start fading out after the full animation completes (around 2.2 seconds)
    const timer1 = setTimeout(() => setFading(true), 2200);
    // Unmount completely after fade out completes
    const timer2 = setTimeout(() => setHidden(true), 2800);
    
    return () => { 
      clearTimeout(timer1); 
      clearTimeout(timer2); 
    };
  }, []);

  if (hidden) return null;

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        background: '#FAF9F6', // Beautiful off-white matching the theme
        zIndex: 999999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
        opacity: fading ? 0 : 1,
        transform: fading ? 'scale(1.05)' : 'scale(1)',
        pointerEvents: fading ? 'none' : 'auto'
      }}
    >
      <div className="preloader-text" style={{ marginTop: 0 }}>
        <img
          src="/logo.png"
          alt="Sunttekagro Logo"
          style={{ height: 140, width: 'auto', objectFit: 'contain', opacity: 0, animation: 'fadeUpText 0.8s ease-out 0.2s forwards' }}
        />
      </div>

      <style>{`
        .tree-branch {
          stroke-dasharray: 200;
          stroke-dashoffset: 200;
        }
        
        .b-1 { animation: growBranch 0.6s ease-out forwards; }
        .b-2 { animation: growBranch 0.5s ease-out 0.3s forwards; }
        .b-3 { animation: growBranch 0.5s ease-out 0.5s forwards; }
        .b-4 { animation: growBranch 0.5s ease-out 0.7s forwards; }
        .b-5 { animation: growBranch 0.4s ease-out 0.6s forwards; }
        .b-6 { animation: growBranch 0.4s ease-out 0.8s forwards; }
        
        .tree-leaf {
          opacity: 0;
          transform-origin: center;
          transform: scale(0);
        }
        
        .l-1 { transform-origin: 40px 90px; animation: popLeaf 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.6s forwards; }
        .l-2 { transform-origin: 160px 60px; animation: popLeaf 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.8s forwards; }
        .l-3 { transform-origin: 100px 20px; animation: popLeaf 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 1.0s forwards; }
        .l-4 { transform-origin: 25px 60px; animation: popLeaf 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.85s forwards; }
        .l-5 { transform-origin: 180px 40px; animation: popLeaf 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 1.05s forwards; }
        
        .preloader-text {
          margin-top: 32px;
          font-family: var(--font-display, "Playfair Display", serif);
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          opacity: 0;
          transform: translateY(15px);
          animation: fadeUpText 0.8s ease-out 1.2s forwards;
        }
        
        @keyframes growBranch {
          to { stroke-dashoffset: 0; }
        }
        
        @keyframes popLeaf {
          to { opacity: 1; transform: scale(1); }
        }
        
        @keyframes fadeUpText {
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default Preloader;
