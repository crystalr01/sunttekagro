import React from 'react';
import { X, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

const TrackOrderModal = ({ order, onClose }) => {
  if (!order) return null;

  const getStatusHistory = (status) => {
    return order.statusHistory?.find(h => h.status === status);
  };

  const isCancelled = order.status === 'CANCELLED';
  
  // The standard flow of statuses
  let stages = [
    { key: 'PLACED', label: 'Order Placed' },
    { key: 'CONFIRMED', label: 'Confirmed' },
    { key: 'PACKED', label: 'Packed' },
    { key: 'SHIPPED', label: 'Shipped' },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
    { key: 'DELIVERED', label: 'Delivered' }
  ];

  if (isCancelled) {
    // Build a timeline up to the cancellation
    // Find the last valid status history entry before cancellation
    const cancelHistory = getStatusHistory('CANCELLED');
    const validStatuses = stages.map(s => s.key);
    
    // Default to just placed and cancelled if no history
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
      <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 500, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 800 }}>Track Order</h3>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-medium)' }}>{order.orderId}</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><X size={24} color="var(--text-light)" /></button>
        </div>
        
        <div style={{ padding: 32, maxHeight: '70vh', overflowY: 'auto' }}>
          
          {/* Tracking Info (if any) */}
          {(order.trackingNumber || order.courierName || order.estimatedDelivery) && (
            <div style={{ background: 'var(--off-white)', padding: 16, borderRadius: 12, marginBottom: 32 }}>
              {order.courierName && (
                <div style={{ fontSize: '0.85rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-light)' }}>Courier: </span>
                  <span style={{ fontWeight: 700 }}>{order.courierName}</span>
                </div>
              )}
              {order.trackingNumber && (
                <div style={{ fontSize: '0.85rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-light)' }}>Tracking Number: </span>
                  <span style={{ fontWeight: 700 }}>{order.trackingNumber}</span>
                </div>
              )}
              {order.estimatedDelivery && (
                <div style={{ fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-light)' }}>Estimated Delivery: </span>
                  <span style={{ fontWeight: 700, color: 'var(--green-primary)' }}>
                    {new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Timeline */}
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
                // Technically current should have history, but just in case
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
                <div key={stage.key} style={{ display: 'flex', gap: 20, marginBottom: index === stages.length - 1 ? 0 : 32, position: 'relative', zIndex: 1, opacity: isPending ? 0.5 : 1 }}>
                  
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
                    <div style={{ fontWeight: 800, color: isCancelStage ? 'var(--accent-red)' : (isCurrent || isCompleted ? 'var(--text-dark)' : 'var(--text-light)'), fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                      {stage.label}
                      {isCurrent && <span style={{ background: 'var(--green-pale)', color: 'var(--green-primary)', padding: '2px 8px', borderRadius: 20, fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase' }}>Current Status</span>}
                    </div>
                    
                    {history && (
                      <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--text-medium)' }}>
                        <Clock size={12} />
                        {new Date(history.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                      </div>
                    )}
                    
                    {history?.note && (
                      <div style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--text-dark)', background: 'var(--off-white)', padding: '8px 12px', borderRadius: 8, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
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
