import React, { useEffect, useState } from 'react';

const Preloader = () => {
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // Show splash screen with logo for exactly 1 second
    const timer1 = setTimeout(() => setFading(true), 1000);
    const timer2 = setTimeout(() => setHidden(true), 1400);
    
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
        transition: 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        opacity: fading ? 0 : 1,
        transform: fading ? 'scale(1.03)' : 'scale(1)',
        pointerEvents: fading ? 'none' : 'auto'
      }}
    >
      <div 
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}
      >
        <img
          src="/logo.png"
          alt="Sunttekagro Logo"
          style={{ 
            height: 'clamp(80px, 14vw, 130px)', 
            width: 'auto', 
            objectFit: 'contain',
            animation: 'splashLogoIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            filter: 'drop-shadow(0 8px 24px rgba(45, 90, 39, 0.08))'
          }}
        />
      </div>

      <style>{`
        @keyframes splashLogoIn {
          0% {
            opacity: 0;
            transform: scale(0.9) translateY(8px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Preloader;
