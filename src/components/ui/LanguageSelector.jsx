import { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const LanguageSelector = ({ variant = 'header', style = {} }) => {
  const { language, changeLanguage, languages, currentLanguageMeta } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (code) => {
    changeLanguage(code);
    setIsOpen(false);
  };

  if (variant === 'mobile') {
    return (
      <div style={{ padding: '12px 16px', background: '#F8FAF8', borderRadius: 12, margin: '8px 0', ...style }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '0.8rem', fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          <Globe size={15} color="#059669" />
          <span>Select Language / भाषा निवडा</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {languages.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelect(lang.code)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: isSelected ? '1.5px solid #059669' : '1px solid #E5E7EB',
                  background: isSelected ? '#ECFDF5' : '#FFFFFF',
                  color: isSelected ? '#065F46' : '#1F2937',
                  fontSize: '0.85rem',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'left'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{lang.nativeName}</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.65 }}>{lang.name}</div>
                </div>
                {isSelected && <Check size={16} color="#059669" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div ref={dropdownRef} style={{ position: 'relative', display: 'inline-block', ...style }}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 14px',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 8,
            color: '#FFFFFF',
            fontSize: '0.82rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
          aria-label="Select Language"
        >
          <Globe size={15} />
          <span>{currentLanguageMeta.nativeName} ({currentLanguageMeta.name})</span>
          <ChevronDown size={14} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
        </button>

        {isOpen && (
          <div
            style={{
              position: 'absolute',
              bottom: '100%',
              left: 0,
              marginBottom: 8,
              background: '#FFFFFF',
              borderRadius: 10,
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
              border: '1px solid #E5E7EB',
              minWidth: 170,
              zIndex: 1200,
              overflow: 'hidden',
              padding: 4
            }}
          >
            {languages.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 6,
                    border: 'none',
                    background: isSelected ? '#ECFDF5' : 'transparent',
                    color: isSelected ? '#065F46' : '#1F2937',
                    fontSize: '0.84rem',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = '#F3F4F6'; }}
                  onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                >
                  <div>
                    <span style={{ fontWeight: 700 }}>{lang.nativeName}</span>
                    <span style={{ fontSize: '0.74rem', marginLeft: 6, color: '#6B7280' }}>({lang.name})</span>
                  </div>
                  {isSelected && <Check size={14} color="#059669" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Default: Header Pill
  return (
    <div ref={dropdownRef} className="header-language-selector" style={{ position: 'relative', display: 'inline-block', ...style }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 12px',
          background: '#F4F7F5',
          border: '1px solid #E1E8E3',
          borderRadius: 20,
          color: '#1F2937',
          fontSize: '0.82rem',
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          outline: 'none',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#EBF2EE';
          e.currentTarget.style.borderColor = '#059669';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#F4F7F5';
          e.currentTarget.style.borderColor = '#E1E8E3';
        }}
        aria-label="Change Language"
        title="Change Language / भाषा बदला"
      >
        <Globe size={15} color="#059669" />
        <span style={{ fontWeight: 700, color: '#065F46' }}>{currentLanguageMeta.nativeName}</span>
        <ChevronDown size={13} style={{ opacity: 0.6, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            background: '#FFFFFF',
            borderRadius: 12,
            boxShadow: '0 12px 28px rgba(0,0,0,0.12)',
            border: '1px solid #E5E7EB',
            minWidth: 175,
            zIndex: 1200,
            overflow: 'hidden',
            padding: 4,
            animation: 'fadeIn 0.15s ease'
          }}
        >
          <div style={{ padding: '6px 10px 4px', fontSize: '0.7rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Language / भाषा
          </div>
          {languages.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelect(lang.code)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: 'none',
                  background: isSelected ? '#ECFDF5' : 'transparent',
                  color: isSelected ? '#065F46' : '#1F2937',
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.15s'
                }}
                onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = '#F9FAFB'; }}
                onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
              >
                <div>
                  <div style={{ fontWeight: isSelected ? 700 : 600 }}>{lang.nativeName}</div>
                  <div style={{ fontSize: '0.72rem', color: '#6B7280' }}>{lang.name}</div>
                </div>
                {isSelected && <Check size={16} color="#059669" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
