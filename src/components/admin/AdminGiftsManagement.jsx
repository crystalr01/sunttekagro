import React, { useState, useEffect } from 'react';
import {
  Gift, Plus, Search, Edit2, Trash2, CheckCircle2, AlertCircle,
  X, Calendar, ArrowRight, ToggleLeft, ToggleRight, Sparkles, Filter
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const AdminGiftsManagement = ({ productsList = [] }) => {
  const { showToast } = useToast();

  const [giftsList, setGiftsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGift, setEditingGift] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const initialFormState = {
    name: '',
    giftProductId: '',
    giftProductName: '',
    giftProductImage: '',
    giftProductPrice: 0,
    giftType: 'MIN_AMOUNT_BASED', // 'PRODUCT_BASED' or 'MIN_AMOUNT_BASED'
    triggerProductId: '',
    triggerProductName: '',
    triggerProductMinQty: 1,
    minAmount: 1999,
    quantity: 1,
    startDate: '',
    endDate: '',
    isActive: true
  };

  const [formData, setFormData] = useState(initialFormState);

  // Fetch gifts from API
  const fetchGifts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/gifts`);
      if (res.ok) {
        const data = await res.json();
        setGiftsList(data.gifts || []);
      }
    } catch (err) {
      console.error('Failed to fetch gifts:', err);
      showToast('Could not load gifts from server', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGifts();
  }, []);

  // When gift product is selected in form, auto-fill its name, image, and original price
  const handleGiftProductSelect = (productId) => {
    const selected = productsList.find(p => String(p.id) === String(productId));
    if (selected) {
      setFormData(prev => ({
        ...prev,
        giftProductId: productId,
        giftProductName: selected.name,
        giftProductImage: selected.image || '',
        giftProductPrice: Number(selected.price || 0)
      }));
    } else {
      setFormData(prev => ({ ...prev, giftProductId: productId }));
    }
  };

  // When trigger product is selected in form
  const handleTriggerProductSelect = (productId) => {
    const selected = productsList.find(p => String(p.id) === String(productId));
    setFormData(prev => ({
      ...prev,
      triggerProductId: productId,
      triggerProductName: selected ? selected.name : ''
    }));
  };

  const handleOpenCreateModal = () => {
    setEditingGift(null);
    const defaultGiftProduct = productsList.length > 0 ? productsList[0] : null;
    setFormData({
      ...initialFormState,
      giftProductId: defaultGiftProduct ? defaultGiftProduct.id : '',
      giftProductName: defaultGiftProduct ? defaultGiftProduct.name : '',
      giftProductImage: defaultGiftProduct ? defaultGiftProduct.image : '',
      giftProductPrice: defaultGiftProduct ? Number(defaultGiftProduct.price || 0) : 0,
      triggerProductId: productsList.length > 1 ? productsList[1].id : (defaultGiftProduct ? defaultGiftProduct.id : ''),
      triggerProductName: productsList.length > 1 ? productsList[1].name : (defaultGiftProduct ? defaultGiftProduct.name : ''),
      triggerProductMinQty: 1
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (gift) => {
    setEditingGift(gift);
    setFormData({
      name: gift.name || '',
      giftProductId: gift.giftProductId || '',
      giftProductName: gift.giftProductName || '',
      giftProductImage: gift.giftProductImage || '',
      giftProductPrice: gift.giftProductPrice || 0,
      giftType: gift.giftType || 'MIN_AMOUNT_BASED',
      triggerProductId: gift.triggerProductId || '',
      triggerProductName: gift.triggerProductName || '',
      triggerProductMinQty: gift.triggerProductMinQty || 1,
      minAmount: gift.minAmount !== undefined ? gift.minAmount : 1999,
      quantity: gift.quantity || 1,
      startDate: gift.startDate ? gift.startDate.split('T')[0] : '',
      endDate: gift.endDate ? gift.endDate.split('T')[0] : '',
      isActive: gift.isActive !== false
    });
    setIsModalOpen(true);
  };

  const handleSaveGift = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Please enter a gift rule name', 'error');
      return;
    }
    if (!formData.giftProductId) {
      showToast('Please select a gift product', 'error');
      return;
    }
    if (formData.giftType === 'PRODUCT_BASED' && !formData.triggerProductId) {
      showToast('Please select a trigger product', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const url = editingGift
        ? `${import.meta.env.VITE_API_URL || '/api'}/gifts/${editingGift.id}`
        : `${import.meta.env.VITE_API_URL || '/api'}/gifts`;
      const method = editingGift ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save gift');
      }

      showToast(`🎁 Gift rule "${formData.name}" ${editingGift ? 'updated' : 'created'} successfully!`, 'success');
      setIsModalOpen(false);
      window.dispatchEvent(new Event('gifts_updated'));
      await fetchGifts();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (gift) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/gifts/${gift.id}/toggle`, {
        method: 'PATCH'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setGiftsList(prev => prev.map(g => g.id === gift.id ? { ...g, isActive: data.isActive } : g));
        showToast(`Gift is now ${data.isActive ? 'Active' : 'Inactive'}`, 'success');
        window.dispatchEvent(new Event('gifts_updated'));
      }
    } catch (err) {
      showToast('Could not update status', 'error');
    }
  };

  const handleDeleteGift = async (gift) => {
    if (!window.confirm(`Are you sure you want to delete the gift rule "${gift.name}"?`)) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/gifts/${gift.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setGiftsList(prev => prev.filter(g => g.id !== gift.id));
        showToast('Gift rule deleted successfully', 'cart');
        window.dispatchEvent(new Event('gifts_updated'));
      }
    } catch (err) {
      showToast('Could not delete gift rule', 'error');
    }
  };

  // Filtered gifts
  const filteredGifts = giftsList.filter(g => {
    const matchesSearch = (g.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (g.giftProductName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (g.triggerProductName || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'ALL' || g.giftType === typeFilter;
    const matchesStatus = statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? g.isActive : !g.isActive);
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div style={{ background: '#FFFFFF', padding: 24, borderRadius: 16, border: '1px solid var(--border-light)', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
      
      {/* Top Header & Metrics */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-dark)', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Gift size={22} color="#15803D" /> Free Gifts Management
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', margin: '4px 0 0 0' }}>
            Set automatic free product gifts based on qualifying products or cart minimum amounts.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="btn btn-primary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 16px',
            fontSize: '0.84rem',
            fontWeight: 700,
            borderRadius: 8,
            boxShadow: '0 2px 8px rgba(16, 82, 60, 0.2)'
          }}
        >
          <Plus size={16} /> Create New Gift Rule
        </button>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 20 }}>
        <div style={{ background: '#F8FAFC', padding: '12px 16px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>Total Gift Rules</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0F172A' }}>{giftsList.length}</div>
        </div>
        <div style={{ background: '#F0FDF4', padding: '12px 16px', borderRadius: 10, border: '1px solid #DCFCE7' }}>
          <div style={{ fontSize: '0.74rem', color: '#166534', fontWeight: 600 }}>Active Rules</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#15803D' }}>{giftsList.filter(g => g.isActive).length}</div>
        </div>
        <div style={{ background: '#EFF6FF', padding: '12px 16px', borderRadius: 10, border: '1px solid #DBEAFE' }}>
          <div style={{ fontSize: '0.74rem', color: '#1E40AF', fontWeight: 600 }}>Product-Based Rules</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2563EB' }}>{giftsList.filter(g => g.giftType === 'PRODUCT_BASED').length}</div>
        </div>
        <div style={{ background: '#FAF5FF', padding: '12px 16px', borderRadius: 10, border: '1px solid #F3E8FF' }}>
          <div style={{ fontSize: '0.74rem', color: '#7E22CE', fontWeight: 600 }}>Min Spend Rules</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#9333EA' }}>{giftsList.filter(g => g.giftType === 'MIN_AMOUNT_BASED').length}</div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <input
            type="text"
            placeholder="Search gifts by name or product..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ width: '100%', height: 36, paddingLeft: 32, paddingRight: 10, fontSize: '0.8rem', borderRadius: 8, border: '1px solid #CBD5E1' }}
          />
          <Search size={15} style={{ position: 'absolute', left: 10, top: 10, color: '#94A3B8' }} />
        </div>

        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          style={{ height: 36, padding: '0 10px', fontSize: '0.8rem', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFFFFF' }}
        >
          <option value="ALL">All Rule Types</option>
          <option value="PRODUCT_BASED">Product-Based</option>
          <option value="MIN_AMOUNT_BASED">Min Amount Based</option>
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{ height: 36, padding: '0 10px', fontSize: '0.8rem', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFFFFF' }}
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active Only</option>
          <option value="INACTIVE">Inactive Only</option>
        </select>
      </div>

      {/* Gifts Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
          <thead>
            <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#475569', borderBottom: '2px solid #E2E8F0' }}>
              <th style={{ padding: '10px 12px' }}>Gift Rule Name</th>
              <th style={{ padding: '10px 12px' }}>Free Gift Product</th>
              <th style={{ padding: '10px 12px' }}>Eligibility Condition</th>
              <th style={{ padding: '10px 12px', textAlign: 'center' }}>Gift Qty</th>
              <th style={{ padding: '10px 12px' }}>Validity Window</th>
              <th style={{ padding: '10px 12px', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '10px 12px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ padding: 30, textAlign: 'center', color: '#64748B' }}>Loading gifts...</td>
              </tr>
            ) : filteredGifts.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 40, textAlign: 'center' }}>
                  <Gift size={36} color="#94A3B8" style={{ marginBottom: 8 }} />
                  <div style={{ fontWeight: 700, color: '#334155' }}>No gift rules found</div>
                  <p style={{ fontSize: '0.78rem', color: '#94A3B8', marginTop: 4 }}>Click "Create New Gift Rule" to configure an automatic free product gift.</p>
                </td>
              </tr>
            ) : (
              filteredGifts.map(gift => (
                <tr key={gift.id} style={{ borderBottom: '1px solid #F1F5F9', background: gift.isActive ? '#FFFFFF' : '#FAFAFA' }}>
                  
                  {/* Name */}
                  <td style={{ padding: '12px', fontWeight: 700, color: '#0F172A' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>🎁 {gift.name}</span>
                    </div>
                  </td>

                  {/* Gift Product */}
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {gift.giftProductImage ? (
                        <img src={gift.giftProductImage} alt={gift.giftProductName} style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover', border: '1px solid #E2E8F0' }} />
                      ) : (
                        <div style={{ width: 36, height: 36, borderRadius: 6, background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Gift size={18} color="#64748B" />
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{gift.giftProductName || 'N/A'}</div>
                        <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                          Value: <span style={{ textDecoration: 'line-through' }}>₹{gift.giftProductPrice}</span> → <strong style={{ color: '#15803D' }}>FREE (₹0)</strong>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Condition / Type */}
                  <td style={{ padding: '12px' }}>
                    {gift.giftType === 'PRODUCT_BASED' ? (
                      <div>
                        <span style={{ display: 'inline-block', background: '#DBEAFE', color: '#1E40AF', padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: '0.7rem', marginBottom: 2 }}>
                          📦 Product-Based
                        </span>
                        <div style={{ fontSize: '0.74rem', color: '#334155' }}>
                          Buy <strong>{gift.triggerProductMinQty || 1}+</strong> of <strong>{gift.triggerProductName || 'Specific Product'}</strong>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <span style={{ display: 'inline-block', background: '#F3E8FF', color: '#7E22CE', padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: '0.7rem', marginBottom: 2 }}>
                          💳 Min Spend Amount
                        </span>
                        <div style={{ fontSize: '0.74rem', color: '#334155' }}>
                          Orders worth <strong>₹{gift.minAmount.toLocaleString('en-IN')}+</strong>
                        </div>
                      </div>
                    )}
                  </td>

                  {/* Quantity */}
                  <td style={{ padding: '12px', textAlign: 'center', fontWeight: 700 }}>
                    <span style={{ background: '#F1F5F9', padding: '3px 8px', borderRadius: 6 }}>
                      {gift.quantity || 1}
                    </span>
                  </td>

                  {/* Dates */}
                  <td style={{ padding: '12px', fontSize: '0.75rem', color: '#64748B' }}>
                    {gift.startDate || gift.endDate ? (
                      <div>
                        {gift.startDate && <div>From: {new Date(gift.startDate).toLocaleDateString()}</div>}
                        {gift.endDate && <div>To: {new Date(gift.endDate).toLocaleDateString()}</div>}
                      </div>
                    ) : (
                      <span style={{ color: '#94A3B8' }}>Always Active</span>
                    )}
                  </td>

                  {/* Status Toggle */}
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(gift)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '3px 8px',
                        borderRadius: 20,
                        backgroundColor: gift.isActive ? '#DCFCE7' : '#F1F5F9',
                        color: gift.isActive ? '#15803D' : '#64748B',
                        fontWeight: 700,
                        fontSize: '0.72rem'
                      }}
                      title="Click to toggle status"
                    >
                      {gift.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        onClick={() => handleOpenEditModal(gift)}
                        style={{ background: '#F1F5F9', border: 'none', color: '#10523C', padding: 6, borderRadius: 6, cursor: 'pointer' }}
                        title="Edit gift rule"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteGift(gift)}
                        style={{ background: '#FEF2F2', border: 'none', color: '#DC2626', padding: 6, borderRadius: 6, cursor: 'pointer' }}
                        title="Delete gift rule"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.7)', zIndex: 100020, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ background: '#FFFFFF', borderRadius: 16, width: '100%', maxWidth: 580, maxHeight: '92vh', overflowY: 'auto', padding: 24, boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: 12, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Gift size={20} color="#15803D" />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  {editingGift ? 'Edit Gift Rule' : 'Create New Free Gift Rule'}
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} style={{ background: '#F1F5F9', border: 'none', borderRadius: '50%', width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveGift}>
              {/* Gift Name */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Gift Rule Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Free Organic Soil Booster on Orders Above ₹2,000"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', height: 38, padding: '0 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.84rem' }}
                />
              </div>

              {/* Gift Product Selection (From Existing Products) */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Select Free Gift Product * (from Products catalog)
                </label>
                <select
                  required
                  value={formData.giftProductId}
                  onChange={e => handleGiftProductSelect(e.target.value)}
                  style={{ width: '100%', height: 38, padding: '0 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.84rem', background: '#FFFFFF' }}
                >
                  <option value="">-- Choose an existing product --</option>
                  {productsList.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (MRP ₹{p.price})
                    </option>
                  ))}
                </select>
                <p style={{ fontSize: '0.7rem', color: '#64748B', marginTop: 3 }}>
                  This real product will be injected into the customer's cart and order at <strong>₹0.00</strong>.
                </p>
              </div>

              {/* Gift Quantity */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Gift Quantity per Eligible Order *
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={formData.quantity}
                  onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value, 10) || 1 })}
                  style={{ width: 120, height: 36, padding: '0 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.84rem' }}
                />
              </div>

              {/* Gift Rule Type Selector */}
              <div style={{ marginBottom: 16, background: '#F8FAFC', padding: 14, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#1E293B', marginBottom: 8 }}>
                  Rule Condition / Eligibility Type *
                </label>
                <div style={{ display: 'flex', gap: 16 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="giftType"
                      value="MIN_AMOUNT_BASED"
                      checked={formData.giftType === 'MIN_AMOUNT_BASED'}
                      onChange={() => setFormData({ ...formData, giftType: 'MIN_AMOUNT_BASED' })}
                    />
                    Fixed Minimum Purchase Amount
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="giftType"
                      value="PRODUCT_BASED"
                      checked={formData.giftType === 'PRODUCT_BASED'}
                      onChange={() => setFormData({ ...formData, giftType: 'PRODUCT_BASED' })}
                    />
                    Product-Based (Buy X get Gift)
                  </label>
                </div>

                {/* Sub-form based on Rule Type */}
                <div style={{ marginTop: 14 }}>
                  {formData.giftType === 'MIN_AMOUNT_BASED' ? (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                        Minimum Purchase Amount (₹) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        required
                        placeholder="e.g. 2000"
                        value={formData.minAmount}
                        onChange={e => setFormData({ ...formData, minAmount: parseFloat(e.target.value) || 0 })}
                        style={{ width: '100%', height: 38, padding: '0 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.84rem' }}
                      />
                      <p style={{ fontSize: '0.7rem', color: '#64748B', marginTop: 3 }}>
                        Customer receives the free gift automatically when cart reaches or exceeds this amount.
                      </p>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                          Select Trigger Qualifying Product *
                        </label>
                        <select
                          required
                          value={formData.triggerProductId}
                          onChange={e => handleTriggerProductSelect(e.target.value)}
                          style={{ width: '100%', height: 38, padding: '0 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.84rem', background: '#FFFFFF' }}
                        >
                          <option value="">-- Choose trigger product --</option>
                          {productsList.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name} (₹{p.price})
                            </option>
                          ))}
                        </select>
                        <p style={{ fontSize: '0.7rem', color: '#64748B', marginTop: 3 }}>
                          Customer must purchase this product to qualify for the gift.
                        </p>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                          Min Qty (Count) to Buy *
                        </label>
                        <input
                          type="number"
                          min="1"
                          required
                          value={formData.triggerProductMinQty || 1}
                          onChange={e => setFormData({ ...formData, triggerProductMinQty: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                          style={{ width: '100%', height: 38, padding: '0 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.84rem', background: '#FFFFFF' }}
                          placeholder="e.g. 3"
                        />
                        <p style={{ fontSize: '0.7rem', color: '#64748B', marginTop: 3 }}>
                          Unlock gift after buying this count (e.g. 3).
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Validity Window */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Start Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                    style={{ width: '100%', height: 36, padding: '0 8px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.8rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                    style={{ width: '100%', height: 36, padding: '0 8px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.8rem' }}
                  />
                </div>
              </div>

              {/* Status Toggle */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                    style={{ width: 16, height: 16, cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1E293B' }}>
                    Enable this gift rule immediately
                  </span>
                </label>
              </div>

              {/* Live Preview Card */}
              <div style={{ background: '#F0FDF4', border: '1px dashed #86EFAC', borderRadius: 10, padding: 12, marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', fontWeight: 700, color: '#15803D', marginBottom: 4 }}>
                  <Sparkles size={14} /> CUSTOMER EXPERIENCE PREVIEW:
                </div>
                <div style={{ fontSize: '0.82rem', color: '#166534', fontWeight: 600 }}>
                  {formData.giftType === 'PRODUCT_BASED' ? (
                    <>When customer buys <strong>{formData.triggerProductMinQty || 1} or more units of "{formData.triggerProductName || 'Trigger Product'}"</strong>, they automatically get <strong>{formData.quantity}x "{formData.giftProductName || 'Gift Product'}"</strong> as a <strong>FREE GIFT (₹0)</strong>!</>
                  ) : (
                    <>When customer purchases for <strong>₹{Number(formData.minAmount || 0).toLocaleString('en-IN')} or more</strong>, they automatically receive <strong>{formData.quantity}x "{formData.giftProductName || 'Gift Product'}"</strong> as a <strong>FREE GIFT (₹0)</strong>!</>
                  )}
                </div>
              </div>

              {/* Modal Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid #E2E8F0', paddingTop: 14 }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFF', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary"
                  style={{ padding: '8px 20px', borderRadius: 8, fontSize: '0.84rem', fontWeight: 700, cursor: isSubmitting ? 'wait' : 'pointer' }}
                >
                  {isSubmitting ? 'Saving...' : (editingGift ? 'Update Gift Rule' : 'Create Gift Rule')}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminGiftsManagement;
