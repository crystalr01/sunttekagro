import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowUpRight, Clock, Phone, Navigation } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';
import { apiFetch } from '../../api/axios';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const storeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [28, 46],
  iconAnchor: [14, 46],
  popupAnchor: [1, -38],
  shadowSize: [41, 41]
});

const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    const timeout = setTimeout(() => {
      map.invalidateSize();
    }, 250);
    if (center) {
      map.setView(center, 13, { animate: true });
    }
    return () => clearTimeout(timeout);
  }, [center, map]);
  return null;
};

const defaultStoreData = {
  id: 'store-1',
  name: 'Sunttekagro HQ & Flagship Store',
  city: 'Sangli',
  address: 'SUNTTEK AGRICULTURE PRODUCTS, Sankalp Enclave, Shop No-7, 100 footi Road, Visharambhag Sangli',
  mapsUrl: 'https://maps.google.com/?q=Sankalp+Enclave+Vishrambag+Sangli',
  phone: '+91 9372219396',
  hours: '10:00 AM - 9:00 PM',
  lat: 16.8524,
  lng: 74.5815,
  image: '/images/store_flagship.jpg?v=2'
};

const StoreLocator = () => {
  const { t } = useTranslation();
  const [store, setStore] = useState(defaultStoreData);

  useEffect(() => {
    apiFetch('/stores')
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const firstStore = data[0];
          setStore({
            ...defaultStoreData,
            ...firstStore,
            image: (firstStore.image && !firstStore.image.includes('photo-1416879595882')) ? firstStore.image : '/images/store_flagship.jpg?v=2',
            lat: firstStore.lat || 16.8524,
            lng: firstStore.lng || 74.5815,
            phone: firstStore.phone || '+91 9372219396',
            hours: firstStore.hours || '10:00 AM - 9:00 PM',
            mapsUrl: firstStore.mapsUrl || firstStore.mapUrl || defaultStoreData.mapsUrl
          });
        }
      })
      .catch(() => {
        // Fallback to local storage or defaults
        try {
          const stored = localStorage.getItem('Sunttekagro_admin_stores');
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setStore({
                ...defaultStoreData,
                ...parsed[0],
                image: (parsed[0].image && !parsed[0].image.includes('photo-1416879595882')) ? parsed[0].image : '/images/store_flagship.jpg?v=2'
              });
            }
          }
        } catch (e) {}
      });
  }, []);

  const storePosition = [store.lat || 16.8524, store.lng || 74.5815];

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
        padding: 'clamp(40px, 6vw, 64px) 0',
        overflow: 'hidden'
      }} 
      aria-label="Find a store"
    >
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 clamp(20px, 4vw, 48px)', boxSizing: 'border-box' }}>
        
        {/* Header Text Section */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '36px' }}>
          <span style={{ color: '#0B4736', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: '0.85rem', marginBottom: 8 }}>
            {t('storeLocator.badge', 'Our Physical Store')}
          </span>
          <h2 style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', 
            color: '#12241E', 
            margin: '0 0 12px 0', 
            lineHeight: 1.1,
            letterSpacing: '-0.02em'
          }}>
            {t('storeLocator.title', 'Visit Our Store')}
          </h2>
          <p style={{ fontSize: '1rem', color: '#4A5D54', margin: '0', lineHeight: 1.6, maxWidth: 620 }}>
            {t('storeLocator.desc', 'Visit our flagship fertilizer & agriculture store in Sangli for expert farming advice, genuine products, and specialized guidance.')}
          </p>
        </div>

        {/* 2-Column Split: Details Card (Left) + Interactive Map (Right) */}
        <div className="store-layout-grid">
          
          {/* Left Column: Store Details Card */}
          <div className="store-info-card">
            {/* Store Image */}
            <div className="store-img-container">
              <img 
                src={(store.image && !store.image.includes('photo-1416879595882')) ? store.image : '/images/store_flagship.jpg?v=2'} 
                alt={store.name} 
                className="store-card-image"
                loading="lazy"
              />
              <span className="store-badge">{t('nav.ourStores', 'Flagship Store')}</span>
            </div>

            <div style={{ padding: '28px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
              <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-display)', color: '#12241E', margin: '0 0 16px 0', fontWeight: 800 }}>
                {store.name}
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28 }}>
                <p style={{ fontSize: '0.95rem', color: '#4A5D54', margin: 0, display: 'flex', alignItems: 'flex-start', gap: 10, lineHeight: 1.6 }}>
                  <MapPin size={20} style={{ flexShrink: 0, marginTop: 2, color: '#FF6A00' }} /> 
                  <span>{store.address}</span>
                </p>

                <p style={{ fontSize: '0.92rem', color: '#12241E', margin: 0, display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600 }}>
                  <Phone size={18} style={{ flexShrink: 0, color: '#0B4736' }} />
                  <a href={`tel:${store.phone?.replace(/\s+/g, '')}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    {store.phone || '+91 9372219396'}
                  </a>
                </p>
                
                <p style={{ fontSize: '0.92rem', color: '#0B4736', margin: 0, display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700 }}>
                  <Clock size={18} style={{ flexShrink: 0, color: '#0B4736' }} /> 
                  <span>{store.hours || '10:00 AM — 9:00 PM'}</span>
                </p>
              </div>
              
              <div style={{ marginTop: 'auto', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a
                  href={store.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(store.name + ' ' + store.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="store-action-btn store-btn-primary"
                >
                  <Navigation size={17} /> {t('storeLocator.directions', 'Get Directions')} <ArrowUpRight size={16} />
                </a>

                <Link
                  to="/stores"
                  className="store-action-btn store-btn-secondary"
                >
                  {t('storeLocator.allStores', 'View All Stores')}
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Leaflet Map */}
          <div className="store-map-wrapper">
            <MapContainer
              center={storePosition}
              zoom={13}
              scrollWheelZoom={false}
              style={{ width: '100%', height: '100%', minHeight: '380px' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapUpdater center={storePosition} />
              <Marker position={storePosition} icon={storeIcon}>
                <Popup>
                  <div style={{ padding: '6px', maxWidth: 220 }}>
                    <h5 style={{ margin: '0 0 6px 0', fontSize: '0.95rem', color: '#12241E', fontWeight: 700 }}>{store.name}</h5>
                    <p style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: '#4A5D54', lineHeight: 1.4 }}>{store.address}</p>
                    <a
                      href={store.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(store.name + ' ' + store.address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#FF6A00', fontWeight: 700, fontSize: '0.8rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      Open Google Maps &rarr;
                    </a>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
            
            {/* Map Floating Indicator */}
            <div className="map-floating-pill">
              <span className="live-dot"></span> Sangli Flagship Store
            </div>
          </div>

        </div>

      </div>

      <style>{`
        .store-layout-grid {
          display: grid;
          grid-template-columns: 1fr 1.15fr;
          gap: 28px;
          align-items: stretch;
          width: 100%;
        }

        .store-info-card {
          background: #FFFFFF;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 16px 36px rgba(18, 36, 30, 0.06);
          border: 1px solid rgba(18, 36, 30, 0.06);
          display: flex;
          flex-direction: column;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .store-info-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 44px rgba(18, 36, 30, 0.1);
        }

        .store-img-container {
          width: 100%;
          height: 220px;
          position: relative;
          overflow: hidden;
        }

        .store-card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          transition: transform 0.5s ease;
        }

        .store-info-card:hover .store-card-image {
          transform: scale(1.05);
        }

        .store-badge {
          position: absolute;
          top: 14px;
          left: 14px;
          background: rgba(18, 36, 30, 0.85);
          backdrop-filter: blur(8px);
          color: #FFFFFF;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 6px 14px;
          border-radius: 100px;
        }

        .store-action-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 0.88rem;
          font-weight: 700;
          padding: 12px 22px;
          border-radius: 100px;
          text-decoration: none;
          letter-spacing: 0.03em;
          transition: all 0.25s ease;
        }

        .store-btn-primary {
          background: #FF6A00;
          color: #FFFFFF;
          box-shadow: 0 4px 14px rgba(255, 106, 0, 0.3);
        }

        .store-btn-primary:hover {
          background: #E85D00;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(255, 106, 0, 0.4);
        }

        .store-btn-secondary {
          background: transparent;
          color: #12241E;
          border: 1px solid rgba(18, 36, 30, 0.2);
        }

        .store-btn-secondary:hover {
          background: #12241E;
          color: #FFFFFF;
          border-color: #12241E;
          transform: translateY(-2px);
        }

        .store-map-wrapper {
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 16px 36px rgba(18, 36, 30, 0.06);
          border: 1px solid rgba(18, 36, 30, 0.06);
          min-height: 420px;
          position: relative;
        }

        .store-map-wrapper .leaflet-container {
          width: 100%;
          height: 100%;
          min-height: 420px;
          border-radius: 24px;
        }

        .map-floating-pill {
          position: absolute;
          bottom: 16px;
          left: 16px;
          z-index: 1000;
          background: rgba(18, 36, 30, 0.9);
          backdrop-filter: blur(8px);
          color: #FFFFFF;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 8px 16px;
          border-radius: 100px;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
          pointer-events: none;
        }

        .live-dot {
          width: 8px;
          height: 8px;
          background: #22C55E;
          border-radius: 50%;
          box-shadow: 0 0 8px #22C55E;
          animation: pulseDot 2s infinite;
        }

        @keyframes pulseDot {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.7; }
        }

        @media (max-width: 960px) {
          .store-layout-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .store-map-wrapper, .store-map-wrapper .leaflet-container {
            min-height: 320px;
          }
        }
      `}</style>
    </section>
  );
};

export default StoreLocator;
