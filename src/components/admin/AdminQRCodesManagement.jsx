import React, { useState } from 'react';
import { apiFetch } from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { Download, QrCode, ArrowUpRight, RefreshCw } from 'lucide-react';

const AdminQRCodesManagement = ({ productsList, setProductsList }) => {
  const { showToast } = useToast();
  const [loadingIds, setLoadingIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  const handleGenerate = async (product) => {
    setLoadingIds(prev => new Set(prev).add(product.id));
    try {
      const updatedProduct = await apiFetch(`/products/${product.id}/qrcode`, {
        method: 'POST',
        body: JSON.stringify({ frontendUrl: window.location.origin })
      });
      
      const newList = productsList.map(p => p.id === product.id ? updatedProduct : p);
      if (typeof setProductsList === 'function') {
        setProductsList(newList);
      }
      showToast('QR Code generated successfully', 'cart');
    } catch (err) {
      showToast(err.message || 'Failed to generate QR Code', 'error');
    } finally {
      setLoadingIds(prev => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }
  };

  const filteredProducts = productsList.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.slug && p.slug.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (p.id && p.id.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--border-light)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>Product QR Codes</h2>
        <input 
          type="text" 
          placeholder="Search by product name, slug or ID..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '6px 12px', border: '1px solid #e2e8f0', borderRadius: '6px', minWidth: '250px', fontSize: '0.85rem' }}
        />
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '12px 16px', fontWeight: 700 }}>Product</th>
              <th style={{ padding: '12px 16px', fontWeight: 700 }}>SKU / Slug</th>
              <th style={{ padding: '12px 16px', fontWeight: 700, textAlign: 'center' }}>QR Preview</th>
              <th style={{ padding: '12px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(product => (
              <tr key={product.id} style={{ borderBottom: '1px solid #f8fafc', transition: 'background 0.2s', ':hover': { background: '#f8fafc' } }}>
                <td style={{ padding: '12px 16px', fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={product.image} alt={product.name} style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} />
                    {product.name}
                  </div>
                </td>
                <td style={{ padding: '12px 16px', fontSize: '0.8rem', color: '#64748b' }}>
                  {product.slug || product.id}
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                  {product.qrCode ? (
                    <img src={product.qrCode} alt="QR Code" style={{ width: 48, height: 48, border: '1px solid #e2e8f0', borderRadius: 4 }} />
                  ) : (
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>No QR generated</span>
                  )}
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <a 
                      href={`/products/${product.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ padding: '6px', background: '#f1f5f9', color: '#475569', borderRadius: '4px', display: 'inline-flex' }}
                      title="View Product Page"
                    >
                      <ArrowUpRight size={14} />
                    </a>
                    
                    {product.qrCode ? (
                      <a 
                        href={product.qrCode}
                        download={`${product.slug || 'product'}-qr.png`}
                        style={{ padding: '6px 12px', background: 'var(--green-primary)', color: '#fff', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 600, textDecoration: 'none' }}
                      >
                        <Download size={14} /> Download PNG
                      </a>
                    ) : (
                      <button 
                        onClick={() => handleGenerate(product)}
                        disabled={loadingIds.has(product.id)}
                        style={{ padding: '6px 12px', background: '#e2e8f0', color: '#334155', borderRadius: '4px', border: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 600, cursor: loadingIds.has(product.id) ? 'not-allowed' : 'pointer', opacity: loadingIds.has(product.id) ? 0.7 : 1 }}
                      >
                        {loadingIds.has(product.id) ? <RefreshCw size={14} className="spin" /> : <QrCode size={14} />} 
                        Generate QR
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan="4" style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminQRCodesManagement;
