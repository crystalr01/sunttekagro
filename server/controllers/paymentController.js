import axios from 'axios';
import prisma from '../config/prisma.js';
import { sendWhatsAppOrderConfirmation } from '../utils/whatsappService.js';

const getCashfreeUrl = () => {
  return process.env.CASHFREE_ENVIRONMENT === 'PROD' || process.env.CASHFREE_ENVIRONMENT === 'PRODUCTION'
    ? 'https://api.cashfree.com/pg'
    : 'https://sandbox.cashfree.com/pg';
};

// @desc    Create Cashfree payment session
// @route   POST /api/payments/create
// @access  Private
export const createPaymentSession = async (req, res, next) => {
  try {
    const { orderId, returnUrl } = req.body;
    
    if (!orderId) {
      res.status(400);
      return next(new Error('Order ID is required'));
    }

    const appId = process.env.CASHFREE_APP_ID;
    const secretKey = process.env.CASHFREE_SECRET_KEY;

    if (!appId || !secretKey || appId.includes('your_') || secretKey.includes('your_')) {
      res.status(400);
      return next(new Error('Cashfree Payment Gateway keys (CASHFREE_APP_ID & CASHFREE_SECRET_KEY) are missing or not set in server .env configuration.'));
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true }
    });

    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    // Format phone number to valid 10 digits required by Cashfree
    let rawPhone = order.user?.phone || order.shippingAddress?.phone || '9999999999';
    let cleanPhone = String(rawPhone).replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      cleanPhone = '9999999999';
    } else if (cleanPhone.length > 10) {
      cleanPhone = cleanPhone.slice(-10);
    }

    const sanitizedOrderId = `order_${String(order.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const sanitizedCustomerId = String(order.userId || order.id).replace(/[^a-zA-Z0-9_-]/g, '');

    const origin = req.headers.origin || req.headers.referer || 'https://sunttekagro.com';
    const baseUrl = returnUrl || `${origin}/checkout`;
    let cleanBaseUrl = baseUrl.split('?')[0];

    // Cashfree production PG strictly enforces https:// on return_url
    if (cleanBaseUrl.startsWith('http://')) {
      cleanBaseUrl = cleanBaseUrl.replace('http://', 'https://');
    }

    const payload = {
      order_id: sanitizedOrderId,
      order_amount: Math.max(1, Number(Number(order.totalAmount).toFixed(2))),
      order_currency: 'INR',
      customer_details: {
        customer_id: sanitizedCustomerId,
        customer_name: order.user?.name || order.shippingAddress?.name || 'Guest Customer',
        customer_email: order.user?.email || order.shippingAddress?.email || 'customer@sunttekagro.com',
        customer_phone: cleanPhone
      },
      order_meta: {
        return_url: `${cleanBaseUrl}?order_id={order_id}&order_status={order_status}`
      }
    };

    console.log(`[CASHFREE] Creating order session for ${sanitizedOrderId} with return_url ${payload.order_meta.return_url}`);

    const response = await axios.post(`${getCashfreeUrl()}/orders`, payload, {
      headers: {
        'x-client-id': appId,
        'x-client-secret': secretKey,
        'x-api-version': '2023-08-01',
        'Content-Type': 'application/json'
      }
    });

    res.status(200).json(response.data);
  } catch (error) {
    const errorDetails = error.response?.data?.message || error.response?.data?.detail || error.message;
    console.error('Cashfree Create Order Error:', error.response?.data || error.message);
    res.status(error.response?.status || 500);
    next(new Error(`Payment gateway error: ${errorDetails}`));
  }
};

// @desc    Verify Cashfree payment status
// @route   POST /api/payments/verify
// @access  Private
export const verifyPayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    
    const appId = process.env.CASHFREE_APP_ID;
    const secretKey = process.env.CASHFREE_SECRET_KEY;

    if (!appId || !secretKey) {
      res.status(400);
      return next(new Error('Cashfree payment keys missing in environment configuration'));
    }

    const sanitizedOrderId = String(orderId).startsWith('order_') ? String(orderId) : `order_${String(orderId).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const rawDbOrderId = String(orderId).replace(/^order_/, '');

    // Call Cashfree to check order status
    const response = await axios.get(`${getCashfreeUrl()}/orders/${sanitizedOrderId}`, {
      headers: {
        'x-client-id': appId,
        'x-client-secret': secretKey,
        'x-api-version': '2023-08-01'
      }
    });

    const orderStatus = response.data.order_status;
    
    // Find the order in our database
    const order = await prisma.order.findFirst({
      where: {
        OR: [
          { id: rawDbOrderId },
          { id: orderId }
        ]
      }
    });

    if (orderStatus === 'PAID') {
      if (order && order.paymentStatus !== 'PAID') {
        try {
          await prisma.$transaction(async (tx) => {
            await tx.order.update({
              where: { id: order.id },
              data: {
                paymentStatus: 'PAID',
                status: 'CONFIRMED'
              }
            });

            // Deduct points used now that online payment is verified
            if (order.userId && order.pointsUsed > 0) {
              await tx.user.update({
                where: { id: order.userId },
                data: { walletPoints: { decrement: order.pointsUsed } }
              });

              await tx.rewardTransaction.create({
                data: {
                  userId: order.userId,
                  orderId: order.id,
                  type: 'REDEEMED',
                  points: order.pointsUsed,
                  description: `Redeemed points on order ${order.orderId}`
                }
              });
            }

            // Award earned points now that payment is confirmed
            if (order.userId && order.pointsEarned > 0) {
              await tx.user.update({
                where: { id: order.userId },
                data: { walletPoints: { increment: order.pointsEarned } }
              });

              await tx.rewardTransaction.create({
                data: {
                  userId: order.userId,
                  orderId: order.id,
                  type: 'EARNED',
                  points: order.pointsEarned,
                  description: `Earned points from order ${order.orderId}`
                }
              });
            }
          });

          // Dispatch WhatsApp Order Confirmation for paid online order (fire-and-forget)
          setImmediate(async () => {
            try {
              const fullOrder = await prisma.order.findUnique({
                where: { id: order.id },
                include: { items: true, user: true }
              });
              const directPhone = req.user?.phone || fullOrder?.user?.phone;
              const result = await sendWhatsAppOrderConfirmation({
                ...(fullOrder || order),
                directPhone
              });
              console.log(`[WHATSAPP PAID ORDER CONFIRMATION] Order #${order.orderId} dispatch result:`, result);
            } catch (err) {
              console.error('[WHATSAPP PAID ORDER CONFIRMATION ERROR]', err.message, err.stack);
            }
          });
        } catch (dbErr) {
          console.warn('DB Order Status Update Note:', dbErr.message);
        }
      }
      res.json({ 
        success: true, 
        orderId: order?.orderId || rawDbOrderId, 
        totalAmount: order?.totalAmount,
        orderTotal: order?.totalAmount,
        order,
        status: orderStatus 
      });
    } else {
      // Payment was cancelled, dropped, or failed
      if (order && order.paymentStatus !== 'PAID' && ['USER_DROPPED', 'CANCELLED', 'FAILED', 'TERMINATED'].includes(orderStatus)) {
        try {
          await prisma.$transaction(async (tx) => {
            await tx.order.update({
              where: { id: order.id },
              data: {
                paymentStatus: orderStatus === 'USER_DROPPED' ? 'CANCELLED' : orderStatus,
                status: 'CANCELLED'
              }
            });

            // Refund points if used
            if (order.userId && order.pointsUsed > 0) {
              await tx.user.update({
                where: { id: order.userId },
                data: { walletPoints: { increment: order.pointsUsed } }
              });

              await tx.rewardTransaction.create({
                data: {
                  userId: order.userId,
                  orderId: order.id,
                  type: 'REFUNDED',
                  points: order.pointsUsed,
                  description: `Refunded points for cancelled order ${order.orderId}`
                }
              });
            }
          });
        } catch (dbErr) {
          console.warn('DB Order Cancel Note:', dbErr.message);
        }
      }
      res.json({ success: false, status: orderStatus });
    }
  } catch (error) {
    const errorDetails = error.response?.data?.message || error.message;
    console.error('Cashfree Verify Payment Error:', error.response?.data || error.message);
    res.status(error.response?.status || 500);
    next(new Error(`Payment verification failed: ${errorDetails}`));
  }
};

// @desc    Explicitly cancel payment/order when user drops or cancels
// @route   POST /api/payments/cancel
// @access  Private
export const cancelPayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      res.status(400);
      return next(new Error('Order ID is required'));
    }

    const rawDbOrderId = String(orderId).replace(/^order_/, '');
    const order = await prisma.order.findFirst({
      where: {
        OR: [
          { id: rawDbOrderId },
          { id: orderId }
        ]
      }
    });

    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    // Only cancel if not already paid
    if (order.paymentStatus !== 'PAID') {
      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: 'CANCELLED',
            status: 'CANCELLED'
          }
        });

        if (order.userId && order.pointsUsed > 0) {
          await tx.user.update({
            where: { id: order.userId },
            data: { walletPoints: { increment: order.pointsUsed } }
          });

          await tx.rewardTransaction.create({
            data: {
              userId: order.userId,
              orderId: order.id,
              type: 'REFUNDED',
              points: order.pointsUsed,
              description: `Refunded points for cancelled payment on order ${order.orderId}`
            }
          });
        }
      });
    }

    res.json({ success: true, message: 'Payment and order cancelled successfully' });
  } catch (error) {
    console.error('Cancel Payment Error:', error);
    res.status(500);
    next(error);
  }
};


