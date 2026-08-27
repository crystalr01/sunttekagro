import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, MapPin, Plus, Edit2, Trash2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const AccountAddressesPage = () => {
  const { showToast } = useToast();
  
  const [addresses, setAddresses] = useState([
    {
      id: 'addr_1',
      name: 'Admin User',
      type: 'Home',
      street: '123 Green Leaf Avenue, Sector 4',
      city: 'Pune',
      state: 'Maharashtra',
      zip: '411038',
      mobile: user?.phone || 'Not provided',
      isDefault: true
    },
    {
      id: 'addr_2',
      name: 'Office Reception',
      type: 'Work',
      street: 'Tech Park, Tower B, 5th Floor',
      city: 'Bangalore',
      state: 'Karnataka',
      zip: '560100',
      mobile: '+91 9123456789',
      isDefault: false
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);

  const handleDelete = (id) => {
    setAddresses(addresses.filter(a => a.id !== id));
    showToast('Address removed successfully', 'success');
  };

  const handleMakeDefault = (id) => {
    setAddresses(addresses.map(a => ({
      ...a,
      isDefault: a.id === id
    })));
    showToast('Default address updated', 'success');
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
          <div style={{ background: '#FFF', padding: 32, borderRadius: 16, border: '1px solid var(--border)', marginBottom: 32, boxShadow: '0 8px 24px rgba(0,0,0,0.04)' }}>
            <h3 style={{ margin: '0 0 24px 0', fontSize: '1.25rem' }}>Add a new address</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Full Name</label>
                <input type="text" className="form-control" placeholder="Enter full name" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Mobile Number</label>
                <input type="text" className="form-control" placeholder="10-digit mobile number" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Pincode</label>
                <input type="text" className="form-control" placeholder="6 digits [0-9] PIN code" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Flat, House no., Building, Company, Apartment</label>
                <input type="text" className="form-control" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Area, Street, Sector, Village</label>
                <input type="text" className="form-control" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Town/City</label>
                <input type="text" className="form-control" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>State</label>
                <select className="form-control">
                  <option>Maharashtra</option>
                  <option>Karnataka</option>
                  <option>Delhi</option>
                  <option>Tamil Nadu</option>
                </select>
              </div>
            </div>
            
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" onClick={() => {
                setShowAddForm(false);
                showToast('Address added successfully', 'success');
              }}>
                Save Address
              </button>
              <button className="btn btn-outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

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
                {address.street} <br/>
                {address.city}, {address.state} {address.zip} <br/>
                India <br/>
                Phone number: {address.mobile}
              </div>
              
              <div style={{ display: 'flex', gap: 16, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <button style={{ background: 'none', border: 'none', color: 'var(--green-primary)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Edit2 size={14} /> Edit
                </button>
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
        </div>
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
