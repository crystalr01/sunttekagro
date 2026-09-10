import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Shield, Edit2, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AccountSecurityPage = () => {
  const { user, token, updateProfile, deactivateAccount } = useAuth();
  const { showToast } = useToast();
  
  const [editingField, setEditingField] = useState(null);
  const [savingField, setSavingField] = useState(null);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    mobile: user?.phone || '',
    password: '••••••••'
  });

  // Sync with user context
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        mobile: user.phone || prev.mobile || ''
      }));
    }
  }, [user]);

  // Fetch full profile from backend on mount to ensure fresh mobile & details
  useEffect(() => {
    if (!token) return;
    const API_URL = import.meta.env.VITE_API_URL || '/api';
    fetch(`${API_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data) {
          setFormData(prev => ({
            ...prev,
            name: data.name || prev.name,
            email: data.email || prev.email,
            mobile: data.phone || ''
          }));
        }
      })
      .catch(() => {});
  }, [token]);

  const handleEdit = (field) => {
    setEditingField(field);
    if (field === 'password') {
      setFormData(prev => ({ ...prev, password: '' }));
    }
  };

  const handleSave = async (field) => {
    setSavingField(field);
    try {
      const payload = {};
      if (field === 'name') {
        if (!formData.name.trim()) {
          showToast('Name cannot be empty', 'error');
          setSavingField(null);
          return;
        }
        payload.name = formData.name.trim();
      } else if (field === 'mobile') {
        const cleanMobile = formData.mobile.replace(/\D/g, '').slice(-10);
        if (cleanMobile.length !== 10) {
          showToast('Please enter a valid 10-digit mobile number', 'error');
          setSavingField(null);
          return;
        }
        payload.phone = cleanMobile;
      } else if (field === 'password') {
        if (!formData.password || formData.password.length < 8) {
          showToast('Password must be at least 8 characters long', 'error');
          setSavingField(null);
          return;
        }
        payload.password = formData.password;
      }

      const result = await updateProfile(payload);
      if (result.success) {
        setEditingField(null);
        if (field === 'password') {
          setFormData(prev => ({ ...prev, password: '••••••••' }));
        }
        const fieldName = field === 'mobile' ? 'Mobile Number' : field.charAt(0).toUpperCase() + field.slice(1);
        showToast(`${fieldName} updated successfully!`, 'success');
      } else {
        showToast(result.error || 'Failed to update', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Error updating field', 'error');
    } finally {
      setSavingField(null);
    }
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
    { id: 'name', label: 'Name', type: 'text', editable: true },
    { id: 'email', label: 'Email', type: 'email', editable: false },
    { id: 'mobile', label: 'Mobile Number', type: 'tel', editable: true },
    { id: 'password', label: 'Password', type: 'password', editable: true }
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
                padding: '18px 20px', 
                borderBottom: index !== securityFields.length - 1 ? '1px solid var(--border)' : 'none',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                    {field.label}
                  </label>
                  {!field.editable && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', background: 'var(--cream-light)', padding: '2px 8px', borderRadius: 12 }}>
                      Primary Login
                    </span>
                  )}
                </div>
                
                {editingField === field.id ? (
                  <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                    {field.id === 'mobile' ? (
                      <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--green-primary)', borderRadius: 6, background: '#fff', overflow: 'hidden', flex: 1, minWidth: 220 }}>
                        <span style={{ padding: '8px 12px', background: '#F8FAF8', borderRight: '1px solid #E2E8F0', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-dark)' }}>
                          🇮🇳 +91
                        </span>
                        <input 
                          type="tel"
                          maxLength={10}
                          value={formData.mobile}
                          onChange={(e) => {
                            let val = e.target.value.replace(/\D/g, '');
                            if (val.startsWith('91') && val.length > 10) val = val.slice(2);
                            setFormData({ ...formData, mobile: val.slice(0, 10) });
                          }}
                          placeholder="98765 43210"
                          style={{ 
                            flex: 1, 
                            border: 'none', 
                            outline: 'none', 
                            padding: '8px 12px', 
                            fontSize: '0.95rem',
                            letterSpacing: '0.04em'
                          }}
                          autoFocus
                        />
                      </div>
                    ) : (
                      <input 
                        type={field.type}
                        value={formData[field.id]}
                        onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                        placeholder={field.id === 'password' ? 'Enter new password (min 8 chars)' : `Enter ${field.label.toLowerCase()}`}
                        style={{ 
                          flex: 1, 
                          minWidth: 220,
                          padding: '8px 12px', 
                          borderRadius: 6, 
                          border: '1.5px solid var(--green-primary)',
                          outline: 'none',
                          fontSize: '0.95rem'
                        }}
                        autoFocus
                      />
                    )}
                    <button 
                      onClick={() => handleSave(field.id)}
                      className="btn btn-primary"
                      disabled={savingField === field.id}
                      style={{ padding: '0 16px', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}
                    >
                      {savingField === field.id ? (
                        <Loader2 size={14} className="spin" />
                      ) : (
                        <CheckCircle2 size={14} />
                      )}
                      {savingField === field.id ? 'Saving...' : 'Save'}
                    </button>
                    <button 
                      onClick={() => {
                        setEditingField(null);
                        if (field === 'password') {
                          setFormData(prev => ({ ...prev, password: '••••••••' }));
                        }
                      }}
                      className="btn btn-outline"
                      disabled={savingField === field.id}
                      style={{ padding: '0 16px', fontSize: '0.85rem' }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.95rem', color: 'var(--text-medium)', marginTop: 2 }}>
                    {field.id === 'mobile' ? (
                      formData.mobile ? (
                        <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>
                          🇮🇳 {formData.mobile.startsWith('+91') ? formData.mobile : `+91 ${formData.mobile}`}
                        </span>
                      ) : (
                        <span style={{ color: '#9CA3AF', fontStyle: 'italic' }}>Not provided</span>
                      )
                    ) : (
                      formData[field.id] || <span style={{ color: '#9CA3AF', fontStyle: 'italic' }}>Not provided</span>
                    )}
                  </div>
                )}
              </div>
              
              {editingField !== field.id && field.editable && (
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
                  <Edit2 size={14} /> {field.id === 'mobile' && !formData.mobile ? 'Add' : 'Edit'}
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
