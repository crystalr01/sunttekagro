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
      <div style={{ position: 'relative', width: 160, height: 160, display: 'flex', justifyContent: 'center' }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%" style={{ overflow: 'visible' }}>
          
          {/* Trunk */}
          <path className="tree-branch b-1" d="M100,190 Q100,140 100,90" fill="none" stroke="#12241E" strokeWidth="8" strokeLinecap="round" />
          
          {/* Left Branch 1 */}
          <path className="tree-branch b-2" d="M100,150 Q65,125 40,90" fill="none" stroke="#12241E" strokeWidth="6" strokeLinecap="round" />
          
          {/* Right Branch 1 */}
          <path className="tree-branch b-3" d="M100,130 Q140,100 160,60" fill="none" stroke="#12241E" strokeWidth="6" strokeLinecap="round" />
          
          {/* Top Branch */}
          <path className="tree-branch b-4" d="M100,90 Q100,50 100,20" fill="none" stroke="#12241E" strokeWidth="5" strokeLinecap="round" />

          {/* Left Sub-branch */}
          <path className="tree-branch b-5" d="M70,113 Q45,90 25,60" fill="none" stroke="#12241E" strokeWidth="4" strokeLinecap="round" />
          
          {/* Right Sub-branch */}
          <path className="tree-branch b-6" d="M138,87 Q165,65 180,40" fill="none" stroke="#12241E" strokeWidth="4" strokeLinecap="round" />

          {/* Leaves */}
          {/* Left branch leaf */}
          <path className="tree-leaf l-1" d="M40,90 C15,80 15,55 40,55 C40,70 50,85 40,90" fill="#E8612C" />
          
          {/* Right branch leaf */}
          <path className="tree-leaf l-2" d="M160,60 C185,50 185,25 160,25 C160,40 150,55 160,60" fill="#E8612C" />
          
          {/* Top leaf */}
          <path className="tree-leaf l-3" d="M100,20 C80,5 80,-15 100,-15 C120,-15 120,5 100,20" fill="#E8612C" />
          
          {/* Left sub-leaf */}
          <path className="tree-leaf l-4" d="M25,60 C5,50 5,25 25,25 C25,40 35,55 25,60" fill="#E8612C" />
          
          {/* Right sub-leaf */}
          <path className="tree-leaf l-5" d="M180,40 C205,30 205,5 180,5 C180,20 170,35 180,40" fill="#E8612C" />

        </svg>
      </div>
      
      <div className="preloader-text">
        <img
          src="/sunttek_logo.png"
          alt="Sunttekagro Logo"
          style={{ height: 56, width: 'auto', objectFit: 'contain', opacity: 0, animation: 'fadeUpText 0.8s ease-out 1.2s forwards' }}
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
