import prisma from '../config/prisma.js';
import indiaPostService from '../services/indiaPostService.js';

/**
 * @desc    Get India Post Integration Status & Config
 * @route   GET /api/india-post/status
 * @access  Private/Admin
 */
export const checkStatus = async (req, res, next) => {
  try {
    const token = await indiaPostService.getAccessToken();
    res.json({
      success: true,
      data: {
        environment: 'Sandbox',
        customerId: indiaPostService.CONFIG.customerId,
        originPincode: indiaPostService.CONFIG.originPincode,
        originCity: indiaPostService.CONFIG.originCity,
        originState: indiaPostService.CONFIG.originState,
        senderName: indiaPostService.CONFIG.senderName,
        senderMobile: indiaPostService.CONFIG.senderMobile,
        contractIdSP: indiaPostService.CONFIG.contractIdSP,
        contractIdBP: indiaPostService.CONFIG.contractIdBP,
        authenticated: !!token,
        tokenPreview: token ? `${token.substring(0, 10)}...` : null
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search Pincode and Get Post Office Details
 * @route   GET /api/india-post/pincode/:pincode
 * @access  Public / Protected
 */
export const searchPincodeHandler = async (req, res, next) => {
  try {
    const { pincode } = req.params;
    if (!pincode || pincode.length !== 6) {
      res.status(400);
      throw new Error('Please provide a valid 6-digit Indian PIN code');
    }

    const data = await indiaPostService.searchPincode(pincode);
    res.json({
      success: true,
      pincode,
      ...data
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Calculate postage tariff for an order or destination
 * @route   POST /api/india-post/tariff
 * @access  Private/Admin
 */
export const calculateTariffHandler = async (req, res, next) => {
  try {
    const {
      destinationPincode,
      weightGrams,
      serviceType = 'Speed Post',
      length = 20,
      width = 15,
      height = 10,
      insuredValue = 0,
      isCod = false,
      codAmount = 0
    } = req.body;

    if (!destinationPincode || destinationPincode.length !== 6) {
      res.status(400);
      throw new Error('Valid 6-digit destination PIN code is required');
    }

    const tariff = await indiaPostService.calculateTariff({
      destinationPincode,
      weightGrams: Number(weightGrams) || 500,
      serviceType,
      length: Number(length) || 20,
      width: Number(width) || 15,
      height: Number(height) || 10,
      insuredValue: Number(insuredValue) || 0,
      isCod: Boolean(isCod),
      codAmount: Number(codAmount) || 0
    });

    res.json({
      success: true,
      data: tariff
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Book consignment with India Post and update order
 * @route   POST /api/india-post/book
 * @access  Private/Admin
 */
export const bookConsignmentHandler = async (req, res, next) => {
  try {
    const {
      orderId,
      serviceType = 'Speed Post',
      weightGrams = 500,
      length = 20,
      width = 15,
      height = 10,
      contentDescription = 'Agriculture Products'
    } = req.body;

    let order = null;
    let receiverData = null;
    let isCod = false;
    let codAmount = 0;
    let itemValue = 0;

    if (orderId) {
      order = await prisma.order.findFirst({
        where: {
          OR: [
            { id: String(orderId) },
            { orderId: String(orderId) }
          ]
        },
        include: {
          items: {
            include: {
              product: true
            }
          },
          user: true
        }
      });

      if (order) {
        let shipping = {};
        if (typeof order.shippingAddress === 'string') {
          try { shipping = JSON.parse(order.shippingAddress); } catch (e) { shipping = {}; }
        } else if (typeof order.shippingAddress === 'object' && order.shippingAddress !== null) {
          shipping = order.shippingAddress;
        }

        const customerName = order.user?.name || shipping.fullName || shipping.name || 'Valued Customer';
        const customerPhone = order.user?.phone || shipping.phone || shipping.mobile || '9999999999';

        const flatNo = shipping.flatNo || shipping.houseNo || shipping.building || '';
        const street = shipping.street || shipping.addressLine1 || shipping.address || '';
        const area = shipping.area || shipping.locality || shipping.addressLine2 || '';
        const landmark = shipping.landmark ? (shipping.landmark.toLowerCase().startsWith('near') ? shipping.landmark : `Near ${shipping.landmark}`) : '';
        const fallbackAddress1 = [ [flatNo, street, area].filter(Boolean).join(', '), landmark ].filter(Boolean).join(', ') || 'Address Line 1';

        receiverData = {
          name: req.body.receiver?.name || customerName,
          address1: req.body.receiver?.address1 || fallbackAddress1,
          city: req.body.receiver?.city || shipping.city || 'Sangli',
          state: req.body.receiver?.state || shipping.state || 'Maharashtra',
          pincode: String(req.body.receiver?.pincode || shipping.pincode || shipping.postalCode || shipping.zipcode || shipping.zip || '416416'),
          mobile: req.body.receiver?.mobile || customerPhone,
          email: order.user?.email || ''
        };

        isCod = order.paymentMethod?.toLowerCase() === 'cod';
        codAmount = isCod ? order.totalAmount : 0;
        itemValue = order.totalAmount;
      } else {
        receiverData = req.body.receiver || {
          name: 'Customer',
          address1: 'Delivery Address',
          city: 'Sangli',
          state: 'Maharashtra',
          pincode: '416416',
          mobile: '9999999999'
        };
        isCod = Boolean(req.body.isCod);
        codAmount = Number(req.body.codAmount) || 0;
        itemValue = Number(req.body.itemValue) || 1000;
      }
    } else {
      receiverData = req.body.receiver;
      if (!receiverData || !receiverData.pincode) {
        res.status(400);
        throw new Error('Receiver details with pincode are required');
      }
      isCod = Boolean(req.body.isCod);
      codAmount = Number(req.body.codAmount) || 0;
      itemValue = Number(req.body.itemValue) || 1000;
    }

    // Call India Post Booking Service
    const bookingResult = await indiaPostService.bookConsignment({
      order,
      orderId: order?.id || orderId || `ORD-${Date.now()}`,
      orderNumber: order?.orderId || order?.id || orderId,
      serviceType,
      weightGrams: Number(weightGrams) || 500,
      length: Number(length) || 20,
      width: Number(width) || 15,
      height: Number(height) || 10,
      contentDescription,
      receiver: receiverData,
      isCod,
      codAmount,
      itemValue
    });

    // Update order in database if linked to an order
    let updatedOrder = null;
    if (order) {
      try {
        updatedOrder = await prisma.order.update({
          where: { id: order.id },
          data: {
            trackingNumber: bookingResult.consignmentNumber,
            courierName: `India Post (${bookingResult.serviceType})`,
            status: 'SHIPPED',
            estimatedDelivery: bookingResult.estimatedDeliveryDays 
              ? new Date(Date.now() + bookingResult.estimatedDeliveryDays * 24 * 3600 * 1000)
              : new Date(Date.now() + 4 * 24 * 3600 * 1000)
          }
        });
        console.log(`[INDIA POST] Order ${order.orderId || order.id} updated to SHIPPED in DB with AWB ${bookingResult.consignmentNumber}`);
      } catch (dbErr) {
        console.error('Could not update order status in DB:', dbErr);
      }
    }

    res.json({
      success: true,
      message: 'Consignment successfully booked with India Post',
      data: {
        ...bookingResult,
        order: updatedOrder
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate Printable Domestic Shipping Label
 * @route   POST /api/india-post/label
 * @access  Private/Admin
 */
export const generateLabelHandler = async (req, res, next) => {
  try {
    const { consignmentNumber, orderId } = req.body;

    let consignmentData = {
      consignmentNumber,
      serviceType: 'Speed Post'
    };

    if (orderId) {
      const order = await prisma.order.findFirst({
        where: {
          OR: [
            { id: String(orderId) },
            { orderId: String(orderId) }
          ]
        },
        include: { user: true }
      });

      if (order) {
        let shipping = {};
        if (typeof order.shippingAddress === 'string') {
          try { shipping = JSON.parse(order.shippingAddress); } catch (e) { shipping = {}; }
        } else if (typeof order.shippingAddress === 'object' && order.shippingAddress !== null) {
          shipping = order.shippingAddress;
        }

        const flatNo = shipping.flatNo || shipping.houseNo || shipping.building || '';
        const street = shipping.street || shipping.addressLine1 || shipping.address || '';
        const area = shipping.area || shipping.locality || shipping.addressLine2 || '';
        const landmark = shipping.landmark ? (shipping.landmark.toLowerCase().startsWith('near') ? shipping.landmark : `Near ${shipping.landmark}`) : '';
        const fallbackAddress1 = [ [flatNo, street, area].filter(Boolean).join(', '), landmark ].filter(Boolean).join(', ') || 'Address';

        consignmentData = {
          order,
          consignmentNumber: order.trackingNumber || consignmentNumber,
          orderId: order.orderId || order.id,
          serviceType: order.courierName?.includes('Business') ? 'Business Parcel' : 'Speed Post',
          totalAmount: order.totalAmount,
          isCod: order.paymentMethod?.toLowerCase() === 'cod',
          receiver: {
            name: req.body.receiver?.name || order.user?.name || shipping.fullName || shipping.name || 'Valued Customer',
            address1: req.body.receiver?.address1 || fallbackAddress1,
            city: req.body.receiver?.city || shipping.city || 'Sangli',
            state: req.body.receiver?.state || shipping.state || 'Maharashtra',
            pincode: String(req.body.receiver?.pincode || shipping.pincode || shipping.postalCode || shipping.zipcode || shipping.zip || '416416'),
            mobile: req.body.receiver?.mobile || order.user?.phone || shipping.phone || shipping.mobile || '9999999999'
          }
        };
      }
    }

    const label = await indiaPostService.generateShippingLabel(consignmentData);
    res.json({
      success: true,
      data: label
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Track India Post Consignment
 * @route   GET /api/india-post/track/:trackingNumber
 * @access  Public
 */
export const trackConsignmentHandler = async (req, res, next) => {
  try {
    const { trackingNumber } = req.params;
    if (!trackingNumber) {
      res.status(400);
      throw new Error('Tracking number is required');
    }

    const trackingData = await indiaPostService.trackConsignment(trackingNumber.toUpperCase());
    res.json({
      success: true,
      data: trackingData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    India Post Delivery Event Webhook
 * @route   POST /api/india-post/webhook
 * @access  Public (webhook receiver)
 */
export const handleWebhookHandler = async (req, res, next) => {
  try {
    const payload = req.body;
    console.log('[INDIA POST WEBHOOK] Received event notification:', JSON.stringify(payload));

    const articleNumber = payload.article_number || payload.consignmentNumber || payload.articleNumber;
    const eventDescription = payload.event_description || payload.event || payload.status || '';

    if (articleNumber) {
      // Find matching order
      const order = await prisma.order.findFirst({
        where: { trackingNumber: articleNumber }
      });

      if (order) {
        const isDelivered = eventDescription.toUpperCase().includes('DELIVER') || payload.event_code === 'DEL';
        const isOutForDelivery = eventDescription.toUpperCase().includes('OUT FOR DELIVERY');

        if (isDelivered && order.status !== 'DELIVERED') {
          await prisma.order.update({
            where: { id: order.id },
            data: {
              status: 'DELIVERED'
            }
          });
          console.log(`[INDIA POST WEBHOOK] Order #${order.id} marked as DELIVERED via webhook.`);
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'India Post Webhook processed successfully'
    });
  } catch (error) {
    console.error('[INDIA POST WEBHOOK ERROR]:', error);
    // Always return 200 to webhook caller to prevent repetitive retries
    res.status(200).json({ success: false, message: error.message });
  }
};
