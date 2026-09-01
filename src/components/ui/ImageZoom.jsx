import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Loader2 } from 'lucide-react';

const ZOOM_FACTOR = 3;
const LENS_SIZE = 130;

const ImageZoom = ({ src, alt, onOpenLightbox }) => {
  const containerRef = useRef(null);
  const lensRef      = useRef(null);
  const hintRef      = useRef(null);
  const panelRef     = useRef(null);
  const srcRef       = useRef(src);
  const imgRef       = useRef(null);
  const isVideo      = src && (src.startsWith('data:video') || src.endsWith('.mp4') || src.endsWith('.webm'));

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => { 
    setIsLoaded(false);
    srcRef.current = src; 
    
    if (imgRef.current && imgRef.current.complete) {
      setIsLoaded(true);
    }
  }, [src]);

  useEffect(() => {
    const panel = document.createElement('div');
    Object.assign(panel.style, {
      display: 'none', position: 'fixed', borderRadius: '12px',
      overflow: 'hidden', border: '1px solid #ddd',
      backgroundColor: '#fff',
      boxShadow: '0 8px 40px rgba(0,0,0,0.2)',
      backgroundRepeat: 'no-repeat', zIndex: '99999', pointerEvents: 'none',
    });
    document.body.appendChild(panel);
    panelRef.current = panel;
    return () => { document.body.removeChild(panel); };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const lens = lensRef.current;
    const hint = hintRef.current;
    if (!container) return;

    let rafId = null;
    let isActive = false;
    let lastClientX = 0;
    let lastClientY = 0;

    const updateZoom = () => {
      if (!isActive) return;
      
      const panel = panelRef.current;
      const rect = container.getBoundingClientRect();
      
      // If image scrolled off screen entirely, you could hide it, but we'll let it be.
      const imgW = rect.width;
      const imgH = rect.height;
      let cursorX = lastClientX - rect.left;
      let cursorY = lastClientY - rect.top;
      
      let lensX = Math.max(0, Math.min(cursorX - LENS_SIZE / 2, imgW - LENS_SIZE));
      let lensY = Math.max(0, Math.min(cursorY - LENS_SIZE / 2, imgH - LENS_SIZE));
      
      const imgNode = container.querySelector('img');
      const actualSrc = imgNode ? imgNode.src : srcRef.current;
      
      if (lens) { lens.style.display = 'block'; lens.style.left = lensX + 'px'; lens.style.top = lensY + 'px'; }
      if (hint) hint.style.display = 'none';
      if (panel) {
        let zoomImg = panel.querySelector('img');
        if (!zoomImg) {
          zoomImg = document.createElement('img');
          zoomImg.style.position = 'absolute';
          zoomImg.style.maxWidth = 'none';
          zoomImg.style.pointerEvents = 'none';
          panel.appendChild(zoomImg);
        }
        zoomImg.src = actualSrc;
        
        const zoomedW = imgW * ZOOM_FACTOR;
        const zoomedH = imgH * ZOOM_FACTOR;
        const maxLensX = imgW - LENS_SIZE;
        const maxLensY = imgH - LENS_SIZE;
        const ratioX = maxLensX === 0 ? 0 : lensX / maxLensX;
        const ratioY = maxLensY === 0 ? 0 : lensY / maxLensY;
        const maxOffsetX = zoomedW - imgW;
        const maxOffsetY = zoomedH - imgH;
        const offsetX = -(ratioX * maxOffsetX);
        const offsetY = -(ratioY * maxOffsetY);

        zoomImg.style.width = zoomedW + 'px';
        zoomImg.style.height = zoomedH + 'px';
        zoomImg.style.left = offsetX + 'px';
        zoomImg.style.top = offsetY + 'px';

        Object.assign(panel.style, {
          display: 'block',
          top: rect.top + 'px',
          left: (rect.right + 12) + 'px',
          width: imgW + 'px',
          height: imgH + 'px',
          backgroundColor: '#fff',
          position: 'fixed'
        });
      }
      
      rafId = requestAnimationFrame(updateZoom);
    };

    const onMove = (e) => {
      if (isVideo) return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      if (!isActive) {
        isActive = true;
        container.style.cursor = 'crosshair';
        rafId = requestAnimationFrame(updateZoom);
      }
    };

    const onLeave = () => {
      if (isVideo) return;
      isActive = false;
      if (rafId) cancelAnimationFrame(rafId);
      const panel = panelRef.current;
      if (lens) lens.style.display = 'none';
      if (hint) hint.style.display = 'flex';
      if (panel) panel.style.display = 'none';
      container.style.cursor = 'default';
    };

    container.addEventListener('mousemove', onMove);
    container.addEventListener('mouseleave', onLeave);
    return () => {
      isActive = false;
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener('mousemove', onMove);
      container.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="product-main-img-container"
      style={{ position: 'relative', cursor: 'zoom-in', width: 'min(100%, 85vh)', aspectRatio: '1', background: 'var(--white)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', transform: 'translateZ(0)' }}
      onClick={() => onOpenLightbox?.()}
    >
      {!isLoaded && (
        <>
          <div style={{ position: 'absolute', inset: 0, zIndex: 1, borderRadius: 'inherit' }} className="skeleton-pulse" />
          <div style={{ position: 'absolute', inset: 0, zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <Loader2 size={32} className="spin" style={{ color: 'var(--orange-primary)' }} />
          </div>
        </>
      )}
      {isVideo ? (
        <video
          key={src}
          src={src}
          className="product-main-img"
          style={{ width: '100%', height: '100%', objectFit: 'contain', margin: 0, padding: 0, opacity: isLoaded ? 1 : 0, transition: 'opacity 0.4s ease' }}
          autoPlay
          muted
          loop
          playsInline
          onLoadedData={() => setIsLoaded(true)}
        />
      ) : (
        <img
          key={src}
          ref={imgRef}
          src={src}
          alt={alt}
          className="product-main-img"
          style={{ width: '100%', height: '100%', objectFit: 'contain', margin: 0, padding: 0, pointerEvents: 'none', userSelect: 'none', opacity: isLoaded ? 1 : 0, transition: 'opacity 0.4s ease' }}
          onLoad={() => setIsLoaded(true)}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&h=600&fit=crop'; setIsLoaded(true); }}
        />
      )}
      <div
        ref={lensRef}
        style={{ display: 'none', position: 'absolute', width: LENS_SIZE, height: LENS_SIZE, border: '2px solid rgba(200,160,40,0.85)', background: 'rgba(255,215,0,0.18)', boxShadow: '0 0 0 1px rgba(200,160,40,0.35)', pointerEvents: 'none', boxSizing: 'border-box', zIndex: 2 }}
      />
      <span
        ref={hintRef}
        style={{ position: 'absolute', bottom: 20, right: 12, background: 'rgba(255,255,255,0.85)', padding: '6px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, backdropFilter: 'blur(4px)', pointerEvents: 'none' }}
      >
        <Maximize2 size={12} /> {isVideo ? 'Video' : 'Click to Zoom'}
      </span>
    </div>
  );
};

export default ImageZoom;