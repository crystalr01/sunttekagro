import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, MapPin, Plus, Edit2, Trash2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const AccountAddressesPage = () => {
  const { showToast } = useToast();
  const { user, token } = useAuth();
  
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '', mobile: '', zip: '', flatNo: '', street: '', city: '', state: 'Maharashtra', type: 'Home'
  });

  const fetchAddresses = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/addresses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setAddresses(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (token) fetchAddresses(); }, [token]);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/addresses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setAddresses(await res.json());
        setShowAddForm(false);
        showToast('Address added successfully', 'success');
        setFormData({ name: '', mobile: '', zip: '', flatNo: '', street: '', city: '', state: 'Maharashtra', type: 'Home' });
      }
    } catch (err) {
      showToast('An error occurred', 'error');
    } finally { setIsSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/addresses/${id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setAddresses(await res.json());
        showToast('Address removed successfully', 'success');
      }
    } catch (err) { showToast('Failed to delete', 'error'); }
  };

  const handleMakeDefault = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/addresses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isDefault: true })
      });
      if (res.ok) {
        setAddresses(await res.json());
        showToast('Default address updated', 'success');
      }
    } catch (err) { showToast('Failed to update', 'error'); }
  };

  return (
    <div style={{ background: '#FAF9F6', minHeight: '80vh', padding: '40px 0' }}>
      <div className="container" style={{ maxWidth: 900 }}>
        <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Link to="/profile" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-light)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', marginBottom: 16 }}>
              <ChevronLeft size={16} /> Back to Account
            </Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <MapPin size={32} color="var(--orange-primary)" />
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', margin: 0, color: 'var(--text-dark)' }}>
                Your Addresses
              </h1>
            </div>
          </div>
          
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddForm(!showAddForm)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px' }}
          >
            <Plus size={18} /> Add New Address
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddAddress} style={{ background: '#FFF', padding: 32, borderRadius: 16, border: '1px solid var(--border)', marginBottom: 32, boxShadow: '0 8px 24px rgba(0,0,0,0.04)' }}>
            <h3 style={{ margin: '0 0 24px 0', fontSize: '1.25rem' }}>Add a new address</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Full Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} required className="form-control" placeholder="Enter full name" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Mobile Number</label>
                <input type="text" name="mobile" value={formData.mobile} onChange={handleInputChange} required className="form-control" placeholder="10-digit mobile number" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Pincode</label>
                <input type="text" name="zip" value={formData.zip} onChange={handleInputChange} required className="form-control" placeholder="6 digits [0-9] PIN code" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Flat, House no., Building, Company, Apartment</label>
                <input type="text" name="flatNo" value={formData.flatNo} onChange={handleInputChange} required className="form-control" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Area, Street, Sector, Village</label>
                <input type="text" name="street" value={formData.street} onChange={handleInputChange} required className="form-control" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Town/City</label>
                <input type="text" name="city" value={formData.city} onChange={handleInputChange} required className="form-control" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>State</label>
                <select name="state" value={formData.state} onChange={handleInputChange} className="form-control">
                  <option>Maharashtra</option>
                  <option>Karnataka</option>
                  <option>Delhi</option>
                  <option>Tamil Nadu</option>
                </select>
              </div>
            </div>
            
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button type="submit" disabled={isSubmitting} className="btn btn-primary">
                {isSubmitting ? 'Saving...' : 'Save Address'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p>Loading addresses...</p>
        ) : (

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: 24 }}>
          {addresses.map((address) => (
            <div key={address.id} style={{ 
              background: '#FFF', 
              borderRadius: 12, 
              border: address.isDefault ? '2px solid var(--green-primary)' : '1px solid var(--border)',
              padding: 24,
              position: 'relative',
              boxShadow: address.isDefault ? '0 8px 24px rgba(11,71,54,0.08)' : 'none'
            }}>
              {address.isDefault && (
                <span style={{ 
                  position: 'absolute', 
                  top: 0, 
                  right: 0, 
                  background: 'var(--green-primary)', 
                  color: '#FFF', 
                  fontSize: '0.7rem', 
                  fontWeight: 700, 
                  padding: '4px 12px',
                  borderRadius: '0 12px 0 12px',
                  letterSpacing: '0.05em'
                }}>
                  DEFAULT
                </span>
              )}
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-dark)' }}>{address.name}</h3>
                <span style={{ fontSize: '0.75rem', background: 'var(--cream-light)', padding: '2px 8px', borderRadius: 100, fontWeight: 600 }}>
                  {address.type}
                </span>
              </div>
              
              <div style={{ color: 'var(--text-medium)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 20 }}>
                {address.flatNo && <>{address.flatNo}, </>}{address.street} <br/>
                {address.city}, {address.state} {address.zip} <br/>
                India <br/>
                Phone number: {address.mobile}
              </div>
              
              <div style={{ display: 'flex', gap: 16, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <button 
                  onClick={() => handleDelete(address.id)}
                  style={{ background: 'none', border: 'none', color: '#E53E3E', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                >
                  <Trash2 size={14} /> Remove
                </button>
                
                {!address.isDefault && (
                  <button 
                    onClick={() => handleMakeDefault(address.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-medium)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', marginLeft: 'auto' }}
                  >
                    Set as Default
                  </button>
                )}
              </div>
            </div>
          ))}
          {addresses.length === 0 && (
            <p style={{ gridColumn: '1 / -1', color: 'var(--text-medium)' }}>No saved addresses found. Add one above.</p>
          )}
        </div>
        )}
      </div>
      <style>{`
        .form-control {
          width: 100%;
          padding: 12px 16px;
          border-radius: 8px;
          border: 1px solid var(--border);
          outline: none;
          font-family: inherit;
          font-size: 0.95rem;
          transition: border-color 0.2s;
        }
        .form-control:focus {
          border-color: var(--green-primary);
        }
      `}</style>
    </div>
  );
};

export default AccountAddressesPage;
