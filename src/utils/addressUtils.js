/**
 * Utility functions for parsing, extracting, and formatting addresses
 * across user checkout, order details, invoices, and India Post logistics.
 */

export const parseAddress = (rawAddress, user = {}) => {
  let addr = {};
  if (typeof rawAddress === 'string') {
    try {
      addr = JSON.parse(rawAddress);
    } catch {
      addr = { street: rawAddress };
    }
  } else if (typeof rawAddress === 'object' && rawAddress !== null) {
    addr = rawAddress;
  }

  const name = addr.fullName || addr.name || user?.name || 'Valued Customer';
  const phone = addr.mobile || addr.phone || user?.phone || '';
  const email = addr.email || user?.email || '';

  const flatNo = String(addr.flatNo || addr.houseNo || addr.building || addr.roomNo || '').trim();
  const street = String(addr.street || addr.addressLine1 || addr.address || addr.road || '').trim();
  const area = String(addr.area || addr.locality || addr.colony || addr.addressLine2 || '').trim();
  const landmark = String(addr.landmark || addr.nearBy || '').trim();
  const city = String(addr.city || addr.district || '').trim();
  const state = String(addr.state || '').trim();
  const pincode = String(addr.pincode || addr.zip || addr.zipcode || addr.postalCode || '').trim();

  // Combine premise and street
  const premiseParts = [flatNo, street, area].filter(Boolean);
  // Avoid duplicate words in premiseParts (e.g. if flatNo is already in street)
  const premiseAndStreet = premiseParts.reduce((acc, part) => {
    if (!acc) return part;
    if (acc.toLowerCase().includes(part.toLowerCase())) return acc;
    return `${acc}, ${part}`;
  }, '');

  const landmarkText = landmark 
    ? (landmark.toLowerCase().startsWith('near') ? landmark : `Near ${landmark}`) 
    : '';

  const addressLine = [premiseAndStreet, landmarkText].filter(Boolean).join(', ') || 'Address not specified';

  const cityStatePin = [
    city,
    state ? (pincode ? `${state} - ${pincode}` : state) : pincode
  ].filter(Boolean).join(', ');

  const fullAddressString = [
    premiseAndStreet,
    landmarkText,
    cityStatePin
  ].filter(Boolean).join(', ');

  return {
    raw: addr,
    name,
    phone,
    email,
    flatNo,
    street,
    area,
    landmark,
    landmarkText,
    city,
    state,
    pincode,
    premiseAndStreet,
    addressLine,
    cityStatePin,
    fullAddressString
  };
};
