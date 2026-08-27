import axios from 'axios';
import prisma from '../config/prisma.js';

const getCashfreeUrl = () => {
  return process.env.CASHFREE_ENVIRONMENT === 'PROD' 
    ? 'https://api.cashfree.com/pg'
    : 'https://sandbox.cashfree.com/pg';
};

// @desc    Create Cashfree payment session
// @route   POST /api/payments/create
// @access  Private
export const createPaymentSession = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true }
    });

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const payload = {
      order_id: `order_${order.id}`,
      order_amount: order.totalAmount,
      order_currency: 'INR',
      customer_details: {
        customer_id: order.userId || 'guest',
        customer_name: order.user?.name || 'Guest User',
        customer_email: order.user?.email || 'guest@example.com',
        customer_phone: order.user?.phone || '9999999999'
      }
    };

    const response = await axios.post(`${getCashfreeUrl()}/orders`, payload, {
      headers: {
        'x-client-id': process.env.CASHFREE_APP_ID,
        'x-client-secret': process.env.CASHFREE_SECRET_KEY,
        'x-api-version': '2023-08-01',
        'Content-Type': 'application/json'
      }
    });

    res.status(200).json(response.data);
  } catch (error) {
    console.error('Cashfree Create Order Error:', error.response?.data || error.message);
    res.status(500);
    next(new Error('Failed to initiate payment'));
  }
};

// @desc    Verify Cashfree payment status
// @route   POST /api/payments/verify
// @access  Private
export const verifyPayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    
    // Call Cashfree to check order status
    const response = await axios.get(`${getCashfreeUrl()}/orders/order_${orderId}`, {
      headers: {
        'x-client-id': process.env.CASHFREE_APP_ID,
        'x-client-secret': process.env.CASHFREE_SECRET_KEY,
        'x-api-version': '2023-08-01'
      }
    });

    const orderStatus = response.data.order_status;
    
    if (orderStatus === 'PAID') {
      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: { paymentStatus: 'PAID' }
      });
      res.json({ success: true, order: updatedOrder });
    } else {
      res.json({ success: false, status: orderStatus });
    }
  } catch (error) {
    console.error('Cashfree Verify Payment Error:', error.response?.data || error.message);
    res.status(500);
    next(new Error('Payment verification failed'));
  }
};
