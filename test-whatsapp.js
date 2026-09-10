import dotenv from 'dotenv';
dotenv.config();

import { sendWhatsAppWelcome, sendWhatsAppOtp, sendWhatsAppOrderConfirmation } from './server/utils/whatsappService.js';

const phone = process.argv[2] || '9175514916';
const testType = process.argv[3] || 'welcome'; // 'welcome' | 'otp' | 'order'

console.log('==============================================');
console.log(`Testing WhatsApp Delivery via Click2API`);
console.log(`Target Phone : +${phone}`);
console.log(`Test Type    : ${testType}`);
console.log(`Channel ID   : ${process.env.CLICK2API_CHANNEL_ID}`);
console.log('==============================================\n');

async function runTest() {
  try {
    let result;
    if (testType === 'otp') {
      console.log('Sending Test OTP...');
      result = await sendWhatsAppOtp(phone, '123456');
    } else if (testType === 'order') {
      console.log('Sending Test Order Confirmation...');
      result = await sendWhatsAppOrderConfirmation({
        orderId: 'Sunttekagro-99999',
        totalAmount: 1499,
        paymentMethod: 'cod',
        shippingAddress: {
          name: 'Test Customer',
          phone: phone
        },
        items: [
          { name: 'Dr. Green Organic Fertilizer (1L)', quantity: 1 },
          { name: 'Bio Growth Booster (500ml)', quantity: 2 }
        ]
      });
    } else {
      console.log('Sending "newuser" Welcome Template...');
      result = await sendWhatsAppWelcome(phone, 'Rameshwar');
    }

    console.log('\n--- GATEWAY RESPONSE ---');
    console.log(JSON.stringify(result, null, 2));
    if (result?.success) {
      console.log('\n✅ SUCCESS: Message dispatched by Click2API! Check your WhatsApp.');
    } else {
      console.log('\n❌ GATEWAY NOTE:', result?.error || result?.reason);
    }
  } catch (err) {
    console.error('Fatal Test Error:', err);
  }
}

runTest();
