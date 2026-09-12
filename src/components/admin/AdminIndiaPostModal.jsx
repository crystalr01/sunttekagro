import React, { useState, useEffect } from 'react';
import { X, Truck, ShieldCheck, CheckCircle2, AlertCircle, Printer, Download, ArrowRight, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const AdminIndiaPostModal = ({ order, isOpen, onClose, onBookingSuccess }) => {
  const { showToast } = useToast();

  const [activeView, setActiveView] = useState('book'); // 'book' | 'label'
  const [serviceType, setServiceType] = useState('Speed Post');
  const [weightGrams, setWeightGrams] = useState(500);
  const [dimensions, setDimensions] = useState({ length: 20, width: 15, height: 10 });
  const [contentDescription, setContentDescription] = useState('Agriculture Products / Fertilizer');

  const [pincodeValidating, setPincodeValidating] = useState(false);
  const [officeDetails, setOfficeDetails] = useState(null);

  const [tariffLoading, setTariffLoading] = useState(false);
  const [tariffResult, setTariffResult] = useState(null);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  const [labelData, setLabelData] = useState(null);
  const [labelLoading, setLabelLoading] = useState(false);

  // Derive order details
  const shipping = order?.shippingAddress || {};
  const destinationPincode = shipping.pincode || shipping.postalCode || shipping.zipcode || '416416';
  const customerName = order?.user?.name || shipping.fullName || shipping.name || 'Valued Customer';
  const customerPhone = order?.user?.phone || shipping.phone || '9999999999';
  const customerCity = shipping.city || 'Sangli';
  const customerState = shipping.state || 'Maharashtra';
  const customerAddress = [shipping.addressLine1 || shipping.street, shipping.addressLine2].filter(Boolean).join(', ') || 'Customer Delivery Address';

  // Initialize weights based on items
  useEffect(() => {
    if (order?.items?.length) {
      const estimatedGrams = Math.max(500, order.items.reduce((acc, item) => acc + (item.quantity * 500), 0));
      setWeightGrams(estimatedGrams);
    }
  }, [order]);

  // If order already has tracking number, allow viewing label directly
  useEffect(() => {
    if (isOpen) {
      if (order?.trackingNumber && (order?.courierName?.includes('India Post') || order.trackingNumber.endsWith('IN'))) {
        const cleanService = order.courierName?.includes('Business') ? 'Business Parcel' : 'Speed Post';
        setServiceType(cleanService);
        setBookingResult({
          consignmentNumber: order.trackingNumber,
          serviceType: cleanService,
          orderNumber: order.orderId || order.id
        });
        setActiveView('label');
        fetchLabel(order.trackingNumber);
      } else {
        setActiveView('book');
        setBookingResult(null);
        setLabelData(null);
      }
    }
  }, [isOpen, order]);

  // Validate destination pincode
  useEffect(() => {
    if (destinationPincode && destinationPincode.length === 6) {
      validateDestinationPincode(destinationPincode);
      fetchTariff(destinationPincode, weightGrams, serviceType);
    }
  }, [destinationPincode, serviceType]);

  const validateDestinationPincode = async (pin) => {
    try {
      setPincodeValidating(true);
      const res = await apiFetch(`/india-post/pincode/${pin}`);
      if (res && res.valid) {
        setOfficeDetails(res.primaryDeliveryOffice || res.offices?.[0] || null);
      }
    } catch (err) {
      console.warn('Pincode check error:', err);
    } finally {
      setPincodeValidating(false);
    }
  };

  const fetchTariff = async (pin, weight, service) => {
    try {
      setTariffLoading(true);
      const res = await apiFetch('/india-post/tariff', {
        method: 'POST',
        body: JSON.stringify({
          destinationPincode: pin,
          weightGrams: weight,
          serviceType: service,
          length: dimensions.length,
          width: dimensions.width,
          height: dimensions.height,
          isCod: order?.paymentMethod === 'COD',
          codAmount: order?.paymentMethod === 'COD' ? order?.totalAmount : 0
        })
      });
      if (res?.success && res.data) {
        setTariffResult(res.data);
      }
    } catch (err) {
      console.warn('Tariff calculate error:', err);
    } finally {
      setTariffLoading(false);
    }
  };

  const handleWeightChange = (newWeight) => {
    const val = Number(newWeight) || 500;
    setWeightGrams(val);
    fetchTariff(destinationPincode, val, serviceType);
  };

  const handleBookConsignment = async () => {
    try {
      setBookingLoading(true);
      const res = await apiFetch('/india-post/book', {
        method: 'POST',
        body: JSON.stringify({
          orderId: order.id || order.orderId,
          orderNumber: order.orderId || order.id,
          serviceType,
          weightGrams,
          length: dimensions.length,
          width: dimensions.width,
          height: dimensions.height,
          contentDescription,
          receiver: {
            name: customerName,
            address1: customerAddress,
            city: customerCity,
            state: customerState,
            pincode: destinationPincode,
            mobile: customerPhone
          },
          isCod: order?.paymentMethod === 'COD',
          codAmount: order?.paymentMethod === 'COD' ? order?.totalAmount : 0
        })
      });

      if (res?.success && res.data) {
        setBookingResult(res.data);
        showToast(`Consignment booked! AWB: ${res.data.consignmentNumber}`, 'cart');
        if (onBookingSuccess) {
          onBookingSuccess(res.data);
        }
        // Automatically fetch label and switch to label view
        await fetchLabel(res.data.consignmentNumber);
        setActiveView('label');
      } else {
        throw new Error(res?.message || 'Booking failed');
      }
    } catch (err) {
      showToast(`Booking error: ${err.message}`, 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const fetchLabel = async (awb) => {
    try {
      setLabelLoading(true);
      const res = await apiFetch('/india-post/label', {
        method: 'POST',
        body: JSON.stringify({
          orderId: order.id || order.orderId,
          consignmentNumber: awb,
          serviceType,
          receiver: {
            name: customerName,
            address1: customerAddress,
            city: customerCity,
            state: customerState,
            pincode: destinationPincode,
            mobile: customerPhone
          }
        })
      });
      if (res?.success && res.data) {
        setLabelData(res.data);
      }
    } catch (err) {
      console.warn('Failed to load shipping label:', err);
    } finally {
      setLabelLoading(false);
    }
  };

  const handlePrintLabel = () => {
    const printArea = document.getElementById('india-post-printable-label');
    if (!printArea) return;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>India Post Shipping Label - ${bookingResult?.consignmentNumber || order.trackingNumber}</title>
          <style>
            @page { size: A6 portrait; margin: 8mm; }
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; color: #111; }
            .label-card { border: 2px solid #000; padding: 12px; max-width: 420px; margin: 0 auto; box-sizing: border-box; }
            .header-bar { display: flex; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 8px; }
            .logo-text { font-size: 16px; font-weight: 900; letter-spacing: 0.5px; color: #991B1B; }
            .service-title { font-size: 14px; font-weight: 800; text-transform: uppercase; }
            .barcode-box { text-align: center; margin: 12px 0; padding: 6px; background: #fff; border: 1px dashed #666; }
            .barcode-lines { font-family: monospace; font-size: 24px; letter-spacing: 4px; font-weight: bold; }
            .barcode-number { font-size: 13px; font-weight: 800; letter-spacing: 2px; margin-top: 4px; }
            .grid-2 { display: flex; gap: 12px; margin-bottom: 8px; }
            .address-box { flex: 1; border: 1px solid #999; padding: 8px; border-radius: 4px; font-size: 11px; line-height: 1.4; }
            .box-title { font-weight: 800; font-size: 11px; text-transform: uppercase; border-bottom: 1px solid #ccc; padding-bottom: 2px; margin-bottom: 4px; }
            .meta-table { width: 100%; border-collapse: collapse; font-size: 10px; margin-top: 8px; }
            .meta-table td { border: 1px solid #ccc; padding: 4px; }
            .meta-label { font-weight: 700; background: #f3f3f3; width: 40%; }
            .cod-banner { background: #000; color: #fff; text-align: center; padding: 6px; font-weight: 900; font-size: 13px; margin-top: 8px; }
          </style>
        </head>
        <body>
          <div class="label-card">
            ${printArea.innerHTML}
          </div>
          <script>
            window.onload = function() { window.print(); window.close(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (!isOpen || !order) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(15, 23, 42, 0.7)',
      backdropFilter: 'blur(4px)',
      zIndex: 10000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16
    }}>
      <div style={{
        background: '#FFFFFF',
        borderRadius: 20,
        width: '100%',
        maxWidth: 780,
        maxHeight: '92vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        border: '1px solid #E2E8F0'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '16px 24px',
          background: 'linear-gradient(135deg, #7F1D1D 0%, #991B1B 50%, #B91C1C 100%)',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 10px rgba(0,0,0,0.15)'
            }}>
              <span style={{ fontSize: '1.3rem' }}>📮</span>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#FFF' }}>
                  India Post Logistics Dispatch
                </h3>
                <span style={{
                  background: 'rgba(255,255,255,0.2)',
                  color: '#FEF08A',
                  fontSize: '0.7rem',
                  padding: '2px 8px',
                  borderRadius: 20,
                  fontWeight: 700
                }}>
                  Sandbox ID: 9999731486
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#FECACA' }}>
                Order #{order.orderId || order.id} • Customer: {customerName}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {bookingResult?.consignmentNumber && (
              <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 3 }}>
                <button
                  type="button"
                  onClick={() => setActiveView('book')}
                  style={{
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: activeView === 'book' ? '#FFF' : 'transparent',
                    color: activeView === 'book' ? '#991B1B' : '#FFF'
                  }}
                >
                  Booking Details
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('label')}
                  style={{
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: activeView === 'label' ? '#FFF' : 'transparent',
                    color: activeView === 'label' ? '#991B1B' : '#FFF'
                  }}
                >
                  A6 Shipping Label
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFF',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1, background: '#F8FAFC' }}>
          {activeView === 'book' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              
              {/* Existing Booking Banner if booked */}
              {bookingResult?.consignmentNumber && (
                <div style={{
                  background: '#ECFDF5',
                  border: '1.5px solid #10B981',
                  borderRadius: 14,
                  padding: '14px 18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: '0 4px 12px rgba(16,185,129,0.08)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <CheckCircle2 size={24} color="#059669" />
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#065F46', fontWeight: 700, textTransform: 'uppercase' }}>
                        Consignment Already Booked & Shipped
                      </div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#047857', letterSpacing: '1px' }}>
                        {bookingResult.consignmentNumber}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('label')}
                    className="btn btn-primary btn-sm"
                    style={{ background: '#059669', borderColor: '#059669', padding: '8px 16px', gap: 6 }}
                  >
                    <Printer size={15} /> View / Print Label
                  </button>
                </div>
              )}

              {/* Origin & Destination Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                {/* Origin Office */}
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: 14,
                  padding: 16,
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#991B1B', textTransform: 'uppercase' }}>
                      Origin Post Office (Sangli)
                    </span>
                    <span style={{ fontSize: '0.75rem', background: '#FEE2E2', color: '#991B1B', padding: '2px 8px', borderRadius: 12, fontWeight: 700 }}>
                      PIN: 416416
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B', marginBottom: 2 }}>
                    Sunttek Agriculture Products
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', lineHeight: 1.4 }}>
                    Shop No-7, Sankalp Enclave, 100ft Road, Vishrambag, Sangli - 416416, MH
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: 6 }}>
                    Direct Contract Dispatch: HPO Sangli
                  </div>
                </div>

                {/* Destination Delivery Office */}
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: 14,
                  padding: 16,
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#0369A1', textTransform: 'uppercase' }}>
                      Delivery Destination
                    </span>
                    <span style={{ fontSize: '0.75rem', background: '#E0F2FE', color: '#0284C7', padding: '2px 8px', borderRadius: 12, fontWeight: 700 }}>
                      PIN: {destinationPincode}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B', marginBottom: 2 }}>
                    {customerName} ({customerPhone})
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', lineHeight: 1.4 }}>
                    {customerAddress}, {customerCity}, {customerState} - {destinationPincode}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#0284C7', marginTop: 6, fontWeight: 600 }}>
                    {pincodeValidating ? 'Checking delivery office...' : officeDetails ? `Delivering PO: ${officeDetails.office_name || officeDetails.officeName || 'Verified'}` : 'Direct India Post Delivery'}
                  </div>
                </div>
              </div>

              {/* Service & Parcel Parameters */}
              <div style={{
                background: '#FFFFFF',
                borderRadius: 14,
                padding: 18,
                border: '1px solid #E2E8F0',
                display: 'flex',
                flexDirection: 'column',
                gap: 14
              }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Truck size={16} color="#991B1B" /> Consignment Configuration
                </div>

                {/* Service Type Selection */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 6 }}>
                    Select India Post Service
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <button
                      type="button"
                      onClick={() => setServiceType('Speed Post')}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: serviceType === 'Speed Post' ? '2px solid #991B1B' : '1px solid #CBD5E1',
                        background: serviceType === 'Speed Post' ? '#FEF2F2' : '#FFF',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#991B1B' }}>Speed Post (Express)</span>
                        <span style={{ fontSize: '0.65rem', background: '#FEE2E2', color: '#991B1B', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>Prefix: ET</span>
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Fastest domestic delivery (2-4 business days). Contract ID: 41585456</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setServiceType('Business Parcel')}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: serviceType === 'Business Parcel' ? '2px solid #991B1B' : '1px solid #CBD5E1',
                        background: serviceType === 'Business Parcel' ? '#FEF2F2' : '#FFF',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#991B1B' }}>Business Parcel (Economy)</span>
                        <span style={{ fontSize: '0.65rem', background: '#FEE2E2', color: '#991B1B', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>Prefix: BP</span>
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Cost-effective for heavy packages (3-6 business days). Contract ID: 41367422</div>
                    </button>
                  </div>
                </div>

                {/* Weight and Dimensions Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                      Weight (in Grams)
                    </label>
                    <input
                      type="number"
                      className="form-input"
                      value={weightGrams}
                      onChange={(e) => handleWeightChange(e.target.value)}
                      min={100}
                      step={50}
                      style={{ fontSize: '0.85rem', height: 38 }}
                    />
                    <span style={{ fontSize: '0.7rem', color: '#94A3B8' }}>≈ {(weightGrams / 1000).toFixed(2)} kg</span>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                      Length (cm)
                    </label>
                    <input
                      type="number"
                      className="form-input"
                      value={dimensions.length}
                      onChange={(e) => setDimensions({ ...dimensions, length: Number(e.target.value) || 20 })}
                      min={10}
                      style={{ fontSize: '0.85rem', height: 38 }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                      Width (cm)
                    </label>
                    <input
                      type="number"
                      className="form-input"
                      value={dimensions.width}
                      onChange={(e) => setDimensions({ ...dimensions, width: Number(e.target.value) || 15 })}
                      min={10}
                      style={{ fontSize: '0.85rem', height: 38 }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      className="form-input"
                      value={dimensions.height}
                      onChange={(e) => setDimensions({ ...dimensions, height: Number(e.target.value) || 10 })}
                      min={5}
                      style={{ fontSize: '0.85rem', height: 38 }}
                    />
                  </div>
                </div>

                {/* Content description */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                    Content Description (India Post Declaration)
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={contentDescription}
                    onChange={(e) => setContentDescription(e.target.value)}
                    placeholder="e.g. Organic plant fertilizer and nutrient bottles"
                    style={{ fontSize: '0.85rem', height: 38 }}
                  />
                </div>
              </div>

              {/* Live Tariff Calculator Breakdown Card */}
              <div style={{
                background: '#FFFFFF',
                borderRadius: 14,
                padding: 16,
                border: '1px solid #E2E8F0'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#334155' }}>
                    Postage Tariff Breakdown (Billed under Contract)
                  </div>
                  {tariffLoading && (
                    <span style={{ fontSize: '0.72rem', color: '#991B1B', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <RefreshCw size={12} className="spin" /> Calculating...
                    </span>
                  )}
                </div>

                {tariffResult ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, background: '#F8FAFC', padding: 12, borderRadius: 10 }}>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Base Tariff</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1E293B' }}>₹{tariffResult.baseTariff || tariffResult.postageTariff || 45}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>GST (18%)</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1E293B' }}>₹{tariffResult.taxAmount || 8.1}</div>
                    </div>
                    {order?.paymentMethod === 'COD' && (
                      <div>
                        <div style={{ fontSize: '0.7rem', color: '#64748B' }}>COD Collection Fee</div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#D97706' }}>₹{tariffResult.codCharges || 50}</div>
                      </div>
                    )}
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Est. Transit Time</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>
                        {tariffResult.estimatedTransitDays ? `${tariffResult.estimatedTransitDays} Days` : '3-4 Days'}
                      </div>
                    </div>
                    <div style={{ borderLeft: '1px solid #CBD5E1', paddingLeft: 10 }}>
                      <div style={{ fontSize: '0.7rem', color: '#991B1B', fontWeight: 700 }}>Total Postage</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#991B1B' }}>
                        ₹{tariffResult.totalTariff || tariffResult.totalPostage || 53.1}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Calculating postage rates for {destinationPincode}...</div>
                )}
              </div>
            </div>
          ) : (
            /* Shipping Label View */
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0F172A' }}>
                  A6 Barcoded Domestic Shipping Label
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={handlePrintLabel}
                    className="btn btn-primary btn-sm"
                    style={{ background: '#991B1B', borderColor: '#991B1B', padding: '8px 18px', gap: 6 }}
                  >
                    <Printer size={16} /> Print Official Label
                  </button>
                </div>
              </div>

              {/* Rendered Label Box (Also captured for printing) */}
              <div
                id="india-post-printable-label"
                style={{
                  background: '#FFFFFF',
                  width: '100%',
                  maxWidth: 420,
                  border: '2px solid #000000',
                  borderRadius: 6,
                  padding: 16,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
                  color: '#000000',
                  fontFamily: 'Arial, sans-serif'
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #000', paddingBottom: 8, marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#991B1B', letterSpacing: '0.5px' }}>
                      INDIA POST / भारतीय डाक
                    </div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#000' }}>
                      DEPARTMENT OF POSTS • GOVT OF INDIA
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 900, textTransform: 'uppercase' }}>
                      {bookingResult?.serviceType || serviceType}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: '#555' }}>
                      CONTRACT: {serviceType.includes('Business') ? '41367422' : '41585456'}
                    </div>
                  </div>
                </div>

                {/* Barcode representation */}
                <div style={{
                  border: '1.5px dashed #444',
                  padding: '10px 8px',
                  textAlign: 'center',
                  background: '#FAFAFA',
                  margin: '10px 0'
                }}>
                  {/* Visual Barcode Bars representation */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-end',
                    height: 52,
                    gap: 2,
                    overflow: 'hidden'
                  }}>
                    {Array.from({ length: 48 }).map((_, i) => (
                      <div
                        key={i}
                        style={{
                          width: (i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1.5),
                          height: '100%',
                          background: '#000'
                        }}
                      />
                    ))}
                  </div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 900, letterSpacing: '3px', marginTop: 6, fontFamily: 'monospace' }}>
                    {bookingResult?.consignmentNumber || order.trackingNumber || 'ET214330125IN'}
                  </div>
                </div>

                {/* To & From Addresses */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10, margin: '10px 0' }}>
                  {/* Delivery Address (Large & Prominent) */}
                  <div style={{ border: '2px solid #000', padding: 10, borderRadius: 4, background: '#FFF' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', borderBottom: '1px solid #DDD', paddingBottom: 2, marginBottom: 4 }}>
                      DELIVER TO / प्रेषिती:
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 900, margin: '2px 0' }}>
                      {customerName}
                    </div>
                    <div style={{ fontSize: '0.82rem', lineHeight: 1.35 }}>
                      {customerAddress}<br />
                      {customerCity}, {customerState}
                    </div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 900, marginTop: 4, letterSpacing: '1px', background: '#000', color: '#FFF', display: 'inline-block', padding: '2px 8px', borderRadius: 2 }}>
                      PIN: {destinationPincode}
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, marginTop: 4 }}>
                      Mobile: {customerPhone}
                    </div>
                  </div>

                  {/* Return To (From Address) */}
                  <div style={{ border: '1px solid #888', padding: 8, borderRadius: 4, background: '#F9F9F9', fontSize: '0.75rem' }}>
                    <div style={{ fontWeight: 800, textTransform: 'uppercase', color: '#555', marginBottom: 2 }}>
                      RETURN TO IF UNDELIVERED / प्रेषक:
                    </div>
                    <div style={{ fontWeight: 800 }}>Sunttek Agriculture Products</div>
                    <div>Shop No-7, Sankalp Enclave, 100ft Road, Vishrambag</div>
                    <div>Sangli, Maharashtra - <strong>416416</strong></div>
                    <div>Customer Care: +91 9372219396</div>
                  </div>
                </div>

                {/* Metadata Details */}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', marginTop: 8 }}>
                  <tbody>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 4, background: '#F3F4F6', fontWeight: 700, width: '35%' }}>Order Reference</td>
                      <td style={{ border: '1px solid #CCC', padding: 4, fontWeight: 700 }}>#{order.orderId || order.id}</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 4, background: '#F3F4F6', fontWeight: 700 }}>Gross Weight</td>
                      <td style={{ border: '1px solid #CCC', padding: 4 }}>{weightGrams} grams ({(weightGrams / 1000).toFixed(2)} kg)</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 4, background: '#F3F4F6', fontWeight: 700 }}>Dimensions</td>
                      <td style={{ border: '1px solid #CCC', padding: 4 }}>{dimensions.length} × {dimensions.width} × {dimensions.height} cm</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 4, background: '#F3F4F6', fontWeight: 700 }}>Booking Hub</td>
                      <td style={{ border: '1px solid #CCC', padding: 4 }}>SANGLI HPO (416416)</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 4, background: '#F3F4F6', fontWeight: 700 }}>Customer ID</td>
                      <td style={{ border: '1px solid #CCC', padding: 4 }}>9999731486 (Contract Billed)</td>
                    </tr>
                  </tbody>
                </table>

                {/* COD Banner if applicable */}
                {order.paymentMethod === 'COD' && (
                  <div style={{
                    background: '#000000',
                    color: '#FFFFFF',
                    textAlign: 'center',
                    padding: '8px',
                    fontWeight: 900,
                    fontSize: '0.95rem',
                    letterSpacing: '1px',
                    marginTop: 10
                  }}>
                    CASH ON DELIVERY (COD): ₹{order.totalAmount}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div style={{
          padding: '16px 24px',
          background: '#FFFFFF',
          borderTop: '1px solid #E2E8F0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
            Powered by <strong>CEPT India Post API</strong> (Customer ID: 9999731486)
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary btn-sm"
              style={{ padding: '8px 16px', fontSize: '0.8rem' }}
            >
              Close
            </button>

            {activeView === 'book' && !bookingResult?.consignmentNumber && (
              <button
                type="button"
                onClick={handleBookConsignment}
                disabled={bookingLoading}
                className="btn btn-primary btn-sm"
                style={{
                  padding: '8px 20px',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  background: '#991B1B',
                  borderColor: '#991B1B',
                  gap: 8
                }}
              >
                {bookingLoading ? (
                  <>
                    <RefreshCw size={15} className="spin" /> Booking Consignment...
                  </>
                ) : (
                  <>
                    Confirm & Dispatch via India Post <ArrowRight size={15} />
                  </>
                )}
              </button>
            )}

            {bookingResult?.consignmentNumber && activeView === 'book' && (
              <button
                type="button"
                onClick={() => setActiveView('label')}
                className="btn btn-primary btn-sm"
                style={{ background: '#991B1B', borderColor: '#991B1B', padding: '8px 18px', gap: 6 }}
              >
                <Printer size={15} /> Print Label
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminIndiaPostModal;
