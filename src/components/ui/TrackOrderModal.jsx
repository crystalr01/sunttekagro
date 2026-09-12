import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Clock, AlertCircle, Truck, ExternalLink, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../api/axios';

const TrackOrderModal = ({ order, onClose }) => {
  if (!order) return null;

  const [indiaPostTracking, setIndiaPostTracking] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  const isIndiaPost = 
    order.courierName?.includes('India Post') || 
    (order.trackingNumber && /^[A-Z]{2}\d{9}[A-Z]{2}$/i.test(order.trackingNumber.trim()));

  useEffect(() => {
    if (isIndiaPost && order.trackingNumber) {
      fetchIndiaPostEvents(order.trackingNumber.trim());
    }
  }, [order?.trackingNumber, isIndiaPost]);

  const fetchIndiaPostEvents = async (awb) => {
    try {
      setTrackingLoading(true);
      const res = await apiFetch(`/india-post/track/${awb}`);
      if (res?.success && res.data) {
        setIndiaPostTracking(res.data);
      }
    } catch (err) {
      console.warn('India Post tracking fetch error:', err.message);
    } finally {
      setTrackingLoading(false);
    }
  };

  const getStatusHistory = (status) => {
    return order.statusHistory?.find(h => h.status === status);
  };

  const isCancelled = order.status === 'CANCELLED';
  
  // Standard flow of statuses
  let stages = [
    { key: 'PLACED', label: 'Order Placed' },
    { key: 'CONFIRMED', label: 'Confirmed' },
    { key: 'PACKED', label: 'Packed' },
    { key: 'SHIPPED', label: 'Shipped' },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
    { key: 'DELIVERED', label: 'Delivered' }
  ];

  if (isCancelled) {
    let lastValidStatusIndex = 0;
    if (order.statusHistory) {
      for (let i = stages.length - 1; i >= 0; i--) {
        if (getStatusHistory(stages[i].key)) {
          lastValidStatusIndex = i;
          break;
        }
      }
    }
    stages = stages.slice(0, lastValidStatusIndex + 1);
    stages.push({ key: 'CANCELLED', label: 'Cancelled' });
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 540, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
        
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '1.15rem', fontWeight: 800 }}>Track Order</h3>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-medium)' }}>Order #{order.orderId || order.id}</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={22} color="var(--text-light)" />
          </button>
        </div>
        
        <div style={{ padding: '24px 28px', maxHeight: '75vh', overflowY: 'auto' }}>
          
          {/* Tracking Info Card */}
          {(order.trackingNumber || order.courierName || order.estimatedDelivery) && (
            <div style={{
              background: isIndiaPost ? '#FEF2F2' : 'var(--off-white)',
              border: isIndiaPost ? '1.5px solid #FECACA' : '1px solid var(--border-light)',
              padding: 16,
              borderRadius: 14,
              marginBottom: 24
            }}>
              {order.courierName && (
                <div style={{ fontSize: '0.85rem', marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-light)' }}>Courier Partner: </span>
                  <span style={{ fontWeight: 800, color: isIndiaPost ? '#991B1B' : 'inherit' }}>
                    {isIndiaPost ? `📮 ${order.courierName}` : order.courierName}
                  </span>
                </div>
              )}
              {order.trackingNumber && (
                <div style={{ fontSize: '0.85rem', marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-light)' }}>Consignment AWB: </span>
                  <span style={{
                    fontWeight: 900,
                    fontFamily: 'monospace',
                    letterSpacing: '1px',
                    color: isIndiaPost ? '#991B1B' : 'inherit',
                    background: '#FFF',
                    padding: '2px 8px',
                    borderRadius: 6,
                    border: '1px solid rgba(0,0,0,0.1)'
                  }}>
                    {order.trackingNumber}
                  </span>
                </div>
              )}
              {order.estimatedDelivery && (
                <div style={{ fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-light)' }}>Estimated Delivery: </span>
                  <span style={{ fontWeight: 700, color: 'var(--green-primary)' }}>
                    {new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              )}

              {isIndiaPost && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #FECACA', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: '#7F1D1D' }}>Official India Post CEPT Tracking</span>
                  <a
                    href="https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx"
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: '0.75rem', color: '#991B1B', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}
                  >
                    India Post Portal <ExternalLink size={12} />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* India Post Live Milestones (if available) */}
          {isIndiaPost && indiaPostTracking?.events?.length > 0 && (
            <div style={{
              background: '#FFF',
              border: '1px solid #E2E8F0',
              borderRadius: 14,
              padding: 16,
              marginBottom: 24,
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#991B1B', textTransform: 'uppercase' }}>
                  📮 India Post Live Transit Events
                </span>
                {trackingLoading && <RefreshCw size={12} className="spin" color="#991B1B" />}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {indiaPostTracking.events.map((ev, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: idx === 0 ? '#991B1B' : '#CBD5E1',
                      marginTop: 5,
                      flexShrink: 0
                    }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A' }}>{ev.event}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                        {ev.office} • {ev.date} {ev.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Overall Order Status Timeline */}
          <div style={{ position: 'relative', marginLeft: 12 }}>
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: 11, width: 2, background: 'var(--border-light)', zIndex: 0 }}></div>
            
            {stages.map((stage, index) => {
              const history = getStatusHistory(stage.key);
              const isCompleted = !!history;
              const isCurrent = order.status === stage.key;
              const isPending = !isCompleted && !isCurrent;
              
              const isCancelStage = stage.key === 'CANCELLED';

              let iconBg = isCompleted ? 'var(--green-primary)' : '#FFF';
              let iconBorder = isCompleted ? 'var(--green-primary)' : 'var(--border-light)';
              let iconColor = isCompleted ? '#FFF' : 'var(--border-light)';
              
              if (isCurrent && !isCompleted) {
                iconBg = '#FFF';
                iconBorder = 'var(--green-primary)';
                iconColor = 'var(--green-primary)';
              }

              if (isCancelStage) {
                iconBg = 'var(--accent-red)';
                iconBorder = 'var(--accent-red)';
                iconColor = '#FFF';
              }

              return (
                <div key={stage.key} style={{ display: 'flex', gap: 20, marginBottom: index === stages.length - 1 ? 0 : 28, position: 'relative', zIndex: 1, opacity: isPending ? 0.5 : 1 }}>
                  
                  {/* Timeline Node */}
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: iconBg, border: `2px solid ${iconBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 4 }}>
                    {isCancelStage ? (
                      <X size={12} color={iconColor} strokeWidth={3} />
                    ) : isCompleted ? (
                      <CheckCircle2 size={14} color={iconColor} />
                    ) : isCurrent ? (
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green-primary)' }} />
                    ) : null}
                  </div>

                  {/* Content */}
                  <div>
                    <div style={{ fontWeight: 800, color: isCancelStage ? 'var(--accent-red)' : (isCurrent || isCompleted ? 'var(--text-dark)' : 'var(--text-light)'), fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                      {stage.label}
                      {isCurrent && <span style={{ background: 'var(--green-pale)', color: 'var(--green-primary)', padding: '2px 8px', borderRadius: 20, fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase' }}>Current Status</span>}
                    </div>
                    
                    {history && (
                      <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--text-medium)' }}>
                        <Clock size={12} />
                        {new Date(history.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                      </div>
                    )}
                    
                    {history?.note && (
                      <div style={{ marginTop: 8, fontSize: '0.82rem', color: 'var(--text-dark)', background: 'var(--off-white)', padding: '8px 12px', borderRadius: 8, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        <AlertCircle size={14} style={{ marginTop: 2, color: 'var(--text-light)' }} />
                        <span>{history.note}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackOrderModal;
