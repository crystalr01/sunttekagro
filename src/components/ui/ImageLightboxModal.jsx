import { X } from 'lucide-react';

const ImageLightboxModal = ({ imgSrc, altText, isOpen, onClose }) => {
  if (!isOpen || !imgSrc) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1600,
        background: 'rgba(0,0,0,0.85)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        animation: 'fadeIn 0.25s ease forwards'
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 24,
          right: 24,
          background: 'rgba(255,255,255,0.2)',
          border: 'none',
          borderRadius: '50%',
          width: 44,
          height: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          cursor: 'pointer'
        }}
        aria-label="Close preview"
      >
        <X size={24} />
      </button>

      <img
        src={imgSrc}
        alt={altText}
        style={{
          maxWidth: '90vw',
          maxHeight: '85vh',
          borderRadius: 'var(--radius-lg)',
          objectFit: 'contain',
          boxShadow: 'var(--shadow-xl)'
        }}
      />
    </div>
  );
};

export default ImageLightboxModal;
