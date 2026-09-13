import React, { useState } from 'react';
import { Printer, X, ShieldCheck, Download, FileText } from 'lucide-react';
import { parseAddress } from '../../utils/addressUtils';

const OrderInvoiceModal = ({ order, isOpen, onClose }) => {
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen || !order) return null;

  const parsedAddress = parseAddress(order.shippingAddress, order.user);
  const address = parsedAddress.raw || {};

  let items = [];
  if (Array.isArray(order.items)) {
    items = order.items;
  } else if (typeof order.items === 'string') {
    try {
      items = JSON.parse(order.items);
    } catch {
      items = [];
    }
  }

  const invoiceNumber = `INV-${(order.orderId || order.id || 'ORDER').toUpperCase()}`;
  const orderDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const subtotal = Number(address.subtotal || items.reduce((acc, item) => acc + (Number(item.price || 0) * Number(item.quantity || 1)), 0));
  const gstRate = address.gstRate !== undefined ? Number(address.gstRate) : 5;
  const gstAmount = address.gstAmount !== undefined ? Number(address.gstAmount) : (order.gstAmount !== undefined ? Number(order.gstAmount) : 0);
  const deliveryFee = address.deliveryFee !== undefined ? Number(address.deliveryFee) : (order.deliveryFee !== undefined ? Number(order.deliveryFee) : 0);
  const itemCourierCharges = address.itemCourierCharges !== undefined ? Number(address.itemCourierCharges) : 0;
  const baseDeliveryFee = address.baseDeliveryFee !== undefined ? Number(address.baseDeliveryFee) : Math.max(0, deliveryFee - itemCourierCharges);
  const handlingFee = address.handlingFee !== undefined ? Number(address.handlingFee) : (order.handlingFee !== undefined ? Number(order.handlingFee) : 0);
  const discountAmount = address.discountAmount !== undefined ? Number(address.discountAmount) : 0;
  const points = Number(order.pointsUsed || 0);
  const finalTotal = Number(order.totalAmount || (subtotal + gstAmount + deliveryFee + handlingFee - discountAmount - points));

  const handleDownloadPDF = async () => {
    const printContent = document.getElementById('printable-invoice');
    if (!printContent) return;

    setIsDownloading(true);
    try {
      const html2canvasModule = await import('html2canvas');
      const html2canvas = html2canvasModule.default || html2canvasModule;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(printContent, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFFFF',
        windowWidth: 800
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'mm', 'a4');
      let pdfWidth = 210;
      let pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      if (pdfHeight > 285 && pdfHeight < 360) {
        const ratio = 280 / pdfHeight;
        pdfWidth = pdfWidth * ratio;
        pdfHeight = 280;
        const xOffset = (210 - pdfWidth) / 2;
        pdf.addImage(imgData, 'JPEG', xOffset, 8, pdfWidth, pdfHeight);
      } else if (pdfHeight > 297) {
        let position = 0;
        const pageHeight = 295;
        let heightLeft = pdfHeight;

        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
          heightLeft -= pageHeight;
        }
      } else {
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      }

      pdf.save(`Tax-Invoice-${(order.orderId || order.id || 'order').replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`);
    } catch (err) {
      console.error('PDF generation error, falling back to print window:', err);
      handlePrint();
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    const printContent = document.getElementById('printable-invoice');
    if (!printContent) {
      window.print();
      return;
    }

    const printWindow = window.open('', '_blank', 'width=850,height=950');
    if (!printWindow) {
      window.print();
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Tax Invoice - ${order.orderId || order.id}</title>
          <style>
            @page { size: A4 portrait; margin: 10mm; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; 
              margin: 0; 
              padding: 0; 
              color: #0F172A; 
              background: #FFF; 
            }
            * { box-sizing: border-box; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 8px 10px; }
            .no-print { display: none !important; }
          </style>
        </head>
        <body>
          <div style="padding: 10px;">
            ${printContent.innerHTML}
          </div>
          <script>
            window.onafterprint = function() {
              window.close();
            };
            window.onload = function() {
              window.focus();
              setTimeout(function() {
                window.print();
              }, 300);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div
      className="invoice-modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100050,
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
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 24px 48px rgba(0,0,0,0.25)',
          border: '1px solid #E2E8F0',
          position: 'relative'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header Actions (Hide during browser print) */}
        <div
          className="no-print"
          style={{
            padding: '14px 20px',
            background: '#F0FDF4',
            borderBottom: '1px solid #DCFCE7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            position: 'sticky',
            top: 0,
            zIndex: 20
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={20} color="#15803D" />
            <span style={{ fontWeight: 800, fontSize: '0.92rem', color: '#166534' }}>
              GST Tax Invoice & Order Summary
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              style={{
                background: '#0284C7',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 14px',
                borderRadius: 8,
                fontWeight: 700,
                fontSize: '0.8rem',
                cursor: isDownloading ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 2px 8px rgba(2, 132, 199, 0.25)',
                transition: 'all 0.15s ease'
              }}
              title="Download official PDF copy directly"
            >
              <Download size={15} /> {isDownloading ? 'Saving PDF...' : 'Download PDF'}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                background: '#15803D',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 14px',
                borderRadius: 8,
                fontWeight: 700,
                fontSize: '0.8rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 2px 8px rgba(21, 128, 61, 0.25)'
              }}
              title="Open Print dialog or Save as PDF"
            >
              <Printer size={15} /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#475569'
              }}
              title="Close invoice"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Invoice Document Sheet */}
        <div style={{ padding: '28px 32px' }} id="printable-invoice">

          {/* Tax Invoice Top Brand Banner */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #166534', paddingBottom: 18, marginBottom: 20, gap: 16 }}>
            <div>
              <img
                src="/logo.png"
                alt="Sunttek Agro"
                style={{ height: 44, objectFit: 'contain', marginBottom: 6 }}
              />
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#166534', margin: 0 }}>
                Sunttek Agro Private Limited
              </h2>
              <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '4px 0 0 0', lineHeight: 1.4 }}>
                100 Footi Road, Sangli, Maharashtra - 416416<br />
                <strong>GSTIN:</strong> 27AABCS1429B1Z0 &nbsp;|&nbsp; <strong>FSSAI:</strong> 11521034000123
              </p>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{
                background: '#DCFCE7',
                color: '#15803D',
                padding: '4px 12px',
                borderRadius: 6,
                fontWeight: 800,
                fontSize: '0.8rem',
                textTransform: 'uppercase',
                display: 'inline-block',
                marginBottom: 6
              }}>
                TAX INVOICE
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F172A' }}>{invoiceNumber}</div>
              <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 2 }}>Date: {orderDate}</div>
              <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                Payment: <strong style={{ 
                  color: (order.paymentStatus || '').toUpperCase() === 'PAID' ? '#15803D' : 
                         ['CANCELLED', 'FAILED'].includes((order.paymentStatus || '').toUpperCase()) ? '#DC2626' : '#D97706' 
                }}>
                  {(order.paymentMethod || 'ONLINE').toUpperCase()} ({order.paymentStatus ? order.paymentStatus.toUpperCase() : ((order.paymentMethod || '').toLowerCase() === 'cod' ? 'PENDING' : 'PENDING')})
                </strong>
              </div>
            </div>
          </div>

          {/* Customer Billed & Shipped Info */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 24, background: '#F8FAFC', padding: 14, borderRadius: 12, border: '1px solid #E2E8F0' }}>
            <div>
              <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 4 }}>
                BILLED TO / CUSTOMER DETAILS
              </span>
              <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0F172A', margin: '0 0 3px 0' }}>
                {parsedAddress.name}
              </p>
              <p style={{ fontSize: '0.78rem', color: '#475569', margin: 0, lineHeight: 1.4 }}>
                {parsedAddress.phone && <span>📱 {parsedAddress.phone}<br /></span>}
                {parsedAddress.email && <span>✉️ {parsedAddress.email}</span>}
              </p>
            </div>

            <div>
              <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 4 }}>
                DELIVERY ADDRESS
              </span>
              <p style={{ fontSize: '0.82rem', color: '#0F172A', margin: 0, lineHeight: 1.45 }}>
                <span style={{ fontWeight: 600 }}>{parsedAddress.premiseAndStreet}</span>
                {parsedAddress.landmarkText && (
                  <span style={{ display: 'block', color: '#64748B', fontStyle: 'italic', fontSize: '0.76rem' }}>
                    {parsedAddress.landmarkText}
                  </span>
                )}
                <span style={{ display: 'block', color: '#475569' }}>
                  {parsedAddress.cityStatePin}
                </span>
              </p>
            </div>
          </div>

          {/* Itemized Order Table */}
          <div style={{ overflowX: 'auto', marginBottom: 20 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ background: '#F1F5F9', color: '#0F172A', borderBottom: '2px solid #CBD5E1' }}>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 800, width: 36 }}>#</th>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 800 }}>Item Description</th>
                  <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 800, width: 60 }}>Qty</th>
                  <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 800, width: 90 }}>Price</th>
                  <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 800, width: 100 }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {items.length > 0 ? (
                  items.map((item, idx) => {
                    const itemPrice = Number(item.price || 0);
                    const itemQty = Number(item.quantity || 1);
                    const isGift = item.isFreeGift || item.name?.includes('[FREE GIFT]') || itemPrice === 0;
                    const lineTotal = isGift ? 0 : itemPrice * itemQty;
                    return (
                      <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '10px 10px', color: '#64748B' }}>{idx + 1}</td>
                        <td style={{ padding: '10px 10px', fontWeight: 600, color: '#0F172A' }}>
                          {item.name || item.title || 'Product Item'}
                          {isGift && (
                            <span style={{ display: 'inline-block', marginLeft: 6, fontSize: '0.68rem', background: '#FEF3C7', color: '#B45309', border: '1px solid #FDE68A', padding: '1px 5px', borderRadius: 3, fontWeight: 800 }}>
                              🎁 FREE GIFT
                            </span>
                          )}
                          {item.variant && (
                            <span style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 400, display: 'block' }}>
                              Size / Option: {item.variant.size || item.variant}
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '10px 10px', textAlign: 'center', fontWeight: 600 }}>{itemQty}</td>
                        <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 600 }}>
                          {isGift ? <span style={{ color: '#059669', fontWeight: 700 }}>FREE (₹0.00)</span> : `₹${itemPrice.toFixed(2)}`}
                        </td>
                        <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 800, color: isGift ? '#059669' : '#166534' }}>
                          {isGift ? '₹0.00' : `₹${lineTotal.toFixed(2)}`}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td style={{ padding: '10px 10px', color: '#64748B' }}>1</td>
                    <td style={{ padding: '10px 10px', fontWeight: 600, color: '#0F172A' }}>
                      {order.itemDescription || order.name || 'Agro Products Order'}
                    </td>
                    <td style={{ padding: '10px 10px', textAlign: 'center', fontWeight: 600 }}>{order.itemsCount || 1}</td>
                    <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 600 }}>₹{Number(order.totalAmount || 0).toFixed(2)}</td>
                    <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 800, color: '#166534' }}>₹{Number(order.totalAmount || 0).toFixed(2)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Calculation & Summary Footer */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, borderTop: '2px dashed #CBD5E1', paddingTop: 16 }}>
            <div>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
                TAX BREAKDOWN & NOTICE
              </span>
              {gstRate > 0 && (
                <div style={{ fontSize: '0.78rem', color: '#475569', lineHeight: 1.5 }}>
                  <p style={{ margin: '0 0 3px 0' }}>
                    GST Applicable ({gstRate}%): ₹{gstAmount > 0 ? gstAmount.toFixed(2) : (finalTotal * gstRate / (100 + gstRate)).toFixed(2)}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.74rem', color: '#64748B' }}>
                    CGST ({(gstRate / 2).toFixed(1)}%): ₹{((gstAmount > 0 ? gstAmount : (finalTotal * gstRate / (100 + gstRate))) / 2).toFixed(2)} &nbsp;|&nbsp; 
                    SGST ({(gstRate / 2).toFixed(1)}%): ₹{((gstAmount > 0 ? gstAmount : (finalTotal * gstRate / (100 + gstRate))) / 2).toFixed(2)}
                  </p>
                </div>
              )}
              <div style={{ marginTop: 12, fontSize: '0.72rem', color: '#94A3B8' }}>
                All prices are in Indian Rupees (INR). Retain this invoice for warranty and order verification.
              </div>
            </div>

            <div style={{ background: '#F8FAFC', padding: 14, borderRadius: 12, border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569', marginBottom: 4 }}>
                <span>Items Subtotal</span>
                <span style={{ fontWeight: 600 }}>₹{subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#166534', marginBottom: 4 }}>
                  <span>Discount</span>
                  <span style={{ fontWeight: 600 }}>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              {itemCourierCharges > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569', marginBottom: 4 }}>
                  <span>Additional Heavy Item Delivery</span>
                  <span style={{ fontWeight: 600 }}>+₹{itemCourierCharges.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569', marginBottom: 4 }}>
                <span>Delivery / Shipping Fee</span>
                <span style={{ fontWeight: 700, color: baseDeliveryFee === 0 ? '#166534' : '#0F172A' }}>
                  {baseDeliveryFee === 0 ? 'FREE 🚚' : `₹${baseDeliveryFee.toFixed(2)}`}
                </span>
              </div>
              {handlingFee > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569', marginBottom: 4 }}>
                  <span>Packaging & Handling</span>
                  <span style={{ fontWeight: 600 }}>+₹{handlingFee.toFixed(2)}</span>
                </div>
              )}
              {points > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#166534', marginBottom: 4 }}>
                  <span>Points Redeemed</span>
                  <span style={{ fontWeight: 600 }}>-₹{points.toFixed(2)}</span>
                </div>
              )}
              <div style={{ height: 1, background: '#CBD5E1', margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>
                <span>Total Amount</span>
                <span style={{ color: '#166534' }}>₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Official Seal & Legal Notice */}
          <div style={{ marginTop: 24, paddingTop: 14, borderTop: '1px solid #E2E8F0', textAlign: 'center' }}>
            <p style={{ fontSize: '0.72rem', color: '#64748B', margin: 0 }}>
              This is an authorized computer-generated GST tax invoice issued by Sunttek Agro Private Limited. No physical signature is required.<br />
              Thank you for ordering with Sunttek Agro! 🌿
            </p>
          </div>

        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .invoice-modal-overlay {
            padding: 8px !important;
          }
          .invoice-modal-content {
            max-height: 96vh !important;
            border-radius: 14px !important;
          }
          #printable-invoice {
            padding: 16px 14px !important;
          }
        }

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
