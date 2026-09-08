import { Printer, X, ShieldCheck, CheckCircle, MapPin, Phone, Mail } from 'lucide-react';

const OrderInvoiceModal = ({ order, isOpen, onClose }) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceNumber = `INV-${(order.orderId || order.id || 'ORDER').toUpperCase()}`;
  const orderDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const address = order.shippingAddress || {};
  const items = order.items || [];
  const subtotal = Number(address.subtotal || items.reduce((acc, item) => acc + (Number(item.price) * Number(item.quantity)), 0));
  const gstRate = address.gstRate !== undefined ? Number(address.gstRate) : 5;
  const gstAmount = address.gstAmount !== undefined ? Number(address.gstAmount) : (order.gstAmount !== undefined ? Number(order.gstAmount) : 0);
  const deliveryFee = address.deliveryFee !== undefined ? Number(address.deliveryFee) : (order.deliveryFee !== undefined ? Number(order.deliveryFee) : 0);
  const itemCourierCharges = address.itemCourierCharges !== undefined ? Number(address.itemCourierCharges) : 0;
  const baseDeliveryFee = address.baseDeliveryFee !== undefined ? Number(address.baseDeliveryFee) : (deliveryFee - itemCourierCharges > 0 ? (deliveryFee - itemCourierCharges) : 0);
  const handlingFee = address.handlingFee !== undefined ? Number(address.handlingFee) : (order.handlingFee !== undefined ? Number(order.handlingFee) : 0);
  const discountAmount = address.discountAmount !== undefined ? Number(address.discountAmount) : 0;
  const finalTotal = Number(order.totalAmount || (subtotal + gstAmount + deliveryFee + handlingFee - discountAmount));

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2500,
        background: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        overflowY: 'auto'
      }}
      onClick={onClose}
    >
      <div
        className="invoice-modal-content"
        style={{
          background: '#FFFFFF',
          borderRadius: 20,
          maxWidth: 760,
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 24px 48px rgba(0,0,0,0.2)',
          border: '1px solid var(--border-light)',
          position: 'relative'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header Actions (Hide during browser print) */}
        <div
          className="no-print"
          style={{
            padding: '16px 24px',
            background: 'var(--green-pale)',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={20} color="var(--green-primary)" />
            <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-dark)' }}>
              GST Tax Invoice & Order Summary
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={handlePrint}
              style={{
                background: 'var(--green-primary)',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 16px',
                borderRadius: 10,
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 2px 8px rgba(39, 174, 96, 0.25)'
              }}
            >
              <Printer size={16} /> Print / Save PDF
            </button>
            <button
              onClick={onClose}
              style={{
                background: '#FFFFFF',
                border: '1px solid var(--border)',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-medium)'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Invoice Document Sheet */}
        <div style={{ padding: '32px 36px' }} id="printable-invoice">

          {/* Tax Invoice Top Brand Banner */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid var(--green-primary)', paddingBottom: 20, marginBottom: 24 }}>
            <div>
              <img
                src="/logo.png"
                alt="Sunttek Agro"
                style={{ height: 48, objectFit: 'contain', marginBottom: 8 }}
              />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--green-primary)', margin: 0 }}>
                Sunttek Agro Private Limited
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-medium)', margin: '4px 0 0 0', lineHeight: 1.4 }}>
                100 Footi Road, Sangli, Maharashtra - 416416<br />
                <strong>GSTIN:</strong> 27AABCS1429B1Z0 &nbsp;|&nbsp; <strong>FSSAI:</strong> 11521034000123
              </p>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{
                background: 'var(--green-pale)',
                color: 'var(--green-primary)',
                padding: '4px 12px',
                borderRadius: 6,
                fontWeight: 800,
                fontSize: '0.82rem',
                textTransform: 'uppercase',
                display: 'inline-block',
                marginBottom: 8
              }}>
                TAX INVOICE
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-dark)' }}>{invoiceNumber}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-medium)', marginTop: 2 }}>Date: {orderDate}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-medium)' }}>
                Payment: <strong style={{ 
                  color: (order.paymentStatus || '').toUpperCase() === 'PAID' ? 'var(--green-primary)' : 
                         ['CANCELLED', 'FAILED'].includes((order.paymentStatus || '').toUpperCase()) ? '#D32F2F' : '#F57F17' 
                }}>
                  {(order.paymentMethod || 'ONLINE').toUpperCase()} ({order.paymentStatus ? order.paymentStatus.toUpperCase() : ((order.paymentMethod || '').toLowerCase() === 'cod' ? 'PENDING' : 'PENDING')})
                </strong>
              </div>
            </div>
          </div>

          {/* Customer Billed & Shipped Info */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28, background: '#F8FAF8', padding: 16, borderRadius: 12, border: '1px solid #E2EBF0' }}>
            <div>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
                BILLED TO / CUSTOMER DETAILS
              </span>
              <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-dark)', margin: '0 0 4px 0' }}>
                {address.fullName || address.name || order.user?.name || 'Valued Customer'}
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-medium)', margin: 0, lineHeight: 1.4 }}>
                📱 {address.mobile || address.phone || order.user?.phone || 'N/A'}<br />
                ✉️ {address.email || order.user?.email || 'N/A'}
              </p>
            </div>

            <div>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
                DELIVERY ADDRESS
              </span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-dark)', margin: 0, lineHeight: 1.4, fontWeight: 500 }}>
                {address.flatNo ? `${address.flatNo}, ` : ''}{address.street || address.address || ''}<br />
                {address.city ? `${address.city}, ` : ''}{address.state ? `${address.state} - ` : ''}{address.zip || address.pincode || ''}
              </p>
            </div>
          </div>

          {/* Itemized Order Table */}
          <div style={{ overflowX: 'auto', marginBottom: 24 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: 'var(--green-pale)', color: 'var(--green-primary)', borderBottom: '2px solid var(--border)' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 800 }}>#</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 800 }}>Item Description</th>
                  <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 800 }}>Qty</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 800 }}>Price</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 800 }}>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const itemPrice = Number(item.price || 0);
                  const itemQty = Number(item.quantity || 1);
                  const lineTotal = itemPrice * itemQty;
                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '12px', color: 'var(--text-light)' }}>{idx + 1}</td>
                      <td style={{ padding: '12px', fontWeight: 700, color: 'var(--text-dark)' }}>
                        {item.name}
                        {item.variant && <span style={{ fontSize: '0.78rem', color: 'var(--text-medium)', fontWeight: 400, display: 'block' }}>Size: {item.variant.size}</span>}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', fontWeight: 600 }}>{itemQty}</td>
                      <td style={{ padding: '12px', textAlign: 'right', fontWeight: 600 }}>₹{itemPrice.toFixed(2)}</td>
                      <td style={{ padding: '12px', textAlign: 'right', fontWeight: 800, color: 'var(--green-primary)' }}>₹{lineTotal.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Calculation & Summary Footer */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 24, borderTop: '2px dashed var(--border)', paddingTop: 20 }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-light)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
                TAX SUMMARY & BREAKDOWN
              </span>
              {gstRate > 0 && (
                <>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-medium)', margin: '0 0 4px 0' }}>
                    GST ({gstRate}%): ₹{gstAmount > 0 ? gstAmount.toFixed(2) : (finalTotal * gstRate / (100 + gstRate)).toFixed(2)}
                  </p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-medium)', margin: 0 }}>
                    CGST ({(gstRate / 2).toFixed(1)}%): ₹{( (gstAmount > 0 ? gstAmount : (finalTotal * gstRate / (100 + gstRate))) / 2 ).toFixed(2)} &nbsp;|&nbsp; 
                    SGST ({(gstRate / 2).toFixed(1)}%): ₹{( (gstAmount > 0 ? gstAmount : (finalTotal * gstRate / (100 + gstRate))) / 2 ).toFixed(2)}
                  </p>
                </>
              )}
            </div>

            <div style={{ background: '#F8FAF8', padding: 16, borderRadius: 12, border: '1px solid #E2EBF0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-medium)', marginBottom: 6 }}>
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--green-primary)', marginBottom: 6 }}>
                  <span>Discount</span>
                  <span>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              {gstAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-medium)', marginBottom: 6 }}>
                  <span>GST ({gstRate}%)</span>
                  <span>+₹{gstAmount.toFixed(2)}</span>
                </div>
              )}
              {itemCourierCharges > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#C2410C', marginBottom: 6 }}>
                  <span>Item Courier / Freight Charges 🚚</span>
                  <span style={{ fontWeight: 700 }}>+₹{itemCourierCharges.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-medium)', marginBottom: 6 }}>
                <span>Delivery / Shipping Fee</span>
                <span style={{ fontWeight: 700, color: baseDeliveryFee === 0 ? 'var(--green-primary)' : 'var(--text-dark)' }}>
                  {baseDeliveryFee === 0 ? 'FREE 🚚' : `₹${baseDeliveryFee.toFixed(2)}`}
                </span>
              </div>
              {handlingFee > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-medium)', marginBottom: 6 }}>
                  <span>Packaging & Handling</span>
                  <span>+₹{handlingFee.toFixed(2)}</span>
                </div>
              )}
              {order.pointsUsed > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--green-primary)', marginBottom: 6 }}>
                  <span>Points Redeemed</span>
                  <span>-₹{Number(order.pointsUsed).toFixed(2)}</span>
                </div>
              )}
              <div style={{ height: 1, background: 'var(--border-light)', margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-dark)' }}>
                <span>Total Amount Paid</span>
                <span style={{ color: 'var(--green-primary)' }}>₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Official Seal & Legal Notice */}
          <div style={{ marginTop: 32, paddingTop: 16, borderTop: '1px solid var(--border-light)', textAlign: 'center' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', margin: 0 }}>
              This is a computer-generated tax invoice issued by Sunttek Agro Private Limited. No physical signature required.<br />
              Thank you for trusting Sunttek Agro for premium plant care and organic fertilizers! 🌿
            </p>
          </div>

        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-invoice, #printable-invoice * {
            visibility: visible;
          }
          #printable-invoice {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default OrderInvoiceModal;
