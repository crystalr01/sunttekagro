import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Navigation, CheckCircle2, Search, Crosshair, Map as MapIcon, ChevronDown, Loader2 } from 'lucide-react';
import { stores as defaultStores } from '../data/stores';
import { getHaversineDistance, geocodeAddress } from '../utils/geoUtils';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const storeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    // Force a resize calculation to fix gray tile rendering issues in CSS grids
    const timeout = setTimeout(() => {
      map.invalidateSize();
    }, 250);

    if (center) {
      map.setView(center, 12, { animate: true });
    }
    
    return () => clearTimeout(timeout);
  }, [center, map]);
  return null;
};

// Flatten all stores across all cities
const getAllStores = (storesData) => {
  const all = [];
  Object.keys(storesData).forEach(city => {
    storesData[city].forEach(store => {
      all.push({ ...store, city });
    });
  });
  return all;
};

const StorePage = () => {
  const [displayStores, setDisplayStores] = useState(defaultStores);
  const [flatStores, setFlatStores] = useState([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  
  const [userLocation, setUserLocation] = useState(null); // { lat, lng, address }
  const [radius, setRadius] = useState(50); // in km
  
  const [nearbyStores, setNearbyStores] = useState([]); // [{ store, distance }]
  const [nearestOutofRadius, setNearestOutofRadius] = useState(null);
  
  const [mapCenter, setMapCenter] = useState([16.8524, 74.5815]); // Default Sangli coordinates
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    fetch('/api/stores')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const list = data.map(s => ({
            name: s.name,
            address: s.address,
            city: s.city,
            mapUrl: s.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(s.name + ' ' + s.address)}`,
            lat: 16.8524,
            lng: 74.5815,
            phone: s.phone || '+91 9372219396',
            hours: s.hours || '10:00 AM - 9:00 PM'
          }));
          setDisplayStores(list);
          setFlatStores(list);
        } else {
          setFlatStores(getAllStores(defaultStores));
        }
      })
      .catch(() => {
        setFlatStores(getAllStores(defaultStores));
      });
  }, []);

  const handleCalculateDistances = useCallback((locationLat, locationLng, selectedRadius = radius) => {
    const distances = flatStores.map(store => {
      const distance = getHaversineDistance(locationLat, locationLng, store.lat, store.lng);
      return { store, distance };
    });
    
    distances.sort((a, b) => a.distance - b.distance);
    
    if (selectedRadius === 'all') {
      setNearbyStores(distances);
      setNearestOutofRadius(null);
    } else {
      const withinRadius = distances.filter(d => d.distance <= parseInt(selectedRadius));
      setNearbyStores(withinRadius);
      if (withinRadius.length === 0 && distances.length > 0) {
        setNearestOutofRadius(distances[0]);
      } else {
        setNearestOutofRadius(null);
      }
    }
    
    setMapCenter([locationLat, locationLng]);
  }, [flatStores, radius]);

  // Handle Autocomplete
  useEffect(() => {
    if (searchQuery.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=in&limit=5`);
        const data = await response.json();
        setSuggestions(data);
        setShowSuggestions(true);
      } catch (err) {
        console.error("Autocomplete failed:", err);
      }
    }, 500);
    
    return () => clearTimeout(searchTimeoutRef.current);
  }, [searchQuery]);

  const handleSelectSuggestion = (suggestion) => {
    const lat = parseFloat(suggestion.lat);
    const lng = parseFloat(suggestion.lon);
    setSearchQuery(suggestion.display_name.split(',')[0]);
    setShowSuggestions(false);
    setUserLocation({ lat, lng, address: suggestion.display_name });
    handleCalculateDistances(lat, lng);
  };

  const handleSearchSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery) {
      alert("Please enter an address or use your current location.");
      return;
    }
    setIsSearching(true);
    setShowSuggestions(false);
    
    const result = await geocodeAddress(searchQuery);
    if (result) {
      setUserLocation(result);
      handleCalculateDistances(result.lat, result.lng);
    } else {
      alert("Unable to find location. Please try another address.");
    }
    setIsSearching(false);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setIsSearching(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserLocation({ lat, lng, address: 'Your Current Location' });
        setSearchQuery('Current Location');
        handleCalculateDistances(lat, lng);
        setIsSearching(false);
      },
      () => {
        alert("Unable to retrieve your location. Please check your permissions.");
        setIsSearching(false);
      }
    );
  };

  const handleRadiusChange = (e) => {
    const newRad = e.target.value;
    setRadius(newRad);
    if (userLocation) {
      handleCalculateDistances(userLocation.lat, userLocation.lng, newRad);
    }
  };

  const checkIsOpen = (hoursStr) => {
    // Basic mock check, assumes "10:00 AM - 9:00 PM"
    const currentHour = new Date().getHours();
    return currentHour >= 10 && currentHour < 21;
  };

  const renderStoreCard = ({ store, distance }, isNearest = false) => {
    const isOpen = checkIsOpen(store.hours);
    
    return (
      <div key={store.name} className={`store-premium-card ${isNearest ? 'nearest-card' : ''}`}>
        <div className="store-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="store-status-badge" style={{ background: isOpen ? '#ECFDF5' : '#FEF2F2', color: isOpen ? '#059669' : '#DC2626' }}>
              {isOpen && <span className="pulse-dot"></span>} {isOpen ? 'Open Now' : 'Closed'}
            </div>
            {distance !== undefined && (
              <div className="distance-badge">
                📍 {distance.toFixed(1)} km away
              </div>
            )}
          </div>
          <div className="store-icon-wrap" style={{ background: isNearest ? '#FF6A00' : '#FFF3EB', color: isNearest ? '#FFF' : '#FF6A00' }}>
            <MapPin size={20} />
          </div>
        </div>
        
        <h3 className="store-card-title">{`Sunttek Agriculture products — ${store.name}`}</h3>
        <p className="store-card-address">{store.address}</p>
        
        <div className="store-card-meta">
          <div className="meta-item">
            <Clock size={14} color="#64748B" /> 
            <span>{store.hours} {isOpen && <span style={{ color: '#059669', fontSize: '0.75rem', marginLeft: 4 }}>• Closes at 9 PM</span>}</span>
          </div>
          <div className="meta-item">
            <Phone size={14} color="#64748B" /> 
            <span>{store.phone}</span>
          </div>
        </div>
        
        <div className="store-card-footer" style={{ display: 'flex', gap: 10 }}>
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`} target="_blank" rel="noopener noreferrer" className="btn-get-directions" style={{ flex: 1 }}>
            <Navigation size={16} /> Get Directions
          </a>
          <a href={`tel:${store.phone.replace(/[^0-9+]/g, '')}`} className="btn-get-directions" style={{ width: 44, padding: 0, background: '#F8FAFC', borderColor: '#E2E8F0', color: '#0F172A' }}>
            <Phone size={16} />
          </a>
        </div>
      </div>
    );
  };

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingBottom: 64 }}>
      
      {/* ─── Search Hero Section ─── */}
      <section style={{ 
        width: '100%',
        minHeight: 'clamp(400px, 50vh, 600px)',
        padding: '40px 0',
        position: 'relative',
        background: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        overflow: 'hidden'
      }}>
        {/* Background Image */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'url(/images/stores.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0,
          zIndex: 1,
          animation: 'revealFromBottom 1s cubic-bezier(0.25, 1, 0.5, 1) forwards'
        }} />

        {/* Dark Overlay for Text Readability */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10, 28, 18, 0.5)',
          zIndex: 1,
          opacity: 0,
          animation: 'revealOverlay 1s cubic-bezier(0.25, 1, 0.5, 1) forwards'
        }} />

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'left', color: '#FFF', padding: '0 24px 0 clamp(24px, 8vw, 120px)', maxWidth: 800, opacity: 0, animation: 'revealText 1s cubic-bezier(0.25, 1, 0.5, 1) 0.2s forwards' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', padding: '6px 14px', borderRadius: 999, color: '#FFF', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 24, border: '1px solid rgba(255,255,255,0.2)' }}>
              <MapPin size={16} /> Store Locator
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 800, color: '#FFF', lineHeight: 1.1, marginBottom: 24, letterSpacing: '-0.02em', textShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
              Find Your Nearest <span style={{ color: '#FF6A00' }}>Sunttek Agriculture products</span>
            </h1>
            
            <div className="store-search-box">
              <form onSubmit={handleSearchSubmit} className="search-input-wrapper">
                <Search size={20} color="#94A3B8" className="search-icon" />
                <input 
                  type="text"
                  placeholder="Enter your address, area, city, or PIN code"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="store-search-input"
                />
                
                {showSuggestions && suggestions.length > 0 && (
                  <div className="suggestions-dropdown">
                    {suggestions.map((sug, i) => (
                      <div key={i} className="suggestion-item" onClick={() => handleSelectSuggestion(sug)}>
                        <MapPin size={16} color="#64748B" />
                        <span>{sug.display_name}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                <button type="button" onClick={handleUseMyLocation} className="btn-use-location" title="Use My Location">
                  <Crosshair size={18} />
                  <span className="hide-mobile">Use My Location</span>
                </button>
                <button type="submit" className="btn-search-submit" disabled={isSearching}>
                  {isSearching ? <Loader2 size={18} className="spin" /> : 'Search'}
                </button>
              </form>
              
              <div className="search-filters">
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569' }}>Search Radius:</label>
                <select value={radius} onChange={handleRadiusChange} className="radius-select">
                  <option value="5">Within 5 km</option>
                  <option value="10">Within 10 km</option>
                  <option value="20">Within 20 km</option>
                  <option value="50">Within 50 km</option>
                  <option value="all">All Stores</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="hero-gradient-mesh"></div>
      </section>

      {/* ─── Map & Results Section ─── */}
      <section className="container" style={{ marginTop: 40 }}>
        <div className="store-split-layout">
          
          {/* Left Column: Results */}
          <div className="store-list-column">
            {isSearching ? (
              <div style={{ padding: 60, textAlign: 'center', background: '#FFF', borderRadius: 24, border: '1px solid #E2E8F0' }}>
                <Loader2 size={40} color="#10B981" className="spin" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ fontSize: '1.2rem', color: '#0F172A', marginBottom: 8 }}>Finding stores near you...</h3>
                <p style={{ color: '#64748B' }}>Searching locations and calculating distances.</p>
              </div>
            ) : userLocation ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Search Results</h2>
                  <span style={{ fontSize: '0.9rem', color: '#64748B' }}>{nearbyStores.length} stores found</span>
                </div>
                
                {nearbyStores.length > 0 ? (
                  <>
                    <h3 className="section-subtitle" style={{ color: '#10B981' }}>★ Nearest Store</h3>
                    {renderStoreCard(nearbyStores[0], true)}
                    
                    {nearbyStores.length > 1 && (
                      <>
                        <h3 className="section-subtitle" style={{ marginTop: 32 }}>Other Nearby Stores</h3>
                        <div className="other-stores-grid">
                          {nearbyStores.slice(1).map(item => renderStoreCard(item))}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <div className="no-stores-message">
                    <div style={{ fontSize: '3rem', marginBottom: 16 }}>🥺</div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', marginBottom: 8 }}>Sorry!</h2>
                    <p style={{ color: '#475569', marginBottom: 24 }}>We currently don't have a store within {radius}km of your location.</p>
                    <div style={{ background: '#F1F5F9', padding: 16, borderRadius: 12, display: 'inline-block', marginBottom: 24 }}>
                      <span style={{ fontSize: '0.85rem', color: '#64748B', display: 'block', marginBottom: 4 }}>Your searched location:</span>
                      <strong style={{ color: '#0F172A' }}>{userLocation.address}</strong>
                    </div>
                    
                    {nearestOutofRadius && (
                      <div style={{ textAlign: 'left', width: '100%' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>The closest store to you is:</h3>
                        {renderStoreCard(nearestOutofRadius)}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              // Default view when no search has occurred
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 20 }}>Popular Locations</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {flatStores.slice(0, 4).map(store => renderStoreCard({ store }))}
                </div>
              </div>
            )}
          </div>
          
          {/* Right Column: Interactive Map */}
          <div className="store-map-column">
            <div className="interactive-map-container">
              <MapContainer center={mapCenter} zoom={11} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapUpdater center={mapCenter} />
                
                {/* User Location Marker */}
                {userLocation && (
                  <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
                    <Popup>
                      <strong>Your Location</strong><br/>
                      {userLocation.address}
                    </Popup>
                  </Marker>
                )}
                
                {/* Store Markers (either nearby stores or all stores if no search) */}
                {(userLocation ? nearbyStores.map(n => n.store) : flatStores).map((store, i) => (
                  <Marker key={i} position={[store.lat, store.lng]} icon={storeIcon}>
                    <Popup>
                      <strong style={{ fontSize: '1.1rem', color: '#0F172A' }}>Sunttek Agriculture products {store.name}</strong><br/>
                      <span style={{ color: '#64748B', fontSize: '0.85rem' }}>{store.address}</span><br/><br/>
                      <a href={`https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', background: '#10B981', color: '#fff', padding: '4px 12px', borderRadius: 4, textDecoration: 'none', fontWeight: 600, fontSize: '0.8rem' }}>
                        Get Directions
                      </a>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>
          
        </div>
      </section>

      <style>{`
        @keyframes revealFromBottom {
          0% { opacity: 0; transform: translateY(50px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes revealOverlay {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes revealText {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }

        /* Hero Styles */
        .store-hero-premium {
          position: relative;
          padding: 80px 20px;
          overflow: hidden;
          background: #FFF;
          border-bottom: 1px solid #E2E8F0;
        }
        .hero-gradient-mesh {
          position: absolute;
          inset: 0;
          background: 
            radial-gradient(circle at 20% -20%, rgba(16, 185, 129, 0.1) 0%, transparent 40%),
            radial-gradient(circle at 80% 120%, rgba(255, 106, 0, 0.05) 0%, transparent 40%);
          z-index: 1;
          pointer-events: none;
        }
        
        /* Search Box */
        .store-search-box {
          background: #FFF;
          border-radius: 24px;
          padding: 24px;
          box-shadow: 0 20px 40px -10px rgba(0,0,0,0.1);
          border: 1px solid #E2E8F0;
          margin-top: 32px;
          position: relative;
        }
        .search-input-wrapper {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #F8FAFC;
          border: 1.5px solid #E2E8F0;
          border-radius: 16px;
          padding: 8px 12px;
          position: relative;
          transition: all 0.2s;
        }
        .search-input-wrapper:focus-within {
          border-color: #10B981;
          box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1);
        }
        .search-icon {
          margin-left: 8px;
        }
        .store-search-input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          font-size: 1rem;
          color: #0F172A;
          padding: 12px 0;
        }
        .store-search-input:focus,
        .store-search-input:focus-visible {
          outline: none !important;
          box-shadow: none !important;
        }
        .store-search-input::placeholder {
          color: #94A3B8;
        }
        .btn-use-location {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #FFF;
          border: 1px solid #CBD5E1;
          color: #475569;
          padding: 10px 16px;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-use-location:hover {
          background: #F1F5F9;
          color: #0F172A;
        }
        .btn-search-submit {
          background: #10B981;
          color: #FFF;
          border: none;
          padding: 12px 24px;
          border-radius: 12px;
          font-weight: 700;
          font-size: 0.95rem;
          cursor: pointer;
          transition: background 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 100px;
        }
        .btn-search-submit:hover {
          background: #059669;
        }
        .btn-search-submit:disabled {
          background: #94A3B8;
          cursor: not-allowed;
        }
        
        .suggestions-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          left: 0; right: 0;
          background: #FFF;
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          border: 1px solid #E2E8F0;
          z-index: 1000;
          overflow: hidden;
        }
        .suggestion-item {
          padding: 14px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          transition: background 0.2s;
          border-bottom: 1px solid #F1F5F9;
          font-size: 0.9rem;
          color: #334155;
          text-align: left;
        }
        .suggestion-item:last-child { border-bottom: none; }
        .suggestion-item:hover { background: #F8FAFC; color: #10B981; }

        .search-filters {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 12px;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #F1F5F9;
        }
        .radius-select {
          appearance: none;
          background: #F8FAFC url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/200.svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center;
          border: 1px solid #E2E8F0;
          padding: 8px 36px 8px 16px;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 600;
          color: #0F172A;
          cursor: pointer;
          outline: none;
        }
        .radius-select:focus { border-color: #10B981; }

        /* Directory Layout */
        .store-split-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          align-items: flex-start;
        }
        .store-list-column {
          order: 2;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .store-map-column {
          order: 1;
        }
        
        /* Store Card */
        .store-premium-card {
          background: #FFF;
          border-radius: 20px;
          padding: 24px;
          border: 1px solid #E2E8F0;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .store-premium-card.nearest-card {
          border: 2px solid #10B981;
          box-shadow: 0 12px 30px -8px rgba(16, 185, 129, 0.15);
        }
        .store-premium-card:not(.nearest-card):hover {
          border-color: #FF6A00;
          box-shadow: 0 12px 30px -8px rgba(255, 106, 0, 0.15);
          transform: translateY(-4px);
        }
        
        .store-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
        }
        .store-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        .distance-badge {
          font-size: 0.75rem;
          font-weight: 700;
          color: #0F172A;
          background: #F1F5F9;
          padding: 4px 10px;
          border-radius: 999px;
        }
        .pulse-dot {
          width: 6px; height: 6px;
          background: currentColor;
          border-radius: 50%;
          animation: pulseGreen 2s infinite;
        }
        @keyframes pulseGreen {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
        
        .store-icon-wrap {
          width: 40px; height: 40px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .store-card-title {
          font-size: 1.25rem;
          fontWeight: 800;
          color: #0F172A;
          margin-bottom: 6px;
          line-height: 1.3;
        }
        .store-card-address {
          color: #64748B;
          font-size: 0.9rem;
          line-height: 1.5;
          margin-bottom: 20px;
        }
        .store-card-meta {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 24px;
        }
        .meta-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.85rem;
          color: #475569;
          font-weight: 500;
        }
        
        .btn-get-directions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px;
          background: #FFF;
          border: 1.5px solid #FF6A00;
          color: #FF6A00;
          border-radius: 12px;
          font-weight: 700;
          font-size: 0.9rem;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .btn-get-directions:hover {
          background: #FF6A00;
          color: #FFF;
        }

        .section-subtitle {
          font-family: var(--font-display);
          font-size: 1.2rem;
          font-weight: 800;
          margin-bottom: 16px;
          color: #0F172A;
        }
        
        .no-stores-message {
          padding: 48px 32px;
          text-align: center;
          background: #FFF;
          border-radius: 24px;
          border: 1px dashed #CBD5E1;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        
        /* Map Column */
        .interactive-map-container {
          position: sticky;
          top: calc(var(--header-height, 70px) + 20px);
          height: 400px;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 12px 36px rgba(0,0,0,0.06);
          border: 4px solid #FFF;
          background: #E2E8F0;
        }

        /* Leaflet Overrides */
        .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        }
        
        @media (max-width: 991px) {
          .store-split-layout {
            grid-template-columns: 1fr;
          }
          .store-list-column {
            order: 2;
          }
          .store-map-column {
            order: 1;
          }
          .interactive-map-container {
            position: relative;
            top: 0;
            height: 400px;
            margin-bottom: 40px;
          }
          .search-input-wrapper {
            flex-direction: column;
            background: transparent;
            border: none;
            padding: 0;
          }
          .store-search-input {
            width: 100%;
            background: #FFF;
            border: 1.5px solid #E2E8F0;
            border-radius: 12px;
            padding: 14px 16px;
          }
          .search-icon { display: none; }
          .btn-use-location { width: 100%; justify-content: center; }
          .btn-search-submit { width: 100%; }
          .hide-mobile { display: inline; }
        }
      `}</style>
    </div>
  );
};

export default StorePage;
