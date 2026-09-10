import axios from 'axios';

/**
 * Formats any phone number into standard international format (e.g. 919876543210)
 */
export const formatPhoneNumber = (phone) => {
  if (!phone) return '';
  let digits = String(phone).replace(/\D/g, '');

  // If user entered with country code 91 and total 12 digits
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits;
  }

  // If user entered standard 10 digits
  if (digits.length === 10) {
    return `91${digits}`;
  }

  // If user entered 11 digits starting with 0
  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;
  }

  return digits;
};

/**
 * Generic helper to dispatch approved WhatsApp templates via Click2API.
 * Safe & non-blocking: never crashes or throws an unhandled error into caller flow.
 */
const sendTemplate = async ({ phone, templateName, parameters = [], buttonParameters = null }) => {
  const formattedPhone = formatPhoneNumber(phone);
  if (!formattedPhone || formattedPhone.length < 10) {
    console.warn(`[WHATSAPP SKIPPED] Invalid phone number provided: "${phone}"`);
    return { success: false, reason: 'invalid_phone' };
  }

  const baseUrl = (process.env.CLICK2API_META_URL || 'https://crm.click2api.in/api/meta').trim();
  const version = (process.env.CLICK2API_META_VERSION || 'v19.0').trim();
  const phoneId = (process.env.CLICK2API_PHONE_NUMBER_ID || '1214054151801162').trim();
  const token = (process.env.CLICK2API_ACCESS_TOKEN || '').trim();

  const components = [];

  // Add body parameters if any
  if (parameters && parameters.length > 0) {
    components.push({
      type: 'body',
      parameters: parameters.map((val) => ({
        type: 'text',
        text: String(val !== undefined && val !== null ? val : '')
      }))
    });
  }

  // Add button parameters if required
  if (buttonParameters && buttonParameters.length > 0) {
    components.push({
      type: 'button',
      sub_type: 'url',
      index: 0,
      parameters: buttonParameters.map((val) => ({
        type: 'text',
        text: String(val)
      }))
    });
  }

  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: formattedPhone,
    type: 'template',
    template: {
      name: templateName,
      language: {
        code: 'en'
      },
      components
    }
  };

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  try {
    const targetUrl = `${baseUrl}/${version}/${phoneId}/messages`;
    console.log(`[WHATSAPP SENDING] Template "${templateName}" to +${formattedPhone}...`);

    const response = await axios.post(targetUrl, payload, { headers, timeout: 10000 });

    if (
      response.data?.error ||
      response.data?.errors ||
      response.data?.status === 'failed' ||
      (response.data?.messages && response.data?.messages[0]?.message_status === 'failed')
    ) {
      const detail =
        response.data?.error?.message ||
        response.data?.errors?.[0]?.message ||
        response.data?.message ||
        'Gateway returned failure status';
      console.error(`[WHATSAPP GATEWAY REJECTED] Template "${templateName}" to +${formattedPhone}: ${detail}`);
      return { success: false, error: detail };
    }

    console.log(`[WHATSAPP SUCCESS] Template "${templateName}" dispatched to +${formattedPhone}:`, response.data);
    return { success: true, data: response.data };
  } catch (error) {
    const serverErr = error.response?.data?.error?.message || error.response?.data?.error || error.response?.data?.message || error.message;
    console.error(`[WHATSAPP FAILED] Template "${templateName}" to +${formattedPhone}:`, serverErr);
    return { success: false, error: serverErr };
  }
};

/**
 * 1. Send OTP for Registration or Order Verification
 * Template: order_otp or login
 * Variable: {{1}} = 6-digit OTP code
 */
export const sendWhatsAppOtp = async (phone, otp, customTemplate = null) => {
  const templateName = (customTemplate || process.env.CLICK2API_ORDER_OTP_TEMPLATE_NAME || process.env.CLICK2API_TEMPLATE_NAME || 'login').trim();
  
  // For standard login/auth templates with a URL button
  return sendTemplate({
    phone,
    templateName,
    parameters: [String(otp)],
    buttonParameters: [String(otp)]
  });
};

/**
 * 2. Send Welcome Message on User Registration
 * Template: newuser (MARKETING/UTILITY) - Approved in Click2API
 * Body: "Hello {{1}}, Welcome to the Sunttek Agro family! 🌾 ..."
 * Variables:
 *   {{1}} = Customer Name / First Name
 */
export const sendWhatsAppWelcome = async (phone, name) => {
  const templateName = (process.env.CLICK2API_WELCOME_TEMPLATE_NAME || 'newuser').trim();
  const firstName = name ? name.trim().split(' ')[0] : 'Valued Customer';

  return sendTemplate({
    phone,
    templateName,
    parameters: [firstName]
  });
};

/**
 * 3. Send Order Confirmation Message on Order Placed
 * Template: order_placed (UTILITY)
 * Variables:
 *   {{1}} = Customer Name
 *   {{2}} = Order ID (e.g. Sunttekagro-48192)
 *   {{3}} = Total Amount in ₹
 *   {{4}} = Items summary (e.g. Dr. Green (1L) x 2, Neem Booster x 1)
 *   {{5}} = Payment Method (e.g. Cash on Delivery or Online Paid)
 *   {{6}} = Tracking URL
 */
export const sendWhatsAppOrderConfirmation = async (order) => {
  if (!order) return;

  const addr = (typeof order.shippingAddress === 'string')
    ? (() => { try { return JSON.parse(order.shippingAddress); } catch(e) { return {}; } })()
    : (order.shippingAddress || {});

  const phone = order.phone || order.directPhone || addr.phone || addr.mobile || addr.contactNumber || order.user?.phone;
  if (!phone) {
    console.warn('[WHATSAPP ORDER] No phone found for order:', order.orderId || order.id);
    return;
  }

  const rawName = addr.name || order.user?.name || 'Customer';
  const customerName = String(rawName).replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40);
  const orderId = String(order.orderId || order.id).replace(/[\r\n\t]+/g, ' ').trim();
  const amount = Number(order.totalAmount || 0).toLocaleString('en-IN');

  // Build clean items summary conforming to Meta Cloud API variable limits (concise & no newlines)
  let itemsSummary = (order.items || [])
    .map((item) => {
      const cleanItemName = String(item.name || '').replace(/[\r\n\t,]+/g, ' ').trim();
      const shortName = cleanItemName.length > 25 ? cleanItemName.slice(0, 22) + '..' : cleanItemName;
      return `${shortName} (x${item.quantity || 1})`;
    })
    .join(', ');

  if (!itemsSummary) itemsSummary = 'Agro Products';
  if (itemsSummary.length > 60) {
    itemsSummary = itemsSummary.slice(0, 57) + '...';
  }

  const isCod = String(order.paymentMethod || '').toLowerCase().includes('cod') || 
                String(order.paymentMethod || '').toLowerCase().includes('cash');
  const paymentMethodLabel = isCod ? 'Cash on Delivery' : 'Online Paid';

  const trackingUrl = 'https://www.sunttekagro.com/account/orders';
  const templateName = (process.env.CLICK2API_ORDER_TEMPLATE_NAME || 'order_placed').trim();

  return sendTemplate({
    phone,
    templateName,
    parameters: [customerName, orderId, amount, itemsSummary, paymentMethodLabel, trackingUrl]
  });
};

/**
 * 4. Send Order Cancelled Alert
 * Template: order_cancelled (UTILITY)
 * Variables:
 *   {{1}} = Customer Name
 *   {{2}} = Order ID
 *   {{3}} = Total Amount in ₹
 *   {{4}} = Support Contact / Link
 */
export const sendWhatsAppOrderCancelled = async (order) => {
  if (!order) return;

  const addr = (typeof order.shippingAddress === 'string')
    ? (() => { try { return JSON.parse(order.shippingAddress); } catch(e) { return {}; } })()
    : (order.shippingAddress || {});

  const phone = order.phone || order.directPhone || addr.phone || addr.mobile || addr.contactNumber || order.user?.phone;
  if (!phone) {
    console.warn('[WHATSAPP CANCEL] No phone found for order:', order.orderId || order.id);
    return;
  }

  const rawName = addr.name || order.user?.name || 'Customer';
  const customerName = String(rawName).replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40);
  const orderId = String(order.orderId || order.id).replace(/[\r\n\t]+/g, ' ').trim();
  const amount = Number(order.totalAmount || 0).toLocaleString('en-IN');
  const supportLink = 'https://www.sunttekagro.com/pages/contacts';
  const templateName = (process.env.CLICK2API_CANCEL_TEMPLATE_NAME || 'order_cancelled').trim();

  return sendTemplate({
    phone,
    templateName,
    parameters: [customerName, orderId, amount, supportLink]
  });
};
