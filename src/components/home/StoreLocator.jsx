import { useState, useEffect } from 'react';
import { MapPin, ArrowUpRight, Clock } from 'lucide-react';
import { stores as initialStoresData } from '../../data/stores';
import { apiFetch } from '../../api/axios';

const storeImages = [
  "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1585320806297-9794b3e4ce85?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=600&auto=format&fit=crop"
];

const StoreLocator = () => {
  const [storesList, setStoresList] = useState([]);
  const [activeCity, setActiveCity] = useState('sangli');

  useEffect(() => {
    // Fetch dynamic stores from API / Database
    apiFetch('/stores')
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setStoresList(data);
          setActiveCity(data[0].city?.toLowerCase() || 'sangli');
        } else {
          fallbackLocalStores();
        }
      })
      .catch(() => {
        fallbackLocalStores();
      });
  }, []);

  const fallbackLocalStores = () => {
    try {
      const stored = localStorage.getItem('Sunttekagro_admin_stores');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setStoresList(parsed);
          setActiveCity(parsed[0].city?.toLowerCase() || 'sangli');
          return;
        }
      }
    } catch (e) {}

    // Fallback to default Sangli store
    const defaultStores = [
      {
        id: 'store-1',
        name: 'Sunttekagro HQ & Flagship Store',
        city: 'Sangli',
        address: 'SUNTTEK AGRICULTURE PRODUCTS, Sankalp Enclave, Shop No-7, 100 footi Road, Visharambhag Sangli',
        mapsUrl: 'https://maps.google.com/?q=Sankalp+Enclave+Vishrambag+Sangli',
        phone: '+91 9372219396',
        hours: '10:00 AM - 9:00 PM'
      }
    ];
    setStoresList(defaultStores);
    setActiveCity('sangli');
  };

  // Derive unique cities dynamically from existing stores
  const citiesMap = new Map();
  storesList.forEach(s => {
    if (s.city) {
      const key = s.city.toLowerCase().trim();
      if (!citiesMap.has(key)) {
        citiesMap.set(key, s.city);
      }
    }
  });

  const availableCities = Array.from(citiesMap.entries()).map(([id, label]) => ({ id, label }));

  const activeStores = storesList.filter(
    s => s.city && s.city.toLowerCase().trim() === activeCity.toLowerCase().trim()
  );

  const displayStores = activeStores.length > 0 ? activeStores : storesList;

  return (
    <section 
      style={{ 
        width: '100vw',
        position: 'relative',
        left: '50%',
        right: '50%',
        marginLeft: '-50vw',
        marginRight: '-50vw',
        background: '#FAF7F2',
        padding: 'clamp(32px, 5vw, 48px) 0',
        overflow: 'hidden'
      }} 
      aria-label="Find a store"
    >
      <div style={{ padding: '0' }}>
        
        {/* Header Text Section */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '24px', padding: '0 clamp(24px, 4vw, 64px)', boxSizing: 'border-box' }}>
          <span style={{ color: '#0B4736', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: '0.85rem', marginBottom: 12 }}>
            Our Physical Store
          </span>
          <h2 style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', 
            color: '#12241E', 
            margin: '0 0 16px 0', 
            lineHeight: 1.1,
            letterSpacing: '-0.02em'
          }}>
            Visit Our Store
          </h2>
          <p style={{ fontSize: '1.05rem', color: '#4A5D54', margin: '0 0 24px', lineHeight: 1.6, maxWidth: 600 }}>
            Visit our flagship fertilizer & agriculture store in Sangli for expert farming advice, genuine products, and specialized guidance.
          </p>
        </div>

        {/* Dynamic City Tabs - Only shown if there are multiple cities */}
        {availableCities.length > 1 && (
          <div className="store-tabs-container" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {availableCities.map((city) => (
              <button
                key={city.id}
                onClick={() => setActiveCity(city.id)}
                className="store-pill-btn"
                style={{
                  background: activeCity === city.id ? '#12241E' : 'transparent',
                  border: activeCity === city.id ? '1px solid #12241E' : '1px solid rgba(18, 36, 30, 0.2)',
                  color: activeCity === city.id ? '#FFFFFF' : '#12241E',
                  padding: '12px 28px',
                  borderRadius: '100px',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase'
                }}
              >
                {city.label}
              </button>
            ))}
          </div>
        )}

        {/* Stores Grid */}
        <div className="stores-grid-container" style={{ 
          display: 'flex', 
          justifyContent: 'center',
          gap: '20px',
          width: '100%',
          marginTop: 24,
          flexWrap: 'wrap'
        }}>
          {displayStores.map((store, i) => (
            <div key={store.id || i} className="store-card-light" style={{ 
              background: '#FFFFFF',
              borderRadius: '24px',
              overflow: 'hidden',
              boxShadow: '0 12px 32px rgba(0,0,0,0.04)',
              transition: 'all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)',
              animation: 'slideUp 0.5s ease forwards',
              opacity: 0,
              animationDelay: `${i * 0.1}s`,
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              maxWidth: '480px'
            }}>
              {/* Store Image */}
              <div style={{ width: '100%', height: '180px', overflow: 'hidden' }}>
                <img 
                  src={store.image || storeImages[i % storeImages.length]} 
                  alt={store.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                  className="store-card-img"
                  loading="lazy"
                />
              </div>

              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h4 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-display)', color: '#12241E', margin: '0 0 10px 0', fontWeight: 800 }}>
                  {store.name}
                </h4>
                
                <p style={{ fontSize: '0.95rem', color: '#4A5D54', margin: '0 0 16px 0', display: 'flex', alignItems: 'flex-start', gap: 8, lineHeight: 1.6 }}>
                  <MapPin size={18} style={{ flexShrink: 0, marginTop: 3, color: '#FF6A00' }} /> 
                  {store.address}
                </p>
                
                <p style={{ fontSize: '0.9rem', color: '#0B4736', margin: '0 0 24px 0', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                  <Clock size={16} /> {store.hours || '10:00 AM — 9:00 PM'}
                </p>
                
                <div style={{ marginTop: 'auto' }}>
                  <a
                    href={store.mapsUrl || store.mapUrl || `https://maps.google.com/?q=${encodeURIComponent(store.name + ' ' + store.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="store-link-light"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: '0.9rem',
                      fontWeight: 800,
                      color: '#FFFFFF',
                      background: '#FF6A00',
                      padding: '10px 24px',
                      borderRadius: '50px',
                      textDecoration: 'none',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 12px rgba(255,106,0,0.25)'
                    }}
                  >
                    Get Directions <ArrowUpRight size={18} strokeWidth={2.5} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      <style>{`
        .store-tabs-container {
          padding: 0 clamp(24px, 4vw, 64px);
        }
        .stores-grid-container {
          padding: 0 clamp(24px, 4vw, 64px);
          box-sizing: border-box;
        }
        .store-pill-btn:hover {
          background: #12241E !important;
          color: #FFFFFF !important;
        }
        .store-card-light:hover {
          transform: translateY(-6px);
          box-shadow: 0 24px 48px rgba(0,0,0,0.08) !important;
        }
        .store-card-light:hover .store-card-img {
          transform: scale(1.05);
        }
        .store-link-light:hover {
          background: #E85D00 !important;
          transform: translateY(-2px);
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
};

export default StoreLocator;
