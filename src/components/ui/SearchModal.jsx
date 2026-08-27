import { useState } from 'react';
import { X, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const suggestions = ['Peace Lily', 'Money Fertilizer', 'Snake Fertilizer', 'Aloe Vera', 'Monstera', 'ZZ Fertilizer', 'Areca Palm', 'Jade Fertilizer'];
const popular = ['Fertilizers', 'Ceramic Pots', 'Succulent Set', 'Flowering Fertilizers', 'Seeds Kit'];

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/collections/fertilizers?search=${encodeURIComponent(query)}`);
      onClose();
      setQuery('');
    }
  };

  const handleSuggestion = (term) => {
    navigate(`/collections/fertilizers?search=${encodeURIComponent(term)}`);
    onClose();
    setQuery('');
  };

  return (
    <>
      <div className={`search-modal${isOpen ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="search-box">
          <form onSubmit={handleSearch}>
            <div className="search-input-row">
              <Search size={20} color="var(--green-primary)" />
              <input
                className="search-input"
                type="search"
                placeholder="Search for fertilizers, seeds, pots..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                autoFocus={isOpen}
                id="search-input"
                aria-label="Search products"
              />
              <button type="button" onClick={onClose} style={{ color: 'var(--text-light)', display: 'flex' }} aria-label="Close search">
                <X size={18} />
              </button>
            </div>
          </form>

          <div className="search-suggestions">
            <p style={{ marginBottom: 8, fontWeight: 600, fontSize: '0.82rem' }}>Popular searches</p>
            <div>
              {popular.map(t => (
                <button key={t} className="search-tag" onClick={() => handleSuggestion(t)}>{t}</button>
              ))}
            </div>
            {query && (
              <div style={{ marginTop: 16 }}>
                <p style={{ marginBottom: 8, fontWeight: 600, fontSize: '0.82rem' }}>Suggestions</p>
                {suggestions.filter(s => s.toLowerCase().includes(query.toLowerCase())).map(s => (
                  <button key={s} className="search-tag" onClick={() => handleSuggestion(s)}>{s}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default SearchModal;
