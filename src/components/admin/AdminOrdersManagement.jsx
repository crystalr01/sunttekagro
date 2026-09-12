import React, { useState, useEffect } from 'react';
import { Search, Eye, X, Check, Truck, Package, Clock, Calendar, Printer } from 'lucide-react';
import { apiFetch } from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import OrderInvoiceModal from '../ui/OrderInvoiceModal';
import AdminIndiaPostModal from './AdminIndiaPostModal';

const AdminOrdersManagement = ({ ordersList, fetchOrders }) => {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isIndiaPostModalOpen, setIsIndiaPostModalOpen] = useState(false);

  const [trackingNumber, setTrackingNumber] = useState('');
  const [courierName, setCourierName] = useState('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  // Keep selectedOrder in sync when ordersList updates
  useEffect(() => {
    if (selectedOrder) {
      const freshOrder = ordersList.find(o => o.id === selectedOrder.id || o.orderId === selectedOrder.orderId);
      if (freshOrder) {
        setSelectedOrder(freshOrder);
        setTrackingNumber(freshOrder.trackingNumber || '');
        setCourierName(freshOrder.courierName || '');
        setEstimatedDelivery(freshOrder.estimatedDelivery ? freshOrder.estimatedDelivery.split('T')[0] : '');
      }
    }
  }, [ordersList]);

  const filteredOrders = ordersList.filter(order => {
    // Exclude abandoned uncompleted online payment attempts from the admin order list
    const isUncompletedOnline = (order.paymentMethod === 'online' || order.paymentMethod === 'cashfree' || order.paymentMethod === 'card' || order.paymentMethod === 'upi') && order.paymentStatus !== 'PAID' && order.status === 'PENDING';
    if (isUncompletedOnline) return false;

    const matchesFilter = statusFilter === 'ALL' || order.status === statusFilter;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      order.orderId.toLowerCase().includes(searchLower) || 
      (order.shippingAddress?.name || order.user?.name || '').toLowerCase().includes(searchLower) ||
      (order.shippingAddress?.email || order.user?.email || '').toLowerCase().includes(searchLower);
    return matchesFilter && matchesSearch;
  });

  const handleUpdateStatus = async (newStatus) => {
    try {
      setUpdating(true);
      await apiFetch(`/orders/${selectedOrder.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({
          status: newStatus,
          trackingNumber: trackingNumber || undefined,
          courierName: courierName || undefined,
          estimatedDelivery: estimatedDelivery || undefined,
          note: statusNote || undefined
        })
      });
      showToast(`Order status updated to ${newStatus}`, 'cart');
      await fetchOrders(); // Refresh list
      setSelectedOrder(null); // Close modal
    } catch (err) {
      showToast(err.message || 'Failed to update order', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateRefundStatus = async (newRefundStatus) => {
    try {
      setUpdating(true);
      await apiFetch(`/orders/${selectedOrder.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({
          refundStatus: newRefundStatus
        })
      });
      showToast(`Refund status updated to ${newRefundStatus}`, 'cart');
      await fetchOrders(); // Refresh list
      setSelectedOrder(null); // Close modal
    } catch (err) {
      showToast(err.message || 'Failed to update refund status', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'DELIVERED': return 'var(--green-primary)';
      case 'CANCELLED': return 'var(--accent-red)';
      case 'OUT_FOR_DELIVERY': return '#FF8C1A';
      case 'SHIPPED': return '#F59E0B';
      default: return '#3B82F6';
    }
  };

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 16, border: '1px solid var(--border-light)' }}>
      {/* Header and Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 16 }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-dark)', margin: 0 }}>Orders Management</h2>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: 260 }}>
            <input
              type="text"
              placeholder="Search by Order ID, Name..."
              className="form-input"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ paddingLeft: 36, height: 38, fontSize: '0.85rem' }}
            />
            <Search size={16} style={{ position: 'absolute', left: 12, top: 11, color: 'var(--text-light)' }} />
          </div>
          <select
            className="form-input"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ width: 160, height: 38, fontSize: '0.85rem', padding: '0 12px' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="PLACED">Placed</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PACKED">Packed</option>
            <option value="SHIPPED">Shipped</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: 'var(--green-pale)', textAlign: 'left', color: 'var(--green-primary)' }}>
              <th style={{ padding: '12px 16px' }}>Order ID</th>
              <th style={{ padding: '12px 16px' }}>Date</th>
              <th style={{ padding: '12px 16px' }}>Customer</th>
              <th style={{ padding: '12px 16px' }}>Total</th>
              <th style={{ padding: '12px 16px' }}>Status</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length > 0 ? filteredOrders.map(order => (
              <tr key={order.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-dark)' }}>{order.orderId}</td>
                <td style={{ padding: '12px 16px', color: 'var(--text-medium)' }}>
                  {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{order.shippingAddress?.name || order.user?.name || 'Guest'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{order.shippingAddress?.email || order.user?.email || ''}</div>
                </td>
                <td style={{ padding: '12px 16px', fontWeight: 700 }}>₹{order.totalAmount}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ 
                    background: `${getStatusColor(order.status)}15`, 
                    color: getStatusColor(order.status), 
                    padding: '4px 10px', 
                    borderRadius: 20, 
                    fontSize: '0.75rem', 
                    fontWeight: 700 
                  }}>
                    {order.status}
                  </span>
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <button 
                    className="btn btn-secondary btn-sm" 
                    style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                    onClick={() => {
                      setSelectedOrder(order);
                      setTrackingNumber(order.trackingNumber || '');
                      setCourierName(order.courierName || '');
                      setEstimatedDelivery(order.estimatedDelivery ? order.estimatedDelivery.split('T')[0] : '');
                      setStatusNote('');
                    }}
                  >
                    <Eye size={14} style={{ marginRight: 6 }} /> View
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="6" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-light)' }}>
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 800, maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: '#fff', zIndex: 10 }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Order {selectedOrder.orderId}</h3>
              <button onClick={() => setSelectedOrder(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><X size={24} color="var(--text-light)" /></button>
            </div>
            
            <div style={{ padding: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
              
              {/* Left Column: Details */}
              <div>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Customer Details</h4>
                <div style={{ background: 'var(--off-white)', padding: 16, borderRadius: 12, marginBottom: 24 }}>
                  <p style={{ margin: '0 0 4px', fontWeight: 700 }}>{selectedOrder.shippingAddress?.name || selectedOrder.user?.name || 'N/A'}</p>
                  <p style={{ margin: '0 0 4px', fontSize: '0.85rem' }}>{selectedOrder.shippingAddress?.email || selectedOrder.user?.email || 'N/A'}</p>
                  <p style={{ margin: '0 0 12px', fontSize: '0.85rem' }}>{selectedOrder.shippingAddress?.phone || selectedOrder.user?.phone || 'N/A'}</p>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-medium)', lineHeight: 1.5 }}>
                    {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zipcode}
                  </div>
                </div>

                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Order Items</h4>
                <div style={{ background: 'var(--off-white)', padding: 16, borderRadius: 12, marginBottom: 24 }}>
                  {selectedOrder.items?.map(item => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                      <img src={item.image} alt={item.name} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Qty: {item.quantity} × ₹{item.price}</div>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>₹{item.quantity * item.price}</div>
                    </div>
                  ))}
                  {/* Order Financial Breakdown */}
                  {(() => {
                    const subtotal = Number(selectedOrder.shippingAddress?.subtotal || selectedOrder.items?.reduce((a, b) => a + (Number(b.price) * Number(b.quantity)), 0) || 0);
                    const itemCourier = Number(selectedOrder.shippingAddress?.itemCourierCharges || 0);
                    const totalDelivery = Number(selectedOrder.shippingAddress?.deliveryFee !== undefined ? selectedOrder.shippingAddress.deliveryFee : (selectedOrder.deliveryFee || 0));
                    const baseDelivery = selectedOrder.shippingAddress?.baseDeliveryFee !== undefined ? Number(selectedOrder.shippingAddress.baseDeliveryFee) : Math.max(0, totalDelivery - itemCourier);
                    const gst = Number(selectedOrder.shippingAddress?.gstAmount || selectedOrder.gstAmount || 0);
                    const gstRate = selectedOrder.shippingAddress?.gstRate !== undefined ? selectedOrder.shippingAddress.gstRate : 5;
                    const handling = Number(selectedOrder.shippingAddress?.handlingFee || selectedOrder.handlingFee || 0);
                    const discount = Number(selectedOrder.shippingAddress?.discountAmount || 0);
                    const points = Number(selectedOrder.pointsUsed || 0);

                    return (
                      <div style={{ borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: 12, marginTop: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-medium)', marginBottom: 4 }}>
                          <span>Subtotal</span>
                          <span>₹{subtotal.toFixed(2)}</span>
                        </div>
                        {discount > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--green-primary)', marginBottom: 4 }}>
                            <span>Discount</span>
                            <span>-₹{discount.toFixed(2)}</span>
                          </div>
                        )}
                        {itemCourier > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#C2410C', fontWeight: 600, marginBottom: 4 }}>
                            <span>Item Courier / Shipping Charges 🚚</span>
                            <span>+₹{itemCourier.toFixed(2)}</span>
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-medium)', marginBottom: 4 }}>
                          <span>Store Delivery Fee</span>
                          <span>{baseDelivery === 0 ? 'FREE' : `₹${baseDelivery.toFixed(2)}`}</span>
                        </div>
                        {gst > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-medium)', marginBottom: 4 }}>
                            <span>GST ({gstRate}%)</span>
                            <span>+₹{gst.toFixed(2)}</span>
                          </div>
                        )}
                        {handling > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-medium)', marginBottom: 4 }}>
                            <span>Packaging & Handling</span>
                            <span>+₹{handling.toFixed(2)}</span>
                          </div>
                        )}
                        {points > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--green-primary)', marginBottom: 4 }}>
                            <span>Points Redeemed</span>
                            <span>-₹{points.toFixed(2)}</span>
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.05rem', paddingTop: 8, borderTop: '1px solid rgba(0,0,0,0.1)', marginTop: 6 }}>
                          <span>Total Amount Paid</span>
                          <span style={{ color: 'var(--green-primary)' }}>₹{selectedOrder.totalAmount}</span>
                        </div>
                        <div style={{ marginTop: 12 }}>
                          <button
                            type="button"
                            onClick={() => setIsInvoiceOpen(true)}
                            style={{
                              width: '100%',
                              background: '#F0FDF4',
                              color: '#15803D',
                              border: '1.5px solid #86EFAC',
                              borderRadius: 8,
                              padding: '8px 12px',
                              fontWeight: 700,
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 6
                            }}
                          >
                            <Printer size={15} /> View / Print Tax Invoice
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Refund Details */}
                {selectedOrder.status === 'CANCELLED' && selectedOrder.refundMethod && (
                  <>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Refund Information</h4>
                    <div style={{ background: 'var(--off-white)', padding: 16, borderRadius: 12, marginBottom: 24 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-medium)' }}>Method</span>
                        <strong style={{ fontSize: '0.85rem' }}>{selectedOrder.refundMethod}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-medium)' }}>Status</span>
                        <strong style={{ fontSize: '0.85rem', color: selectedOrder.refundStatus === 'COMPLETED' ? 'var(--green-primary)' : '#F59E0B' }}>
                          {selectedOrder.refundStatus || 'PENDING'}
                        </strong>
                      </div>
                      
                      {selectedOrder.refundDetails && typeof selectedOrder.refundDetails === 'object' && (
                        <div style={{ borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: 12 }}>
                          {Object.entries(selectedOrder.refundDetails).map(([key, value]) => (
                            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-medium)', textTransform: 'capitalize' }}>
                                {key.replace(/([A-Z])/g, ' $1').trim()}
                              </span>
                              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{value}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Refund Status Update */}
                      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>Update Refund Status</label>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <select 
                            className="form-input" 
                            style={{ flex: 1 }}
                            defaultValue={selectedOrder.refundStatus || 'PENDING'}
                            onChange={(e) => handleUpdateRefundStatus(e.target.value)}
                            disabled={updating}
                          >
                            <option value="PENDING">Pending</option>
                            <option value="PROCESSING">Processing</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="FAILED">Failed</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Right Column: Update Status */}
              <div>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Current Status</h4>
                <div style={{ background: `${getStatusColor(selectedOrder.status)}15`, padding: '12px 16px', borderRadius: 12, color: getStatusColor(selectedOrder.status), fontWeight: 800, fontSize: '1.1rem', marginBottom: 24 }}>
                  {selectedOrder.status}
                </div>

                <div style={{ background: '#FEF2F2', border: '1.5px solid #FCA5A5', borderRadius: 14, padding: 16, marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '1.4rem' }}>📮</span>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#991B1B' }}>India Post Logistics</div>
                        <div style={{ fontSize: '0.72rem', color: '#7F1D1D' }}>Sandbox ID: 9999731486 • Sangli HPO (416416)</div>
                      </div>
                    </div>
                  </div>

                  {selectedOrder.trackingNumber && (selectedOrder.courierName?.includes('India Post') || selectedOrder.trackingNumber.endsWith('IN')) ? (
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: 4 }}>Booked Consignment AWB:</div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <code style={{ background: '#FFF', padding: '4px 8px', borderRadius: 6, border: '1px solid #FECACA', fontWeight: 800, color: '#991B1B', fontSize: '0.9rem' }}>
                          {selectedOrder.trackingNumber}
                        </code>
                        <button
                          type="button"
                          onClick={() => setIsIndiaPostModalOpen(true)}
                          className="btn btn-sm"
                          style={{ background: '#991B1B', color: '#FFF', padding: '6px 12px', fontSize: '0.75rem', fontWeight: 700, gap: 6 }}
                        >
                          <Printer size={14} /> Print Label
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p style={{ margin: '0 0 10px', fontSize: '0.78rem', color: '#7F1D1D', lineHeight: 1.4 }}>
                        Dispatch this order directly through India Post Speed Post or Business Parcel with automated barcode and CEPT booking.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsIndiaPostModalOpen(true)}
                        className="btn btn-sm"
                        style={{ width: '100%', background: '#991B1B', color: '#FFF', padding: '8px 14px', fontSize: '0.8rem', fontWeight: 800, gap: 6, justifyContent: 'center' }}
                      >
                        Book with India Post 🚀
                      </button>
                    </div>
                  )}
                </div>

                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>Update Order</h4>
                <div style={{ background: 'var(--off-white)', padding: 20, borderRadius: 12, display: 'flex', flexDirection: 'column', gap: 16 }}>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>Courier/Partner</label>
                    <input type="text" className="form-input" value={courierName} onChange={e => setCourierName(e.target.value)} placeholder="e.g. Delhivery, Bluedart" />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>Tracking Number</label>
                    <input type="text" className="form-input" value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} placeholder="Enter tracking AWB" />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>Estimated Delivery Date</label>
                    <input type="date" className="form-input" value={estimatedDelivery} onChange={e => setEstimatedDelivery(e.target.value)} />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>Admin Note (Optional)</label>
                    <input type="text" className="form-input" value={statusNote} onChange={e => setStatusNote(e.target.value)} placeholder="e.g. Package left facility" />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                    {['CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map(s => (
                      <button
                        key={s}
                        disabled={updating || selectedOrder.status === s}
                        onClick={() => handleUpdateStatus(s)}
                        className={`btn ${s === 'CANCELLED' ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                        style={{ 
                          opacity: (updating || selectedOrder.status === s) ? 0.5 : 1, 
                          flex: 1, 
                          minWidth: '30%',
                          background: s === 'CANCELLED' ? '#FEE2E2' : undefined,
                          color: s === 'CANCELLED' ? '#991B1B' : undefined,
                          border: s === 'CANCELLED' ? 'none' : undefined
                        }}
                      >
                        Mark {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedOrder && (
        <OrderInvoiceModal 
          order={selectedOrder} 
          isOpen={isInvoiceOpen} 
          onClose={() => setIsInvoiceOpen(false)} 
        />
      )}

      {isIndiaPostModalOpen && selectedOrder && (
        <AdminIndiaPostModal
          order={selectedOrder}
          isOpen={isIndiaPostModalOpen}
          onClose={() => setIsIndiaPostModalOpen(false)}
          onBookingSuccess={async (bookingData) => {
            if (fetchOrders) await fetchOrders();
            setTrackingNumber(bookingData.consignmentNumber);
            setCourierName(`India Post (${bookingData.serviceType})`);
            setSelectedOrder(prev => prev ? {
              ...prev,
              trackingNumber: bookingData.consignmentNumber,
              courierName: `India Post (${bookingData.serviceType})`,
              status: 'SHIPPED'
            } : prev);
          }}
        />
      )}
    </div>
  );
};

export default AdminOrdersManagement;
