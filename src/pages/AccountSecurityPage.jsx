import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Shield, Edit2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AccountSecurityPage = () => {
  const { user, deactivateAccount } = useAuth();
  const { showToast } = useToast();
  
  const [editingField, setEditingField] = useState(null);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || 'Admin User',
    email: user?.email || 'admin@sunttekagriculture.com',
    mobile: user?.phone || 'Not provided',
    password: '••••••••'
  });

  const handleEdit = (field) => {
    setEditingField(field);
  };

  const handleSave = (field) => {
    setEditingField(null);
    showToast(`${field.charAt(0).toUpperCase() + field.slice(1)} updated successfully!`, 'success');
  };

  const handleDeactivate = async () => {
    setIsDeactivating(true);
    const result = await deactivateAccount();
    if (result.success) {
      showToast('Account deactivated successfully.', 'success');
    } else {
      showToast(result.error || 'Failed to deactivate account', 'error');
      setIsDeactivating(false);
    }
  };

  const securityFields = [
    { id: 'name', label: 'Name', type: 'text' },
    { id: 'email', label: 'Email', type: 'email' },
    { id: 'mobile', label: 'Mobile Number', type: 'tel' },
    { id: 'password', label: 'Password', type: 'password' }
  ];

  return (
    <div style={{ background: '#FAF9F6', minHeight: '80vh', padding: '20px 0' }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <div style={{ marginBottom: 20 }}>
          <Link to="/profile" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-light)', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem', marginBottom: 12 }}>
            <ChevronLeft size={16} /> Back to Account
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={24} color="var(--green-primary)" />
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', margin: 0, color: 'var(--text-dark)' }}>
              Login & Security
            </h1>
          </div>
        </div>

        <div style={{ background: '#FFF', borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden' }}>
          {securityFields.map((field, index) => (
            <div 
              key={field.id} 
              style={{ 
                padding: '16px 20px', 
                borderBottom: index !== securityFields.length - 1 ? '1px solid var(--border)' : 'none',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16
              }}
            >
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 4 }}>
                  {field.label}
                </label>
                
                {editingField === field.id ? (
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <input 
                      type={field.id === 'password' && editingField === field.id ? 'text' : field.type}
                      value={formData[field.id]}
                      onChange={(e) => setFormData({...formData, [field.id]: e.target.value})}
                      style={{ 
                        flex: 1, 
                        padding: '8px 12px', 
                        borderRadius: 6, 
                        border: '1.5px solid var(--green-primary)',
                        outline: 'none',
                        fontSize: '0.95rem'
                      }}
                      autoFocus
                    />
                    <button 
                      onClick={() => handleSave(field.id)}
                      className="btn btn-primary"
                      style={{ padding: '0 16px', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.85rem' }}
                    >
                      <CheckCircle2 size={14} /> Save
                    </button>
                    <button 
                      onClick={() => setEditingField(null)}
                      className="btn btn-outline"
                      style={{ padding: '0 16px', fontSize: '0.85rem' }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.95rem', color: 'var(--text-medium)' }}>
                    {formData[field.id]}
                  </div>
                )}
              </div>
              
              {editingField !== field.id && (
                <button 
                  onClick={() => handleEdit(field.id)}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: 'var(--green-primary)', 
                    fontWeight: 600, 
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 12px',
                    borderRadius: 8,
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--cream-light)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                >
                  <Edit2 size={14} /> Edit
                </button>
              )}
            </div>
          ))}
        </div>
        
        <div style={{ marginTop: 20, padding: 16, border: '1px solid #FFE4D6', borderRadius: 12, background: '#FFFBF8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: '0 0 4px 0', color: 'var(--orange-primary)', fontSize: '1rem' }}>Account Deactivation</h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-medium)' }}>
              Temporarily disable your account and stop promotional emails.
            </p>
          </div>
          <button 
            onClick={() => setShowDeactivateConfirm(true)}
            style={{ 
              background: 'none', 
              border: '1px solid #E53E3E', 
              color: '#E53E3E', 
              padding: '8px 16px', 
              borderRadius: 6,
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            Deactivate Account
          </button>
        </div>

        {showDeactivateConfirm && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: '#FFF',
              padding: 24,
              borderRadius: 12,
              maxWidth: 400,
              width: '90%'
            }}>
              <h3 style={{ margin: '0 0 12px 0', color: 'var(--text-dark)' }}>Deactivate Account?</h3>
              <p style={{ margin: '0 0 20px 0', fontSize: '0.9rem', color: 'var(--text-medium)', lineHeight: 1.5 }}>
                Your account will be deactivated and you will stop receiving promotional emails. You can reactivate your account by logging in again within 30 days. After 30 days, your account and associated data may be permanently deleted.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button 
                  onClick={() => setShowDeactivateConfirm(false)}
                  className="btn btn-outline"
                  disabled={isDeactivating}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeactivate}
                  className="btn"
                  style={{ background: '#E53E3E', color: '#FFF', border: 'none' }}
                  disabled={isDeactivating}
                >
                  {isDeactivating ? 'Deactivating...' : 'Yes, Deactivate'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountSecurityPage;
