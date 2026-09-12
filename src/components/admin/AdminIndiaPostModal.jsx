import React, { useState, useEffect } from 'react';
import { X, Truck, ShieldCheck, CheckCircle2, AlertCircle, Printer, Download, ArrowRight, RefreshCw, Edit3, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { apiFetch } from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { parseAddress } from '../../utils/addressUtils';

const AdminIndiaPostModal = ({ order, isOpen, onClose, onBookingSuccess }) => {
  const { showToast } = useToast();

  const [activeView, setActiveView] = useState('book'); // 'book' | 'label'
  const [serviceType, setServiceType] = useState('Speed Post');
  const [weightGrams, setWeightGrams] = useState(500);
  const [dimensions, setDimensions] = useState({ length: 20, width: 15, height: 10 });
  const [contentDescription, setContentDescription] = useState('Agriculture Products / Fertilizer');

  // Recipient / Destination Address State (editable to correct customer mistakes)
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [receiverAddress, setReceiverAddress] = useState('');
  const [receiverLandmark, setReceiverLandmark] = useState('');
  const [receiverCity, setReceiverCity] = useState('');
  const [receiverState, setReceiverState] = useState('');
  const [receiverPincode, setReceiverPincode] = useState('416416');
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  const [pincodeValidating, setPincodeValidating] = useState(false);
  const [officeDetails, setOfficeDetails] = useState(null);

  const [tariffLoading, setTariffLoading] = useState(false);
  const [tariffResult, setTariffResult] = useState(null);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  const [labelData, setLabelData] = useState(null);
  const [labelLoading, setLabelLoading] = useState(false);
  const [copiedAwb, setCopiedAwb] = useState(false);
  const [showRebookForm, setShowRebookForm] = useState(false);

  // Initialize and synchronize address details from order
  useEffect(() => {
    if (order && isOpen) {
      const parsed = parseAddress(order.shippingAddress, order.user);
      setReceiverName(parsed.name);
      setReceiverPhone(parsed.phone);
      setReceiverAddress(parsed.premiseAndStreet || parsed.addressLine || 'Customer Delivery Address');
      setReceiverLandmark(parsed.landmark || '');
      setReceiverCity(parsed.city || 'Sangli');
      setReceiverState(parsed.state || 'Maharashtra');
      setReceiverPincode(parsed.pincode || '416416');
      setIsEditingAddress(false);
      setShowRebookForm(false);
    }
  }, [order, isOpen]);

  // Initialize weights based on items
  useEffect(() => {
    if (order?.items?.length) {
      const estimatedGrams = Math.max(500, order.items.reduce((acc, item) => acc + (item.quantity * 500), 0));
      setWeightGrams(estimatedGrams);
    }
  }, [order]);

  // If order already has tracking number, allow viewing label directly
  useEffect(() => {
    if (isOpen && order) {
      if (order.trackingNumber && (order.courierName?.includes('India Post') || order.trackingNumber.endsWith('IN'))) {
        const cleanService = order.courierName?.includes('Business') ? 'Business Parcel' : 'Speed Post';
        setServiceType(cleanService);
        setBookingResult({
          consignmentNumber: order.trackingNumber,
          serviceType: cleanService,
          orderNumber: order.orderId || order.id
        });
        setActiveView('label');
        fetchLabel(order.trackingNumber, cleanService);
      } else {
        setActiveView('book');
        setBookingResult(null);
        setLabelData(null);
      }
    }
  }, [isOpen, order]);

  // Validate destination pincode when pincode changes
  useEffect(() => {
    if (receiverPincode && receiverPincode.length === 6) {
      validateDestinationPincode(receiverPincode);
    }
  }, [receiverPincode]);

  // Debounced live tariff calculation whenever destination, weight, service, or dimensions change
  useEffect(() => {
    if (receiverPincode && receiverPincode.length === 6) {
      const timer = setTimeout(() => {
        fetchTariff(receiverPincode, weightGrams, serviceType, dimensions);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [receiverPincode, weightGrams, serviceType, dimensions.length, dimensions.width, dimensions.height]);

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

  const fetchTariff = async (pin, weight, service, dims = dimensions) => {
    try {
      setTariffLoading(true);
      const res = await apiFetch('/india-post/tariff', {
        method: 'POST',
        body: JSON.stringify({
          destinationPincode: pin,
          weightGrams: Number(weight) || 500,
          serviceType: service,
          length: Number(dims.length) || 20,
          width: Number(dims.width) || 15,
          height: Number(dims.height) || 10,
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
    const val = newWeight === '' ? '' : Math.max(0, Number(newWeight));
    setWeightGrams(val);
  };

  const getFullReceiverAddressLine = () => {
    const parts = [receiverAddress];
    if (receiverLandmark) {
      const lm = receiverLandmark.toLowerCase().startsWith('near') ? receiverLandmark : `Near ${receiverLandmark}`;
      parts.push(lm);
    }
    return parts.filter(Boolean).join(', ');
  };

  const handleBookConsignment = async () => {
    try {
      setBookingLoading(true);
      const fullAddr = getFullReceiverAddressLine();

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
            name: receiverName,
            address1: fullAddr,
            city: receiverCity,
            state: receiverState,
            pincode: receiverPincode,
            mobile: receiverPhone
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
        await fetchLabel(res.data.consignmentNumber, serviceType);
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

  const fetchLabel = async (awb, forcedService) => {
    try {
      setLabelLoading(true);
      const activeService = forcedService || serviceType;
      const fullAddr = getFullReceiverAddressLine();

      const res = await apiFetch('/india-post/label', {
        method: 'POST',
        body: JSON.stringify({
          orderId: order.id || order.orderId,
          consignmentNumber: awb,
          serviceType: activeService,
          receiver: {
            name: receiverName,
            address1: fullAddr,
            city: receiverCity,
            state: receiverState,
            pincode: receiverPincode,
            mobile: receiverPhone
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
            @page { size: A6 portrait; margin: 6mm; }
            * { box-sizing: border-box; }
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; color: #000; background: #FFF; }
            .label-card { border: 2.5px solid #000; padding: 10px 12px; width: 100%; max-width: 400px; margin: 0 auto; box-sizing: border-box; }
            .header-bar { display: flex; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 8px; }
            .logo-text { font-size: 15px; font-weight: 900; letter-spacing: 0.5px; color: #991B1B; }
            .service-title { font-size: 13px; font-weight: 800; text-transform: uppercase; }
            .barcode-box { text-align: center; margin: 8px 0; padding: 6px; background: #fff; border: 1.5px dashed #444; }
            .barcode-number { font-size: 15px; font-weight: 900; letter-spacing: 3px; font-family: monospace; margin-top: 4px; }
            .address-box { border: 1.5px solid #000; padding: 8px 10px; border-radius: 4px; font-size: 11px; line-height: 1.35; margin-bottom: 8px; }
            .pin-badge { font-size: 14px; font-weight: 900; background: #000; color: #FFF; display: inline-block; padding: 2px 8px; border-radius: 3px; margin: 4px 0; }
            .return-box { border: 1px solid #777; padding: 6px 8px; border-radius: 4px; background: #F9F9F9; font-size: 10px; line-height: 1.3; margin-bottom: 8px; }
            .meta-table { width: 100%; border-collapse: collapse; font-size: 9.5px; margin-top: 6px; }
            .meta-table td { border: 1px solid #CCC; padding: 3px 5px; }
            .meta-label { font-weight: 700; background: #F3F4F6; width: 36%; }
            .cod-banner { background: #000; color: #FFF; text-align: center; padding: 6px; font-weight: 900; font-size: 13px; margin-top: 6px; }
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

  const fullDestinationAddress = getFullReceiverAddressLine();
  const isAlreadyBooked = Boolean(bookingResult?.consignmentNumber || order.trackingNumber);
  const activeConsignmentNumber = bookingResult?.consignmentNumber || order.trackingNumber || 'ET214345554IN';

  return (
    <div className="ip-modal-overlay">
      <div className="ip-modal-container">
        {/* Modal Header */}
        <div className="ip-modal-header">
          <div className="ip-modal-header-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
                flexShrink: 0
              }}>
                <span style={{ fontSize: '1.2rem' }}>📮</span>
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#FFF', letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>
                    India Post Logistics Dispatch
                  </h3>
                  <span style={{
                    background: 'rgba(254, 240, 138, 0.2)',
                    color: '#FEF08A',
                    border: '1px solid rgba(254, 240, 138, 0.35)',
                    fontSize: '0.68rem',
                    padding: '1px 7px',
                    borderRadius: 12,
                    fontWeight: 700,
                    whiteSpace: 'nowrap'
                  }}>
                    Sandbox: 9999731486
                  </span>
                </div>
                <p style={{ margin: '2px 0 0', fontSize: '0.74rem', color: '#FECACA', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  Order #{order.orderId || order.id} • Customer: {receiverName}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              {/* Desktop View Switcher Tabs */}
              <div className="ip-tabs-desktop" style={{ background: 'rgba(0,0,0,0.25)', borderRadius: 10, padding: 3 }}>
                <button
                  type="button"
                  onClick={() => setActiveView('book')}
                  style={{
                    border: 'none',
                    padding: '6px 14px',
                    borderRadius: 8,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: activeView === 'book' ? '#FFF' : 'transparent',
                    color: activeView === 'book' ? '#991B1B' : '#FFF',
                    transition: 'all 0.15s'
                  }}
                >
                  Booking Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('label');
                    if (activeConsignmentNumber) {
                      fetchLabel(activeConsignmentNumber, serviceType);
                    }
                  }}
                  style={{
                    border: 'none',
                    padding: '6px 14px',
                    borderRadius: 8,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: activeView === 'label' ? '#FFF' : 'transparent',
                    color: activeView === 'label' ? '#991B1B' : '#FFF',
                    transition: 'all 0.15s'
                  }}
                >
                  A6 Shipping Label
                </button>
              </div>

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
                  cursor: 'pointer',
                  flexShrink: 0
                }}
                title="Close modal"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Mobile View Switcher Tabs (cleanly below header on small screens) */}
          <div className="ip-tabs-mobile" style={{ marginTop: 10, background: 'rgba(0,0,0,0.25)', borderRadius: 10, padding: 3 }}>
            <button
              type="button"
              onClick={() => setActiveView('book')}
              style={{
                flex: 1,
                border: 'none',
                padding: '8px 6px',
                borderRadius: 8,
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: activeView === 'book' ? '#FFF' : 'transparent',
                color: activeView === 'book' ? '#991B1B' : '#FFF',
                textAlign: 'center',
                transition: 'all 0.15s'
              }}
            >
              Booking Details
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('label');
                if (activeConsignmentNumber) {
                  fetchLabel(activeConsignmentNumber, serviceType);
                }
              }}
              style={{
                flex: 1,
                border: 'none',
                padding: '8px 6px',
                borderRadius: 8,
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: activeView === 'label' ? '#FFF' : 'transparent',
                color: activeView === 'label' ? '#991B1B' : '#FFF',
                textAlign: 'center',
                transition: 'all 0.15s'
              }}
            >
              A6 Shipping Label
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="ip-modal-body" style={{ padding: '18px 24px', overflowY: 'auto', flex: 1, background: '#F8FAFC' }}>
          {activeView === 'book' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              
              {/* Consignment Already Booked Banner */}
              {isAlreadyBooked && (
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
                    <CheckCircle2 size={26} color="#059669" />
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#065F46', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Consignment Already Booked & Shipped
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                        <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#047857', letterSpacing: '1px' }}>
                          {activeConsignmentNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(activeConsignmentNumber);
                            setCopiedAwb(true);
                            showToast('Tracking AWB copied!', 'cart');
                            setTimeout(() => setCopiedAwb(false), 2000);
                          }}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '2px 8px', fontSize: '0.7rem', gap: 4, height: 26 }}
                          title="Copy tracking number"
                        >
                          {copiedAwb ? <Check size={12} color="#059669" /> : <Copy size={12} />}
                          {copiedAwb ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('label');
                      fetchLabel(activeConsignmentNumber, serviceType);
                    }}
                    className="btn btn-primary btn-sm"
                    style={{ background: '#059669', borderColor: '#059669', padding: '9px 18px', gap: 6, fontWeight: 700 }}
                  >
                    <Printer size={16} /> View / Print Label
                  </button>
                </div>
              )}

              {/* Origin & Destination Cards */}
              <div className="ip-grid-origin-dest" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                {/* Origin Office */}
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: 14,
                  padding: 16,
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#991B1B', textTransform: 'uppercase' }}>
                      Origin Post Office (Sangli)
                    </span>
                    <span style={{ fontSize: '0.72rem', background: '#FEE2E2', color: '#991B1B', padding: '2px 8px', borderRadius: 12, fontWeight: 800 }}>
                      PIN: 416416
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B', marginBottom: 2 }}>
                    Sunttek Agriculture Products
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#64748B', lineHeight: 1.4 }}>
                    Shop No-7, Sankalp Enclave, 100ft Road, Vishrambag, Sangli - 416416, Maharashtra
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
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0369A1', textTransform: 'uppercase' }}>
                        Delivery Destination
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: '0.72rem', background: '#E0F2FE', color: '#0284C7', padding: '2px 8px', borderRadius: 12, fontWeight: 800 }}>
                          PIN: {receiverPincode}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsEditingAddress(!isEditingAddress)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#0284C7',
                            cursor: 'pointer',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '2px 4px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 3
                          }}
                          title="Edit or correct recipient address"
                        >
                          <Edit3 size={12} /> {isEditingAddress ? 'Close' : 'Edit'}
                        </button>
                      </div>
                    </div>

                    {/* Form to edit address if toggled */}
                    {isEditingAddress ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6, background: '#F8FAFC', padding: 10, borderRadius: 8, border: '1px solid #CBD5E1' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <div>
                            <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>Name</label>
                            <input
                              type="text"
                              className="form-input"
                              value={receiverName}
                              onChange={(e) => setReceiverName(e.target.value)}
                              style={{ fontSize: '0.75rem', height: 30 }}
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>Phone</label>
                            <input
                              type="text"
                              className="form-input"
                              value={receiverPhone}
                              onChange={(e) => setReceiverPhone(e.target.value)}
                              style={{ fontSize: '0.75rem', height: 30 }}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>Full Premise & Street Address</label>
                          <input
                            type="text"
                            className="form-input"
                            value={receiverAddress}
                            onChange={(e) => setReceiverAddress(e.target.value)}
                            placeholder="Flat/House No, Colony, Street"
                            style={{ fontSize: '0.75rem', height: 30 }}
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                          <div>
                            <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>Landmark</label>
                            <input
                              type="text"
                              className="form-input"
                              value={receiverLandmark}
                              onChange={(e) => setReceiverLandmark(e.target.value)}
                              placeholder="Near..."
                              style={{ fontSize: '0.75rem', height: 30 }}
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>City / District</label>
                            <input
                              type="text"
                              className="form-input"
                              value={receiverCity}
                              onChange={(e) => setReceiverCity(e.target.value)}
                              style={{ fontSize: '0.75rem', height: 30 }}
                            />
                          </div>
                          <div>
                            <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>PIN Code</label>
                            <input
                              type="text"
                              className="form-input"
                              value={receiverPincode}
                              onChange={(e) => setReceiverPincode(e.target.value)}
                              maxLength={6}
                              style={{ fontSize: '0.75rem', height: 30 }}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>State</label>
                          <input
                            type="text"
                            className="form-input"
                            value={receiverState}
                            onChange={(e) => setReceiverState(e.target.value)}
                            style={{ fontSize: '0.75rem', height: 30 }}
                          />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 4 }}>
                          <button
                            type="button"
                            onClick={() => setIsEditingAddress(false)}
                            className="btn btn-primary btn-sm"
                            style={{ padding: '4px 12px', fontSize: '0.72rem', background: '#0284C7', borderColor: '#0284C7' }}
                          >
                            Done Editing
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B', marginBottom: 2 }}>
                          {receiverName} {receiverPhone ? `(${receiverPhone})` : ''}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#475569', lineHeight: 1.45 }}>
                          <div>{receiverAddress}</div>
                          {receiverLandmark && (
                            <div style={{ color: '#64748B', fontStyle: 'italic', fontSize: '0.73rem' }}>
                              {receiverLandmark.toLowerCase().startsWith('near') ? receiverLandmark : `Near ${receiverLandmark}`}
                            </div>
                          )}
                          <div style={{ fontWeight: 600, color: '#334155' }}>
                            {receiverCity}, {receiverState} - <strong>{receiverPincode}</strong>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div style={{ fontSize: '0.72rem', color: '#0284C7', marginTop: 8, fontWeight: 600 }}>
                    {pincodeValidating 
                      ? 'Checking India Post delivery office...' 
                      : officeDetails 
                        ? `Delivering PO: ${officeDetails.office_name || officeDetails.officeName || 'Main Delivery PO'} (${receiverPincode})` 
                        : `Direct Delivery to PIN ${receiverPincode}`}
                  </div>
                </div>
              </div>

              {/* IF ALREADY BOOKED: Show clean Dispatched Consignment Overview instead of duplicate active booking inputs */}
              {isAlreadyBooked && !showRebookForm ? (
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: 14,
                  padding: 16,
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Truck size={16} color="#059669" /> Dispatched Consignment Specifications
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRebookForm(true)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#64748B',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4
                      }}
                    >
                      Need to Re-dispatch? <ChevronDown size={14} />
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, background: '#F8FAFC', padding: 12, borderRadius: 10 }}>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Service Booked</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#991B1B' }}>
                        {serviceType} ({serviceType.includes('Business') ? 'Prefix: BP' : 'Prefix: ET'})
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Contract ID</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B' }}>
                        {serviceType.includes('Business') ? '41367422' : '41585456'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Package Weight</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B' }}>
                        {weightGrams}g ({(weightGrams / 1000).toFixed(2)} kg)
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Dimensions</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B' }}>
                        {dimensions.length} × {dimensions.width} × {dimensions.height} cm
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Content Description</div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1E293B' }}>
                        {contentDescription}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Consignment Booking Configuration (Shown when not yet booked or re-booking is expanded) */
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: 14,
                  padding: 16,
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Truck size={16} color="#991B1B" /> Consignment Configuration
                    </div>
                    {isAlreadyBooked && (
                      <button
                        type="button"
                        onClick={() => setShowRebookForm(false)}
                        style={{ background: 'none', border: 'none', color: '#64748B', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        Hide <ChevronUp size={14} />
                      </button>
                    )}
                  </div>

                  {/* Service Type Selection */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 6 }}>
                      Select India Post Service
                    </label>
                    <div className="ip-grid-service-type" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <button
                        type="button"
                        onClick={() => setServiceType('Speed Post')}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 10,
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
                        <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Fastest domestic delivery (2-4 days). Contract ID: 41585456</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setServiceType('Business Parcel')}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 10,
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
                        <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Cost-effective for heavy parcels (3-6 days). Contract ID: 41367422</div>
                      </button>
                    </div>
                  </div>

                  {/* Weight and Dimensions Grid */}
                  <div className="ip-grid-dimensions" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                        Weight (Grams)
                      </label>
                      <input
                        type="number"
                        className="form-input"
                        value={weightGrams}
                        onChange={(e) => handleWeightChange(e.target.value)}
                        min={100}
                        step={50}
                        style={{ fontSize: '0.82rem', height: 36 }}
                      />
                      <span style={{ fontSize: '0.68rem', color: '#94A3B8' }}>≈ {(weightGrams / 1000).toFixed(2)} kg</span>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                        Length (cm)
                      </label>
                      <input
                        type="number"
                        className="form-input"
                        value={dimensions.length}
                        onChange={(e) => setDimensions(prev => ({ ...prev, length: Number(e.target.value) || 0 }))}
                        min={1}
                        style={{ fontSize: '0.82rem', height: 36 }}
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
                        onChange={(e) => setDimensions(prev => ({ ...prev, width: Number(e.target.value) || 0 }))}
                        min={1}
                        style={{ fontSize: '0.82rem', height: 36 }}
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
                        onChange={(e) => setDimensions(prev => ({ ...prev, height: Number(e.target.value) || 0 }))}
                        min={1}
                        style={{ fontSize: '0.82rem', height: 36 }}
                      />
                    </div>
                  </div>

                  {/* Content declaration */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                      Content Description (Postal Customs Declaration)
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      value={contentDescription}
                      onChange={(e) => setContentDescription(e.target.value)}
                      placeholder="e.g. Organic plant fertilizer and agriculture products"
                      style={{ fontSize: '0.82rem', height: 36 }}
                    />
                  </div>

                  {/* Live Tariff Calculator Breakdown Card */}
                  <div style={{
                    background: '#F8FAFC',
                    borderRadius: 12,
                    padding: 12,
                    border: '1px solid #E2E8F0'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#334155' }}>
                        Postage Tariff Breakdown (Billed under Contract)
                      </div>
                      {tariffLoading && (
                        <span style={{ fontSize: '0.7rem', color: '#991B1B', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <RefreshCw size={11} className="spin" /> Calculating...
                        </span>
                      )}
                    </div>

                    {tariffResult ? (
                      <div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8, background: '#FFF', padding: 10, borderRadius: 8, border: '1px solid #CBD5E1' }}>
                          <div>
                            <div style={{ fontSize: '0.68rem', color: '#64748B' }}>Base Tariff</div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1E293B' }}>
                              ₹{Number(tariffResult.baseTariff ?? tariffResult.postageTariff ?? 0).toLocaleString('en-IN')}
                            </div>
                          </div>
                          <div>
                            <div style={{ fontSize: '0.68rem', color: '#64748B' }}>GST (18%)</div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1E293B' }}>
                              ₹{Number(tariffResult.taxAmount ?? tariffResult.totalTax ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                          </div>
                          {order?.paymentMethod === 'COD' && (
                            <div>
                              <div style={{ fontSize: '0.68rem', color: '#64748B' }}>COD Fee</div>
                              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#D97706' }}>
                                ₹{Number(tariffResult.codCharges ?? tariffResult.codFee ?? 0).toLocaleString('en-IN')}
                              </div>
                            </div>
                          )}
                          <div>
                            <div style={{ fontSize: '0.68rem', color: '#64748B' }}>Est. Transit</div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#059669' }}>
                              {tariffResult.estimatedTransitDays ? `${tariffResult.estimatedTransitDays} Days` : '2-4 Days'}
                            </div>
                          </div>
                          <div style={{ borderLeft: '1px solid #CBD5E1', paddingLeft: 8 }}>
                            <div style={{ fontSize: '0.68rem', color: '#991B1B', fontWeight: 700 }}>Total Postage</div>
                            <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#991B1B' }}>
                              ₹{Number(tariffResult.totalTariff ?? tariffResult.finalAmount ?? tariffResult.totalPostage ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                          </div>
                        </div>

                        {tariffResult.chargeableWeight && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, fontSize: '0.7rem', color: '#64748B', padding: '0 4px', flexWrap: 'wrap', gap: 4 }}>
                            <span>
                              Chargeable Weight: <strong>{(tariffResult.chargeableWeight / 1000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} kg</strong>
                              {tariffResult.volumetricWeight > tariffResult.weight && (
                                <span style={{ color: '#D97706', marginLeft: 4 }}>
                                  (Volumetric {(tariffResult.volumetricWeight / 1000).toFixed(2)} kg exceeds physical {(tariffResult.weight / 1000).toFixed(2)} kg)
                                </span>
                              )}
                            </span>
                            <span style={{ color: '#059669', fontWeight: 600 }}>
                              ✓ Live Contract Rate
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>Calculating postage rates for {receiverPincode}...</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Shipping Label View (A6 Label Card optimized to fit comfortably on screen) */
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
                maxWidth: 390,
                padding: '0 2px'
              }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1E293B', display: 'flex', alignItems: 'center', gap: 6 }}>
                  🏷️ Official A6 Shipping Label Preview
                </span>
                <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>
                  A6 Portrait (105 × 148 mm)
                </span>
              </div>

              {/* Rendered A6 Label Card */}
              <div
                id="india-post-printable-label"
                style={{
                  background: '#FFFFFF',
                  width: '100%',
                  maxWidth: 390,
                  border: '2.5px solid #000000',
                  borderRadius: 4,
                  padding: '12px 14px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  color: '#000000',
                  fontFamily: 'Arial, sans-serif'
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #000', paddingBottom: 6, marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: '1rem', fontWeight: 900, color: '#991B1B', letterSpacing: '0.5px' }}>
                      INDIA POST / भारतीय डाक
                    </div>
                    <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#000' }}>
                      DEPARTMENT OF POSTS • GOVT OF INDIA
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 900, textTransform: 'uppercase' }}>
                      {bookingResult?.serviceType || serviceType}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: '#555', fontWeight: 600 }}>
                      CONTRACT: {serviceType.includes('Business') ? '41367422' : '41585456'}
                    </div>
                  </div>
                </div>

                {/* Barcode section */}
                <div style={{
                  border: '1.5px dashed #444',
                  padding: '8px 6px',
                  textAlign: 'center',
                  background: '#FAFAFA',
                  margin: '8px 0'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-end',
                    height: 42,
                    gap: 2,
                    overflow: 'hidden'
                  }}>
                    {Array.from({ length: 46 }).map((_, i) => (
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
                  <div style={{ fontSize: '1.1rem', fontWeight: 900, letterSpacing: '3px', marginTop: 4, fontFamily: 'monospace' }}>
                    {activeConsignmentNumber}
                  </div>
                </div>

                {/* Delivery Address (DELIVER TO / प्रेषिती) */}
                <div style={{ border: '2px solid #000', padding: 8, borderRadius: 3, background: '#FFF', margin: '8px 0' }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', borderBottom: '1px solid #DDD', paddingBottom: 2, marginBottom: 4 }}>
                    DELIVER TO / प्रेषिती:
                  </div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 900, margin: '1px 0' }}>
                    {receiverName}
                  </div>
                  <div style={{ fontSize: '0.78rem', lineHeight: 1.35, color: '#111' }}>
                    <div>{receiverAddress}</div>
                    {receiverLandmark && (
                      <div style={{ fontStyle: 'italic', fontSize: '0.74rem' }}>
                        {receiverLandmark.toLowerCase().startsWith('near') ? receiverLandmark : `Near ${receiverLandmark}`}
                      </div>
                    )}
                    <div>{receiverCity}, {receiverState}</div>
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 900, marginTop: 4, letterSpacing: '1px', background: '#000', color: '#FFF', display: 'inline-block', padding: '2px 8px', borderRadius: 2 }}>
                    PIN: {receiverPincode}
                  </div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, marginTop: 4 }}>
                    Mobile: {receiverPhone}
                  </div>
                </div>

                {/* Return To (From Address) */}
                <div style={{ border: '1px solid #777', padding: 6, borderRadius: 3, background: '#F9F9F9', fontSize: '0.72rem', lineHeight: 1.3 }}>
                  <div style={{ fontWeight: 800, textTransform: 'uppercase', color: '#555', marginBottom: 2 }}>
                    RETURN TO IF UNDELIVERED / प्रेषक:
                  </div>
                  <div style={{ fontWeight: 800 }}>Sunttek Agriculture Products</div>
                  <div>Shop No-7, Sankalp Enclave, 100ft Road, Vishrambag</div>
                  <div>Sangli, Maharashtra - <strong>416416</strong></div>
                  <div>Customer Care / Helpline: +91 9372219396</div>
                </div>

                {/* Metadata Details Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.68rem', marginTop: 6 }}>
                  <tbody>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 3, background: '#F3F4F6', fontWeight: 700, width: '36%' }}>Order Reference</td>
                      <td style={{ border: '1px solid #CCC', padding: 3, fontWeight: 700 }}>#{order.orderId || order.id}</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 3, background: '#F3F4F6', fontWeight: 700 }}>Gross Weight</td>
                      <td style={{ border: '1px solid #CCC', padding: 3 }}>{weightGrams} grams ({(weightGrams / 1000).toFixed(2)} kg)</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 3, background: '#F3F4F6', fontWeight: 700 }}>Dimensions</td>
                      <td style={{ border: '1px solid #CCC', padding: 3 }}>{dimensions.length} × {dimensions.width} × {dimensions.height} cm</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 3, background: '#F3F4F6', fontWeight: 700 }}>Booking Hub</td>
                      <td style={{ border: '1px solid #CCC', padding: 3 }}>SANGLI HPO (416416)</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #CCC', padding: 3, background: '#F3F4F6', fontWeight: 700 }}>Customer ID</td>
                      <td style={{ border: '1px solid #CCC', padding: 3 }}>9999731486 (Contract Billed)</td>
                    </tr>
                  </tbody>
                </table>

                {/* COD Banner if applicable */}
                {order.paymentMethod === 'COD' && (
                  <div style={{
                    background: '#000000',
                    color: '#FFFFFF',
                    textAlign: 'center',
                    padding: '6px',
                    fontWeight: 900,
                    fontSize: '0.88rem',
                    letterSpacing: '1px',
                    marginTop: 8
                  }}>
                    CASH ON DELIVERY (COD): ₹{order.totalAmount}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Sticky Footer */}
        <div className="ip-modal-footer" style={{
          padding: '14px 24px',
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
              style={{ padding: '8px 18px', fontSize: '0.8rem' }}
            >
              Close
            </button>

            {/* Label view print action in footer */}
            {activeView === 'label' && (
              <button
                type="button"
                onClick={handlePrintLabel}
                className="btn btn-primary btn-sm"
                style={{
                  background: '#991B1B',
                  borderColor: '#991B1B',
                  padding: '8px 22px',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  gap: 6
                }}
              >
                <Printer size={15} /> Print Official Label
              </button>
            )}

            {/* Booking view action buttons */}
            {activeView === 'book' && !isAlreadyBooked && (
              <button
                type="button"
                onClick={handleBookConsignment}
                disabled={bookingLoading}
                className="btn btn-primary btn-sm"
                style={{
                  padding: '8px 22px',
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

            {activeView === 'book' && isAlreadyBooked && (
              <button
                type="button"
                onClick={() => {
                  setActiveView('label');
                  fetchLabel(activeConsignmentNumber, serviceType);
                }}
                className="btn btn-primary btn-sm"
                style={{ background: '#059669', borderColor: '#059669', padding: '8px 20px', gap: 6, fontWeight: 700 }}
              >
                <Printer size={15} /> View & Print Label
              </button>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .ip-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.75);
          backdrop-filter: blur(5px);
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .ip-modal-container {
          background: #FFFFFF;
          border-radius: 20px;
          width: 100%;
          max-width: 780px;
          max-height: 92vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.3);
          border: 1px solid #E2E8F0;
        }
        .ip-modal-header {
          padding: 14px 20px;
          background: linear-gradient(135deg, #7F1D1D 0%, #991B1B 50%, #B91C1C 100%);
          color: #FFFFFF;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .ip-modal-header-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }
        .ip-tabs-desktop { display: flex; }
        .ip-tabs-mobile { display: none; }

        @media (max-width: 640px) {
          .ip-modal-overlay {
            padding: 8px !important;
            align-items: flex-end !important;
          }
          .ip-modal-container {
            max-height: 96vh !important;
            border-radius: 16px !important;
            max-width: 100% !important;
          }
          .ip-modal-header {
            padding: 12px 14px !important;
          }
          .ip-tabs-desktop {
            display: none !important;
          }
          .ip-tabs-mobile {
            display: flex !important;
          }
          .ip-modal-body {
            padding: 12px 14px !important;
          }
          .ip-modal-footer {
            padding: 12px 14px !important;
            flex-direction: column !important;
            gap: 10px !important;
            align-items: stretch !important;
          }
          .ip-modal-footer > div:last-child {
            display: flex;
            width: 100%;
            gap: 8px;
          }
          .ip-modal-footer > div:last-child button {
            flex: 1;
            justify-content: center;
            padding: 10px 12px !important;
          }
          .ip-grid-origin-dest {
            grid-template-columns: 1fr !important;
          }
          .ip-grid-service-type {
            grid-template-columns: 1fr !important;
          }
          .ip-grid-dimensions {
            grid-template-columns: 1fr 1fr !important;
          }
          #india-post-printable-label {
            max-width: 100% !important;
            padding: 10px 10px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminIndiaPostModal;
