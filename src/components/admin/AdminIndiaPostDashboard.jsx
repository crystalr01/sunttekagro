import React, { useState, useEffect } from 'react';
import { Truck, Search, CheckCircle2, AlertCircle, RefreshCw, Calculator, ShieldCheck, MapPin, Eye, Printer, ArrowRight, ExternalLink } from 'lucide-react';
import { apiFetch } from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import AdminIndiaPostModal from './AdminIndiaPostModal';

const AdminIndiaPostDashboard = ({ ordersList = [], fetchOrders }) => {
  const { showToast } = useToast();

  // Status & diagnostics
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusData, setStatusData] = useState(null);

  // Pincode Search Tool
  const [pincodeQuery, setPincodeQuery] = useState('416416');
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeResult, setPincodeResult] = useState(null);

  // Tariff Calculator Tool
  const [calcDestPin, setCalcDestPin] = useState('411001'); // Pune default
  const [calcWeight, setCalcWeight] = useState(1000);
  const [calcService, setCalcService] = useState('Speed Post');
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcResult, setCalcResult] = useState(null);

  // Consignment Tracking Tool
  const [trackingQuery, setTrackingQuery] = useState('ET214330125IN');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingResult, setTrackingResult] = useState(null);

  // Modal State for Dispatching
  const [selectedOrderForDispatch, setSelectedOrderForDispatch] = useState(null);

  const fetchIntegrationStatus = async () => {
    try {
      setStatusLoading(true);
      const res = await apiFetch('/india-post/status');
      if (res && res.data) {
        setStatusData(res.data);
      }
    } catch (err) {
      console.warn('Status fetch error:', err);
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrationStatus();
    handleSearchPincode('416416');
  }, []);

  const handleSearchPincode = async (pin) => {
    const p = pin || pincodeQuery;
    if (!p || p.length !== 6) {
      showToast('Please enter a valid 6-digit Indian PIN Code', 'error');
      return;
    }
    try {
      setPincodeLoading(true);
      const res = await apiFetch(`/india-post/pincode/${p}`);
      if (res && res.success) {
        setPincodeResult(res);
      }
    } catch (err) {
      showToast(`Pincode error: ${err.message}`, 'error');
    } finally {
      setPincodeLoading(false);
    }
  };

  const handleCalculateTariff = async () => {
    if (!calcDestPin || calcDestPin.length !== 6) {
      showToast('Please enter a valid 6-digit Destination PIN', 'error');
      return;
    }
    try {
      setCalcLoading(true);
      const res = await apiFetch('/india-post/tariff', {
        method: 'POST',
        body: JSON.stringify({
          destinationPincode: calcDestPin,
          weightGrams: Number(calcWeight) || 1000,
          serviceType: calcService
        })
      });
      if (res?.success && res.data) {
        setCalcResult(res.data);
      }
    } catch (err) {
      showToast(`Tariff error: ${err.message}`, 'error');
    } finally {
      setCalcLoading(false);
    }
  };

  const handleTrackAwb = async (awb) => {
    const q = (awb || trackingQuery || '').trim().toUpperCase();
    if (!q) {
      showToast('Please enter an India Post Consignment Number', 'error');
      return;
    }
    try {
      setTrackingLoading(true);
      const res = await apiFetch(`/india-post/track/${q}`);
      if (res?.success && res.data) {
        setTrackingResult(res.data);
      }
    } catch (err) {
      showToast(`Tracking error: ${err.message}`, 'error');
    } finally {
      setTrackingLoading(false);
    }
  };

  // Filter orders that are either booked with India Post or ready for dispatch
  const indiaPostOrders = ordersList.filter(o => 
    o.courierName?.includes('India Post') || 
    (o.trackingNumber && o.trackingNumber.endsWith('IN'))
  );

  const pendingDispatchOrders = ordersList.filter(o => 
    !o.trackingNumber && 
    (o.status === 'CONFIRMED' || o.status === 'PACKED' || o.status === 'PLACED')
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #7F1D1D 0%, #991B1B 60%, #B91C1C 100%)',
        borderRadius: 18,
        padding: '24px 28px',
        color: '#FFFFFF',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 10px 25px -5px rgba(153, 27, 27, 0.25)',
        flexWrap: 'wrap',
        gap: 16
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.8rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}>
            📮
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 900, margin: 0, color: '#FFF' }}>
                India Post (भारतीय डाक) Logistics Hub
              </h2>
              <span style={{
                background: '#FEF08A',
                color: '#854D0E',
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: 20
              }}>
                SANDBOX ACTIVE
              </span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#FECACA' }}>
              Full CEPT API integration for Speed Post & Business Parcel automated booking, barcode labels, and live tracking.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchIntegrationStatus}
          disabled={statusLoading}
          style={{
            background: 'rgba(255,255,255,0.15)',
            border: '1px solid rgba(255,255,255,0.3)',
            color: '#FFF',
            padding: '8px 16px',
            borderRadius: 10,
            fontSize: '0.8rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <RefreshCw size={14} className={statusLoading ? 'spin' : ''} />
          Check CEPT Connection
        </button>
      </div>

      {/* Configuration & Key Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <div style={{ background: '#FFF', padding: 18, borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Customer ID (Sandbox)</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#991B1B', margin: '4px 0' }}>
            {statusData?.customerId || '9999731486'}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#059669', display: 'flex', alignItems: 'center', gap: 4 }}>
            <CheckCircle2 size={12} /> Registered Merchant
          </div>
        </div>

        <div style={{ background: '#FFF', padding: 18, borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Origin Post Office</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', margin: '4px 0' }}>
            Sangli HPO (416416)
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
            Shop No-7, Sankalp Enclave, Vishrambag
          </div>
        </div>

        <div style={{ background: '#FFF', padding: 18, borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Speed Post Contract</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', margin: '4px 0' }}>
            {statusData?.contractIdSP || '41585456'}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
            Prefix: <strong>ET...IN</strong> (Mod-11 Barcode)
          </div>
        </div>

        <div style={{ background: '#FFF', padding: 18, borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Business Parcel Contract</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', margin: '4px 0' }}>
            {statusData?.contractIdBP || '41367422'}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
            Prefix: <strong>BP...IN</strong> (Heavy Cargo)
          </div>
        </div>
      </div>

      {/* Interactive Utilities: PIN Code Finder & Postage Calculator */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 20 }}>
        
        {/* Pincode & Post Office Verification */}
        <div style={{ background: '#FFF', padding: 20, borderRadius: 16, border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <MapPin size={18} color="#991B1B" />
            <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>PIN Code & Delivery Office Lookup</h3>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 0, marginBottom: 12 }}>
            Verify destination pincode eligibility against CEPT master database.
          </p>

          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <input
              type="text"
              maxLength={6}
              className="form-input"
              value={pincodeQuery}
              onChange={e => setPincodeQuery(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 416416 or 411001"
              style={{ fontSize: '0.9rem', height: 40 }}
            />
            <button
              type="button"
              onClick={() => handleSearchPincode()}
              disabled={pincodeLoading}
              className="btn btn-primary btn-sm"
              style={{ background: '#991B1B', borderColor: '#991B1B', padding: '0 16px', gap: 6 }}
            >
              {pincodeLoading ? <RefreshCw size={14} className="spin" /> : <Search size={14} />} Lookup
            </button>
          </div>

          {pincodeResult && (
            <div style={{ background: '#F8FAFC', padding: 14, borderRadius: 12, border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0F172A' }}>
                  PIN: {pincodeResult.pincode}
                </span>
                <span style={{ fontSize: '0.7rem', background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: 12, fontWeight: 700 }}>
                  Serviceable
                </span>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#334155', lineHeight: 1.5 }}>
                <strong>Primary Delivery Post Office:</strong><br />
                {pincodeResult.primaryDeliveryOffice?.office_name || pincodeResult.offices?.[0]?.officeName || 'General Delivery Post Office'}<br />
                <span style={{ color: '#64748B', fontSize: '0.72rem' }}>
                  Office ID: {pincodeResult.primaryDeliveryOffice?.office_id || '21260024'} • Type: {pincodeResult.primaryDeliveryOffice?.office_type_code || 'SPO'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Live Tariff Calculator */}
        <div style={{ background: '#FFF', padding: 20, borderRadius: 16, border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Calculator size={18} color="#991B1B" />
            <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Postage Rate & Tariff Calculator</h3>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 0, marginBottom: 12 }}>
            Origin: <strong>Sangli (416416)</strong>. Calculate live postage rates under contract billing.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>Destination PIN</label>
              <input
                type="text"
                maxLength={6}
                className="form-input"
                value={calcDestPin}
                onChange={e => setCalcDestPin(e.target.value.replace(/\D/g, ''))}
                style={{ height: 40, padding: '0 12px', fontSize: '0.85rem', boxSizing: 'border-box' }}
                placeholder="6-digit PIN"
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#64748B', marginBottom: 4 }}>Weight (Grams)</label>
              <input
                type="number"
                step={100}
                className="form-input"
                value={calcWeight}
                onChange={e => setCalcWeight(e.target.value)}
                style={{ height: 40, padding: '0 12px', fontSize: '0.85rem', boxSizing: 'border-box' }}
                placeholder="e.g. 1000"
              />
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#64748B', marginBottom: 6 }}>Postal Service</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                onClick={() => setCalcService('Speed Post')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  height: 40,
                  borderRadius: 8,
                  border: calcService === 'Speed Post' ? '2px solid #991B1B' : '1px solid #CBD5E1',
                  background: calcService === 'Speed Post' ? '#FEF2F2' : '#FFFFFF',
                  color: calcService === 'Speed Post' ? '#991B1B' : '#475569',
                  fontWeight: calcService === 'Speed Post' ? 800 : 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>⚡ Speed Post</span>
                <span style={{ fontSize: '0.65rem', background: calcService === 'Speed Post' ? '#FEE2E2' : '#F1F5F9', color: calcService === 'Speed Post' ? '#991B1B' : '#64748B', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>ET</span>
              </button>

              <button
                type="button"
                onClick={() => setCalcService('Business Parcel')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  height: 40,
                  borderRadius: 8,
                  border: calcService === 'Business Parcel' ? '2px solid #991B1B' : '1px solid #CBD5E1',
                  background: calcService === 'Business Parcel' ? '#FEF2F2' : '#FFFFFF',
                  color: calcService === 'Business Parcel' ? '#991B1B' : '#475569',
                  fontWeight: calcService === 'Business Parcel' ? 800 : 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>📦 Business Parcel</span>
                <span style={{ fontSize: '0.65rem', background: calcService === 'Business Parcel' ? '#FEE2E2' : '#F1F5F9', color: calcService === 'Business Parcel' ? '#991B1B' : '#64748B', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>BP</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCalculateTariff}
            disabled={calcLoading}
            className="btn btn-primary btn-sm"
            style={{ width: '100%', background: '#991B1B', borderColor: '#991B1B', height: 40, fontSize: '0.85rem', fontWeight: 700, gap: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {calcLoading ? <RefreshCw size={14} className="spin" /> : <Calculator size={14} />} Calculate Rate
          </button>

          {calcResult && (
            <div style={{ marginTop: 12, background: '#F8FAFC', padding: 12, borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0F172A' }}>{calcService} Rate</div>
                <div style={{ fontSize: '0.7rem', color: '#64748B' }}>Base: ₹{calcResult.baseTariff} + GST: ₹{calcResult.taxAmount}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#991B1B' }}>
                  ₹{calcResult.totalTariff || calcResult.totalPostage}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#059669', fontWeight: 700 }}>
                  Est: {calcResult.estimatedTransitDays ? `${calcResult.estimatedTransitDays} Days` : '3-4 Days'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Consignment Tracker */}
      <div style={{ background: '#FFF', padding: 20, borderRadius: 16, border: '1px solid #E2E8F0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <Truck size={18} color="#991B1B" />
          <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Live Consignment Tracking (CEPT API)</h3>
        </div>

        <div style={{ display: 'flex', gap: 8, maxWidth: 500, marginBottom: 16 }}>
          <input
            type="text"
            className="form-input"
            value={trackingQuery}
            onChange={e => setTrackingQuery(e.target.value.toUpperCase())}
            placeholder="Enter AWB e.g. ET214330125IN"
            style={{ fontSize: '0.9rem', height: 40 }}
          />
          <button
            type="button"
            onClick={() => handleTrackAwb()}
            disabled={trackingLoading}
            className="btn btn-primary btn-sm"
            style={{ background: '#991B1B', borderColor: '#991B1B', padding: '0 20px', gap: 6 }}
          >
            {trackingLoading ? <RefreshCw size={14} className="spin" /> : <Search size={14} />} Track
          </button>
        </div>

        {trackingResult && (
          <div style={{ background: '#F8FAFC', padding: 18, borderRadius: 14, border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: 12, marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <span style={{ fontSize: '0.72rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Consignment Number</span>
                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#0F172A', letterSpacing: '1px' }}>
                  {trackingResult.trackingNumber}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{
                  background: '#ECFDF5',
                  color: '#059669',
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontWeight: 800,
                  fontSize: '0.75rem'
                }}>
                  Status: {trackingResult.deliveryStatus?.toUpperCase()}
                </span>
                <a
                  href={`https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: '0.75rem', color: '#991B1B', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700, textDecoration: 'none' }}
                >
                  India Post Portal <ExternalLink size={12} />
                </a>
              </div>
            </div>

            {/* Timeline */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {trackingResult.events?.map((ev, i) => (
                <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: i === 0 ? '#059669' : '#CBD5E1', marginTop: 4, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B' }}>{ev.event}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                      {ev.office} • {ev.date} {ev.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Orders Ready for India Post Dispatch */}
      <div style={{ background: '#FFF', padding: 22, borderRadius: 16, border: '1px solid #E2E8F0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0F172A' }}>
              Orders Dispatched with India Post ({indiaPostOrders.length})
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
              Consignments booked with CEPT Customer ID 9999731486
            </span>
          </div>
        </div>

        {indiaPostOrders.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #E2E8F0', color: '#64748B', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '10px 14px' }}>Order ID</th>
                  <th style={{ padding: '10px 14px' }}>Consignment AWB</th>
                  <th style={{ padding: '10px 14px' }}>Customer & Destination</th>
                  <th style={{ padding: '10px 14px' }}>Service</th>
                  <th style={{ padding: '10px 14px' }}>Status</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {indiaPostOrders.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid #EEF2F6' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 700 }}>#{order.orderId || order.id}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ fontWeight: 800, color: '#991B1B', fontFamily: 'monospace', letterSpacing: '0.5px' }}>
                        {order.trackingNumber}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 600 }}>{order.shippingAddress?.name || order.user?.name || 'Customer'}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                        {order.shippingAddress?.city}, PIN: {order.shippingAddress?.pincode || order.shippingAddress?.zipcode}
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>{order.courierName || 'Speed Post'}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ background: '#ECFDF5', color: '#059669', padding: '3px 8px', borderRadius: 12, fontSize: '0.72rem', fontWeight: 700 }}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedOrderForDispatch(order)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '6px 10px', fontSize: '0.75rem', gap: 4 }}
                        >
                          <Printer size={13} /> Label
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTrackAwb(order.trackingNumber)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '6px 10px', fontSize: '0.75rem', gap: 4 }}
                        >
                          <Truck size={13} /> Track
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '32px', textAlign: 'center', color: '#94A3B8', fontSize: '0.85rem' }}>
            No orders dispatched with India Post yet. Select an order in Orders Management to book consignment.
          </div>
        )}
      </div>

      {/* Dispatch / Label Modal */}
      {selectedOrderForDispatch && (
        <AdminIndiaPostModal
          order={selectedOrderForDispatch}
          isOpen={!!selectedOrderForDispatch}
          onClose={() => setSelectedOrderForDispatch(null)}
          onBookingSuccess={() => {
            if (fetchOrders) fetchOrders();
          }}
        />
      )}
    </div>
  );
};

export default AdminIndiaPostDashboard;
