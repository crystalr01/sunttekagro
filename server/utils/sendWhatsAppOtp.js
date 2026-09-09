import axios from 'axios';

/**
 * Normalizes phone number into international format (e.g. 919876543210)
 */
export const formatPhoneNumber = (phone) => {
  if (!phone) return '';
  let digits = String(phone).replace(/\D/g, '');

  // If user entered with country code 91 and total 12 digits (e.g. 919175514916)
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits;
  }

  // If user entered 10 digits (standard Indian mobile)
  if (digits.length === 10) {
    return `91${digits}`;
  }

  // If user entered 11 digits starting with 0 (e.g. 09175514916)
  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;
  }

  return digits;
};

/**
 * Dispatches an approved WhatsApp authentication OTP template via Click2API
 * @param {string} phone - Target phone number
 * @param {string|number} otp - 6-digit OTP code
 */
export const sendWhatsAppOtp = async (phone, otp) => {
  const formattedPhone = formatPhoneNumber(phone);
  if (!formattedPhone || formattedPhone.length < 10) {
    throw new Error('Invalid mobile phone number for WhatsApp delivery');
  }

  const apiUrl = process.env.CLICK2API_URL || 'https://crm.click2api.in/api/v1/messages';
  const apiKey = (process.env.CLICK2API_KEY || 'c3ViaGFzaHBhdGlsMjAwOUBnbWFpbC5jb20=').trim();
  const channelId = (process.env.CLICK2API_CHANNEL_ID || '6a9fbc5e2bf1bac6247116b7').trim();
  const templateName = (process.env.CLICK2API_TEMPLATE_NAME || 'login').trim();

  // Clean payload matching official Click2API / Meta Cloud API template specification
  const payload = {
    messaging_product: 'whatsapp',
    channel_id: channelId,
    to: formattedPhone,
    recipient_type: 'individual',
    type: 'template',
    template: {
      language: {
        policy: 'deterministic',
        code: 'en'
      },
      name: templateName,
      components: [
        {
          type: 'body',
          parameters: [
            {
              type: 'text',
              text: String(otp)
            }
          ]
        },
        {
          type: 'button',
          sub_type: 'url',
          index: 0,
          parameters: [
            {
              type: 'text',
              text: String(otp)
            }
          ]
        }
      ]
    }
  };

  const headers = {
    'Content-Type': 'application/json',
    'api-key': apiKey,
    'Authorization': apiKey,
    'channel-id': channelId,
    'channel_id': channelId
  };

  try {
    const targetUrl = channelId ? `${apiUrl}?channel_id=${encodeURIComponent(channelId)}` : apiUrl;
    const response = await axios.post(targetUrl, payload, {
      headers,
      timeout: 10000
    });

    // Verify if gateway returned an error object or failure status
    if (response.data?.error || response.data?.errors || response.data?.status === 'failed' || (response.data?.messages && response.data?.messages[0]?.message_status === 'failed')) {
      const detail = response.data?.error?.message || response.data?.errors?.[0]?.message || response.data?.message || 'Gateway rejected OTP dispatch';
      throw new Error(`OTP not sent: ${detail}`);
    }

    console.log(`[WHATSAPP SUCCESS] Verification message dispatched via Click2API to +${formattedPhone}`);
    return { success: true, data: response.data };
  } catch (error) {
    console.error(`[WHATSAPP ERROR] Failed to dispatch OTP to +${formattedPhone}:`, error.response?.data || error.message);
    const serverErr = error.response?.data?.message || error.response?.data?.error || error.message || '';
    throw new Error(serverErr.startsWith('OTP not sent') ? serverErr : `OTP not sent: ${serverErr || 'WhatsApp gateway error'}`);
  }
};

