import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Search, ChevronRight, FileText, XCircle, RotateCcw, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCart } from '../context/CartContext';
import TrackOrderModal from '../components/ui/TrackOrderModal';
import OrderInvoiceModal from '../components/ui/OrderInvoiceModal';

const OrdersPage = () => {
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, DELIVERED, CANCELLED
  const [searchQuery, setSearchQuery] = useState('');
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);
  
  // Refund/Cancel States
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [refundMethod, setRefundMethod] = useState('');
  const [refundDetails, setRefundDetails] = useState({
    accountName: '',
    accountNumber: '',
    ifsc: '',
    upiId: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/account/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/orders/my-orders`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        
        if (response.ok) {
          setOrders(data);
        } else {
          showToast(data.message || 'Failed to fetch orders', 'error');
        }
      } catch (error) {
        showToast('Error loading orders', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, token, navigate, showToast]);

  const isPaidOrder = (order) => {
    if (!order) return false;
    const status = (order.paymentStatus || '').toUpperCase();
    return status === 'PAID' || status === 'SUCCESS';
  };

  const handleCancelOrder = async () => {
    const isPaid = isPaidOrder(cancellingOrder);

    if (isPaid) {
      if (!refundMethod) {
        showToast('Please select a refund method', 'error');
        return;
      }
      if (['PhonePe', 'Google Pay', 'Paytm', 'UPI'].includes(refundMethod)) {
        if (!refundDetails.upiId || !refundDetails.upiId.trim()) {
          showToast(`Please enter your ${refundMethod} UPI ID or Mobile Number`, 'error');
          return;
        }
      } else if (refundMethod === 'Bank Transfer') {
        if (!refundDetails.accountName || !refundDetails.accountNumber || !refundDetails.ifsc) {
          showToast('Please fill all bank details', 'error');
          return;
        }
      }
    }

    try {
      const payload = isPaid
        ? {
            refundMethod,
            refundDetails: ['PhonePe', 'Google Pay', 'Paytm', 'UPI'].includes(refundMethod)
              ? {
                  method: refundMethod,
                  upiOrMobile: refundDetails.upiId.trim()
                }
              : {
                  accountName: refundDetails.accountName.trim(),
                  accountNumber: refundDetails.accountNumber.trim(),
                  ifsc: refundDetails.ifsc.trim().toUpperCase(),
                  bankName: (refundDetails.bankName || '').trim()
                }
          }
        : {
            refundMethod: null,
            refundDetails: null
          };

      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/orders/${cancellingOrder.id}/cancel`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      
      if (response.ok) {
        showToast(isPaid ? 'Order cancelled and refund requested successfully' : 'Order cancelled successfully', 'cart');
        setOrders(orders.map(o => o.id === cancellingOrder.id ? { ...o, status: 'CANCELLED', refundStatus: isPaid ? 'PENDING' : null } : o));
        setCancellingOrder(null);
        setRefundMethod('');
      } else {
        showToast(data.message || 'Failed to cancel order', 'error');
      }
    } catch (error) {
      showToast('Error cancelling order', 'error');
    }
  };

  const handleBuyAgain = (item) => {
    addToCart({
      id: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: 1
    });
    showToast(`Added ${item.name} to cart`, 'cart');
  };

  const filteredOrders = orders.filter(order => {
    const matchesFilter = filter === 'ALL' || order.status === filter || (filter === 'PENDING' && ['PLACED', 'PACKING', 'PROCESSING', 'PENDING', 'CONFIRMED'].includes(order.status));
    
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = (order.orderId || '').toLowerCase().includes(searchLower) || 
                          (order.items || []).some(item => (item.name || '').toLowerCase().includes(searchLower));
                          
    return matchesFilter && matchesSearch;
  });

  const getStatusDetails = (status) => {
    switch (status) {
      case 'DELIVERED': return { bg: '#E8F5E9', text: '#2E7D32', label: 'Delivered' };
      case 'CANCELLED': return { bg: '#FFEBEE', text: '#D32F2F', label: 'Cancelled' };
      case 'SHIPPED': return { bg: '#FFF3E0', text: '#E65100', label: 'Shipped' };
      case 'OUT_FOR_DELIVERY': return { bg: '#E3F2FD', text: '#1565C0', label: 'Out for Delivery' };
      case 'CONFIRMED': return { bg: '#E8F5E9', text: '#2E7D32', label: 'Confirmed' };
      case 'PLACED': return { bg: '#E3F2FD', text: '#1565C0', label: 'Placed' };
      case 'PENDING': return { bg: '#FFF8E1', text: '#F57F17', label: 'Payment Pending' };
      default: return { bg: '#FFF8E1', text: '#F57F17', label: status || 'Pending' };
    }
  };

  const getPaymentBadge = (order) => {
    const status = (order.paymentStatus || '').toUpperCase();
    const method = (order.paymentMethod || '').toLowerCase();
    
    if (status === 'PAID' || status === 'SUCCESS') {
      return { bg: '#E8F5E9', text: '#2E7D32', label: 'Paid' };
    }
    if (status === 'FAILED' || status === 'CANCELLED' || order.status === 'CANCELLED') {
      return { bg: '#FFEBEE', text: '#D32F2F', label: status === 'CANCELLED' ? 'Payment Cancelled' : 'Payment Failed' };
    }
    if (method === 'cod') {
      return { bg: '#E0F2F1', text: '#00695C', label: 'COD' };
    }
    return { bg: '#FFF8E1', text: '#F57F17', label: 'Payment Pending' };
  };

  return (
    <div style={{ background: '#F8F9FA', minHeight: '100vh', paddingBottom: 60 }}>
      {/* Compact Premium Header Section */}
      <div style={{ background: 'linear-gradient(135deg, var(--green-pale) 0%, #FFFFFF 100%)', borderBottom: '1px solid #EAEAEA', position: 'sticky', top: 0, zIndex: 10, padding: '16px 0 12px 0' }}>
        <div className="container" style={{ maxWidth: 1000, margin: '0 auto', padding: '0 20px' }}>
          
          {/* Breadcrumbs & Title Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4, fontSize: '0.75rem' }}>
                <Link to="/profile" style={{ color: 'var(--green-primary)', textDecoration: 'none', fontWeight: 600 }}>Your Account</Link>
                <ChevronRight size={12} color="#A0A0A0" />
                <span style={{ color: '#444', fontWeight: 500 }}>Your Orders</span>
              </div>
              <h1 style={{ fontSize: '1.8rem', color: 'var(--text-dark)', fontFamily: 'var(--font-display)', margin: 0, letterSpacing: '-0.02em', fontWeight: 800 }}>Your Orders</h1>
            </div>
            
            <div style={{ position: 'relative', width: '100%', maxWidth: 320 }}>
              <input 
                type="text" 
                placeholder="Search orders..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '10px 16px 10px 40px', 
                  borderRadius: 24, 
                  border: '1px solid #E0E0E0',
                  fontSize: '0.85rem',
                  background: '#FFFFFF',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--green-primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(39, 174, 96, 0.15)'; }}
                onBlur={e => { e.target.style.borderColor = '#E0E0E0'; e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.02)'; }}
              />
              <Search size={16} style={{ position: 'absolute', left: 14, top: 11, color: '#9E9E9E' }} />
            </div>
          </div>

          {/* Compact Pill Tabs */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
            {['ALL', 'PENDING', 'DELIVERED', 'CANCELLED'].map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                style={{
                  background: filter === tab ? 'var(--green-primary)' : '#FFFFFF',
                  border: filter === tab ? '1px solid var(--green-primary)' : '1px solid #EAEAEA',
                  padding: '6px 16px',
                  borderRadius: 20,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: filter === tab ? '#FFFFFF' : '#555555',
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  transition: 'all 0.2s',
                  boxShadow: filter === tab ? '0 2px 8px rgba(16,82,60,0.2)' : 'none',
                  whiteSpace: 'nowrap'
                }}
                onMouseEnter={e => { if (filter !== tab) e.currentTarget.style.background = '#F9F9F9'; }}
                onMouseLeave={e => { if (filter !== tab) e.currentTarget.style.background = '#FFFFFF'; }}
              >
                {tab === 'ALL' ? 'All Orders' : tab.toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 20px' }}>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingTop: 16 }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton-box" style={{ height: 200, width: '100%', borderRadius: 16 }} />
          ))}
          <style>{`
            .skeleton-box {
              background: linear-gradient(90deg, #E2E8F0 25%, #F8FAFC 50%, #E2E8F0 75%);
              background-size: 200% 100%;
              animation: shimmer 1.5s infinite linear;
            }
            @keyframes shimmer {
              0% { background-position: 200% 0; }
              100% { background-position: -200% 0; }
            }
          `}</style>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div style={{ padding: '60px 0', textAlign: 'center', background: 'var(--cream-light)', borderRadius: 12 }}>
          <Package size={48} color="var(--orange-primary)" style={{ marginBottom: 16, opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.2rem', margin: '0 0 8px 0', color: 'var(--text-dark)' }}>No orders found</h3>
          <p style={{ color: 'var(--text-light)', margin: 0 }}>
            {searchQuery ? "We couldn't find any matches for your search." : "You haven't placed any orders in this category yet."}
          </p>
          {!searchQuery && filter === 'ALL' && (
            <Link to="/collections/all" className="btn btn-primary" style={{ marginTop: 24, display: 'inline-block' }}>
              Start Shopping
            </Link>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {filteredOrders.map(order => {
            const statusDetails = getStatusDetails(order.status);
            return (
            <div key={order.id} style={{ 
              background: '#FFFFFF', 
              borderRadius: 16, 
              boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
              border: '1px solid #EAEAEA',
              overflow: 'hidden',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.04)'; }}
            >
              {/* Compact Order Header */}
              <div style={{ background: '#F8F9FA', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, borderBottom: '1px solid #EAEAEA' }}>
                <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#757575', textTransform: 'uppercase', fontWeight: 700, marginBottom: 2, letterSpacing: '0.05em' }}>Order Placed</div>
                    <div style={{ fontSize: '0.85rem', color: '#111111', fontWeight: 600 }}>
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#757575', textTransform: 'uppercase', fontWeight: 700, marginBottom: 2, letterSpacing: '0.05em' }}>Total</div>
                    <div style={{ fontSize: '0.85rem', color: '#111111', fontWeight: 700 }}>₹{order.totalAmount.toFixed(2)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#757575', textTransform: 'uppercase', fontWeight: 700, marginBottom: 2, letterSpacing: '0.05em' }}>Ship To</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--green-primary)', fontWeight: 600, cursor: 'pointer' }}>
                      {order.shippingAddress?.fullName || order.shippingAddress?.name || user?.name || 'Customer'}
                    </div>
                  </div>
                </div>
                
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <div style={{ fontSize: '0.75rem', color: '#111111', fontWeight: 700 }}>
                      Order # <span style={{ color: '#555', fontWeight: 600 }}>{order.orderId}</span>
                    </div>
                    <span style={{
                      background: statusDetails.bg,
                      color: statusDetails.text,
                      padding: '2px 8px',
                      borderRadius: 12,
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      {statusDetails.label}
                    </span>
                    {(() => {
                      const payBadge = getPaymentBadge(order);
                      return (
                        <span style={{
                          background: payBadge.bg,
                          color: payBadge.text,
                          padding: '2px 8px',
                          borderRadius: 12,
                          fontSize: '0.65rem',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}>
                          {payBadge.label}
                        </span>
                      );
                    })()}
                  </div>
                  <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                    <button onClick={() => setSelectedInvoiceOrder(order)} style={{ color: 'var(--green-primary)', background: 'none', border: 'none', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: 0, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 2, transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--green-dark)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--green-primary)'}>
                      Details <ChevronRight size={12} />
                    </button>
                    <span style={{ color: '#E0E0E0' }}>|</span>
                    <button onClick={() => setSelectedInvoiceOrder(order)} style={{ color: 'var(--green-primary)', background: 'none', border: 'none', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--green-dark)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--green-primary)'}>
                      <FileText size={12} /> Invoice
                    </button>
                  </div>
                </div>
              </div>

              {/* Compact Order Body */}
              <div style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {order.items && order.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: 16, alignItems: 'center', paddingBottom: idx !== order.items.length - 1 ? 16 : 0, borderBottom: idx !== order.items.length - 1 ? '1px solid #F0F0F0' : 'none' }}>
                      <div style={{ width: 70, height: 70, borderRadius: 8, background: '#F9F9F9', overflow: 'hidden', flexShrink: 0, border: '1px solid #EAEAEA' }}>
                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 2 }}>
                          <Link to={`/products/${item.slug || item.productId}`} style={{ fontSize: '0.95rem', fontWeight: 700, color: '#111111', textDecoration: 'none', display: 'inline-block', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--green-primary)'} onMouseLeave={e => e.currentTarget.style.color = '#111111'}>
                            {item.name}
                          </Link>
                          {(item.isFreeGift || item.name?.includes('[FREE GIFT]') || Number(item.price) === 0) && (
                            <span style={{ fontSize: '0.68rem', background: '#FEF3C7', color: '#B45309', border: '1px solid #FDE68A', padding: '1px 6px', borderRadius: 4, fontWeight: 800 }}>
                              🎁 FREE GIFT
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#757575', marginBottom: 8 }}>
                          Qty: {item.quantity} &nbsp;&nbsp;|&nbsp;&nbsp; {(item.isFreeGift || item.name?.includes('[FREE GIFT]') || Number(item.price) === 0) ? (
                            <strong style={{ color: '#059669' }}>FREE (₹0)</strong>
                          ) : (
                            `₹${item.price}`
                          )}
                        </div>
                        {!(item.isFreeGift || item.name?.includes('[FREE GIFT]') || Number(item.price) === 0) && (
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button 
                              onClick={() => handleBuyAgain(item)}
                              className="btn" 
                              style={{ padding: '4px 12px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4, background: '#F5F5F5', color: '#111111', border: '1px solid #E0E0E0', borderRadius: 6, fontWeight: 600 }}
                              onMouseEnter={e => { e.currentTarget.style.background = '#EEEEEE'; e.currentTarget.style.borderColor = '#BDBDBD'; }}
                              onMouseLeave={e => { e.currentTarget.style.background = '#F5F5F5'; e.currentTarget.style.borderColor = '#E0E0E0'; }}
                            >
                              <RotateCcw size={12} /> Buy it again
                            </button>
                            
                            {order.status === 'DELIVERED' && (
                              <Link 
                                to={`/products/${item.slug || item.productId}?review=true`}
                                className="btn" 
                                style={{ padding: '4px 12px', fontSize: '0.75rem', background: '#FFFFFF', color: '#111111', border: '1px solid #E0E0E0', borderRadius: 6, fontWeight: 600, textDecoration: 'none' }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#F9F9F9'; e.currentTarget.style.borderColor = '#BDBDBD'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.borderColor = '#E0E0E0'; }}
                              >
                                Write review
                              </Link>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Compact Footer Actions */}
              {(order.status !== 'CANCELLED' && order.status !== 'DELIVERED' || ['PLACED', 'PACKING', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(order.status)) && (
                <div style={{ padding: '12px 20px', background: '#F8F9FA', borderTop: '1px solid #EAEAEA', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                  {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                    <button 
                      className="btn"
                      onClick={() => setCancellingOrder(order)}
                      style={{ padding: '6px 16px', fontSize: '0.8rem', color: '#D32F2F', background: '#FFFFFF', border: '1px solid #D32F2F', borderRadius: 20, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.2s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#FFEBEE'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#FFFFFF'; }}
                    >
                      <XCircle size={14} /> Cancel Order
                    </button>
                  )}
                  {['PLACED', 'PACKING', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(order.status) && (
                    <button 
                      onClick={() => setTrackingOrder(order)}
                      className="btn" 
                      style={{ padding: '6px 16px', fontSize: '0.8rem', background: 'var(--orange-primary)', color: '#FFFFFF', border: 'none', borderRadius: 20, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(232,97,44,0.3)' }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(232,97,44,0.4)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(232,97,44,0.3)'; }}
                    >
                      <Package size={14} /> Track Order
                    </button>
                  )}
                </div>
              )}
            </div>
            );
          })}
        </div>
      )}

      {trackingOrder && (
        <TrackOrderModal order={trackingOrder} onClose={() => setTrackingOrder(null)} />
      )}

      {selectedInvoiceOrder && (
        <OrderInvoiceModal
          order={selectedInvoiceOrder}
          isOpen={Boolean(selectedInvoiceOrder)}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      )}

      {cancellingOrder && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 400, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Cancel Order</h3>
              <button onClick={() => setCancellingOrder(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><XCircle size={24} color="var(--text-light)" /></button>
            </div>
            
            <p style={{ fontSize: '0.9rem', color: 'var(--text-medium)', marginBottom: 20, lineHeight: 1.5 }}>
              {isPaidOrder(cancellingOrder) ? (
                <>Are you sure you want to cancel order <strong>{cancellingOrder.orderId}</strong>? Please provide your refund details below.</>
              ) : (
                <>Are you sure you want to cancel order <strong>{cancellingOrder.orderId}</strong>? Since this is a <strong>Cash on Delivery (COD)</strong> order, no payment was deducted.</>
              )}
            </p>

            {isPaidOrder(cancellingOrder) && (
              <>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                    Select Refund Destination <span style={{ color: 'red' }}>*</span>
                  </label>
                  
                  {/* Visual Option Selector */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 14 }}>
                    {[
                      { id: 'PhonePe', label: 'PhonePe', icon: '🟣', sub: 'UPI / Mobile' },
                      { id: 'Google Pay', label: 'Google Pay', icon: '🔵', sub: 'UPI / Mobile' },
                      { id: 'Paytm', label: 'Paytm', icon: '🔷', sub: 'UPI / Mobile' },
                      { id: 'UPI', label: 'Other UPI', icon: '⚡', sub: 'BHIM / Any Bank' },
                      { id: 'Bank Transfer', label: 'Bank Transfer', icon: '🏦', sub: 'NEFT / IMPS', fullWidth: true }
                    ].map(method => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setRefundMethod(method.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: refundMethod === method.id ? '2px solid var(--green-primary)' : '1px solid #E0E0E0',
                          background: refundMethod === method.id ? 'rgba(39, 174, 96, 0.08)' : '#FFFFFF',
                          cursor: 'pointer',
                          gridColumn: method.fullWidth ? 'span 2' : 'span 1',
                          transition: 'all 0.15s ease',
                          textAlign: 'left'
                        }}
                      >
                        <span style={{ fontSize: '1.2rem' }}>{method.icon}</span>
                        <div>
                          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: refundMethod === method.id ? 'var(--green-primary)' : '#111827' }}>
                            {method.label}
                          </div>
                          <div style={{ fontSize: '0.68rem', color: '#6B7280' }}>
                            {method.sub}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {refundMethod === 'PhonePe' && (
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                      PhonePe UPI ID or Registered Mobile Number <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. 9876543210@ybl, 9876543210@ibl, or 9876543210" 
                      value={refundDetails.upiId}
                      onChange={(e) => setRefundDetails({...refundDetails, upiId: e.target.value})}
                      style={{ width: '100%' }}
                    />
                    <span style={{ fontSize: '0.72rem', color: '#6B7280', marginTop: 4, display: 'block' }}>
                      Refund will be processed directly to your PhonePe account.
                    </span>
                  </div>
                )}

                {refundMethod === 'Google Pay' && (
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                      Google Pay UPI ID or Mobile Number <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. username@okhdfcbank, username@okaxis, or 9876543210" 
                      value={refundDetails.upiId}
                      onChange={(e) => setRefundDetails({...refundDetails, upiId: e.target.value})}
                      style={{ width: '100%' }}
                    />
                    <span style={{ fontSize: '0.72rem', color: '#6B7280', marginTop: 4, display: 'block' }}>
                      Refund will be credited to your Google Pay linked bank account.
                    </span>
                  </div>
                )}

                {refundMethod === 'Paytm' && (
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                      Paytm UPI ID or Mobile Number <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. 9876543210@paytm or 9876543210" 
                      value={refundDetails.upiId}
                      onChange={(e) => setRefundDetails({...refundDetails, upiId: e.target.value})}
                      style={{ width: '100%' }}
                    />
                    <span style={{ fontSize: '0.72rem', color: '#6B7280', marginTop: 4, display: 'block' }}>
                      Refund will be transferred to your Paytm account.
                    </span>
                  </div>
                )}

                {refundMethod === 'UPI' && (
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                      UPI ID (BHIM / Any Bank) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. yourname@upi or mobile@bank" 
                      value={refundDetails.upiId}
                      onChange={(e) => setRefundDetails({...refundDetails, upiId: e.target.value})}
                      style={{ width: '100%' }}
                    />
                  </div>
                )}

                {refundMethod === 'Bank Transfer' && (
                  <div style={{ marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>Account Holder Name <span style={{ color: 'red' }}>*</span></label>
                      <input type="text" className="form-input" placeholder="Name as per bank records" value={refundDetails.accountName} onChange={(e) => setRefundDetails({...refundDetails, accountName: e.target.value})} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>Account Number <span style={{ color: 'red' }}>*</span></label>
                      <input type="text" className="form-input" placeholder="Bank Account Number" value={refundDetails.accountNumber} onChange={(e) => setRefundDetails({...refundDetails, accountNumber: e.target.value})} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>IFSC Code <span style={{ color: 'red' }}>*</span></label>
                      <input type="text" className="form-input" placeholder="e.g. SBIN0001234" value={refundDetails.ifsc} onChange={(e) => setRefundDetails({...refundDetails, ifsc: e.target.value})} style={{ width: '100%', textTransform: 'uppercase' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>Bank Name (Optional)</label>
                      <input type="text" className="form-input" placeholder="e.g. State Bank of India, HDFC" value={refundDetails.bankName || ''} onChange={(e) => setRefundDetails({...refundDetails, bankName: e.target.value})} style={{ width: '100%' }} />
                    </div>
                  </div>
                )}
              </>
            )}

            <div style={{ display: 'flex', gap: 12 }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => setCancellingOrder(null)}
                style={{ flex: 1 }}
              >
                Close
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleCancelOrder}
                style={{ flex: 1, background: '#D32F2F', color: '#fff', border: 'none' }}
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default OrdersPage;
