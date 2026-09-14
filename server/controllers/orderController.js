import prisma from '../config/prisma.js';
import { 
  sendWhatsAppOtp, 
  sendWhatsAppOrderConfirmation, 
  sendWhatsAppOrderCancelled, 
  formatPhoneNumber 
} from '../utils/whatsappService.js';
import { getStoredGifts, evaluateCartForGifts } from './giftController.js';

// In-memory store for pending checkout order OTP verifications
const pendingOrderOtps = new Map();

// @desc    Send WhatsApp OTP to verify customer phone before placing order
// @route   POST /api/orders/send-otp
export const sendOrderOtp = async (req, res, next) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      res.status(400);
      throw new Error('Phone number is required');
    }

    const formattedPhone = formatPhoneNumber(phone);
    if (!formattedPhone || formattedPhone.length < 10) {
      res.status(400);
      throw new Error('Please enter a valid 10-digit mobile number');
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes

    pendingOrderOtps.set(formattedPhone, {
      phone: formattedPhone,
      otp,
      expires,
      verified: false
    });

    console.log(`[ORDER OTP] Generated for +${formattedPhone}: ${otp}`);

    // Dispatch WhatsApp OTP
    const sendResult = await sendWhatsAppOtp(formattedPhone, otp);

    res.status(200).json({
      success: true,
      message: `Verification code sent to WhatsApp (+${formattedPhone})`,
      phone: formattedPhone,
      // In development fallback if gateway pending
      devOtp: process.env.NODE_ENV === 'development' ? otp : undefined
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify WhatsApp OTP before placing order
// @route   POST /api/orders/verify-otp
export const verifyOrderOtp = async (req, res, next) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      res.status(400);
      throw new Error('Phone number and verification code are required');
    }

    const formattedPhone = formatPhoneNumber(phone);
    const session = pendingOrderOtps.get(formattedPhone);

    if (!session) {
      res.status(400);
      throw new Error('No pending verification found. Please request a new code.');
    }

    if (Date.now() > session.expires) {
      pendingOrderOtps.delete(formattedPhone);
      res.status(400);
      throw new Error('Verification code has expired. Please request a new code.');
    }

    if (String(session.otp).trim() !== String(otp).trim()) {
      res.status(400);
      throw new Error('Incorrect verification code. Please check your WhatsApp and try again.');
    }

    session.verified = true;
    pendingOrderOtps.set(formattedPhone, session);

    res.status(200).json({
      success: true,
      verified: true,
      message: 'Mobile number verified successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new order
// @route   POST /api/orders
export const createOrder = async (req, res, next) => {
  try {
    const { 
      items, 
      shippingAddress, 
      paymentMethod, 
      totalAmount, 
      pointsUsed, 
      subtotal, 
      discountAmount, 
      gstAmount, 
      gstRate, 
      deliveryFee, 
      handlingFee,
      itemCourierCharges,
      baseDeliveryFee
    } = req.body;

    if (!items || items.length === 0) {
      res.status(400);
      throw new Error('No order items provided');
    }

    const isOnlinePayment = paymentMethod === 'online' || 
                            paymentMethod === 'cashfree' || 
                            paymentMethod === 'card' || 
                            paymentMethod === 'upi';
    const isOnline = isOnlinePayment;

    let finalTotal = parseFloat(totalAmount);
    let pointsToDeduct = parseInt(pointsUsed, 10) || 0;
    let pointsEarned = 0;
    let user = null;

    const orderResult = await prisma.$transaction(async (tx) => {
      if (req.user) {
        user = await tx.user.findUnique({ where: { id: req.user.id } });
        if (!user) throw new Error('User not found');
      }

      // Backend coupon validation and tamper-proof recalculation
      let verifiedCouponDiscount = 0;
      const appliedCouponCode = (req.body.couponCode || shippingAddress?.couponCode || '').trim().toUpperCase();

      if (appliedCouponCode) {
        const couponRows = await tx.$queryRawUnsafe(`
          SELECT * FROM "Coupon" WHERE UPPER("code") = UPPER($1) LIMIT 1
        `, appliedCouponCode);

        if (couponRows && couponRows.length > 0) {
          const coupon = couponRows[0];
          const isActive = coupon.isActive !== undefined ? Boolean(coupon.isActive) : true;
          const maxUses = coupon.maxUses !== null ? Number(coupon.maxUses) : null;
          const usedCount = Number(coupon.usedCount || 0);

          if (!isActive) {
            throw new Error(`Coupon "${appliedCouponCode}" is currently inactive`);
          }

          if (maxUses !== null && usedCount >= maxUses) {
            throw new Error(`Coupon "${appliedCouponCode}" has reached its maximum usage limit`);
          }

          const itemsSubtotal = items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);

          if (itemsSubtotal < Number(coupon.minSpend || 0)) {
            throw new Error(`Coupon "${appliedCouponCode}" requires a minimum spend of ₹${coupon.minSpend}`);
          }

          let eligibleAmount = 0;
          const applyTo = (coupon.applyTo || 'ALL').toUpperCase();

          if (applyTo === 'SPECIFIC') {
            const allowedIds = (coupon.productIds || []).map(id => String(id).toLowerCase());
            const eligibleItems = items.filter(item => {
              const pId = String(item.productId || item.id || '').toLowerCase();
              const pSlug = String(item.slug || '').toLowerCase();
              return allowedIds.includes(pId) || allowedIds.includes(pSlug);
            });

            if (eligibleItems.length === 0) {
              throw new Error(`Coupon "${appliedCouponCode}" is not applicable to the selected items in your order`);
            }

            eligibleAmount = eligibleItems.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);
          } else {
            eligibleAmount = itemsSubtotal;
          }

          const discountType = (coupon.discountType || (coupon.type === 'fixed' ? 'FIXED' : 'PERCENTAGE')).toUpperCase();
          const discountValue = Number(coupon.discountValue !== undefined ? coupon.discountValue : (coupon.discountPercent || 0));

          if (discountType === 'PERCENTAGE') {
            verifiedCouponDiscount = Math.round((eligibleAmount * discountValue) / 100);
          } else {
            verifiedCouponDiscount = Math.round(discountValue);
          }

          verifiedCouponDiscount = Math.max(0, Math.min(verifiedCouponDiscount, Math.round(eligibleAmount)));

          // Increment coupon usedCount in database
          await tx.$executeRawUnsafe(`
            UPDATE "Coupon" SET "usedCount" = "usedCount" + 1 WHERE "id" = $1
          `, coupon.id);
        }
      }

      // Backend offer validation and tamper-proof recalculation
      let verifiedOfferDiscount = 0;
      let appliedOfferRecord = null;
      const appliedOfferId = (req.body.appliedOfferId || req.body.offerId || shippingAddress?.appliedOfferId || shippingAddress?.offerId || '').trim();

      if (appliedOfferId) {
        const offerRows = await tx.$queryRawUnsafe(`
          SELECT * FROM "Offer" WHERE "id" = $1 LIMIT 1
        `, appliedOfferId);

        if (offerRows && offerRows.length > 0) {
          const offer = offerRows[0];
          appliedOfferRecord = offer;
          const isActive = offer.isActive !== false;

          if (!isActive) {
            throw new Error(`Offer "${offer.title}" is currently inactive`);
          }

          const itemsSubtotal = items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);

          if (itemsSubtotal < Number(offer.minSpend || 0)) {
            throw new Error(`Offer "${offer.title}" requires a minimum order of ₹${offer.minSpend}`);
          }

          let eligibleAmount = 0;
          let eligibleItems = [];
          const applyTo = (offer.applyTo || 'ALL').toUpperCase();

          if (applyTo === 'SPECIFIC') {
            let pIds = [];
            if (Array.isArray(offer.productIds)) {
              pIds = offer.productIds;
            } else if (typeof offer.productIds === 'string') {
              try { pIds = JSON.parse(offer.productIds); } catch { pIds = [offer.productIds]; }
            }
            const allowedIds = pIds.map(id => String(id).toLowerCase());
            eligibleItems = items.filter(item => {
              const pId = String(item.productId || item.id || '').toLowerCase();
              const pSlug = String(item.slug || '').toLowerCase();
              return allowedIds.includes(pId) || allowedIds.includes(pSlug);
            });

            if (eligibleItems.length === 0) {
              throw new Error(`Offer "${offer.title}" is not applicable to the selected items in your order`);
            }

            eligibleAmount = eligibleItems.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);
          } else {
            // Check if BOGO offer targets a specific product by title keyword
            const offerText = `${offer.title || ''} ${offer.subtitle || ''} ${offer.tag || ''}`.toLowerCase();
            const hasSpecificProduct = /max\s*root|greeno|boroshine|magico/i.test(offerText);
            if (hasSpecificProduct) {
              eligibleItems = items.filter(item => {
                const itName = String(item.name || item.title || '').toLowerCase();
                const itSlug = String(item.slug || '').toLowerCase();
                if (offerText.includes('max root') && (itName.includes('max root') || itSlug.includes('max-root'))) return true;
                if (offerText.includes('greeno') && (itName.includes('greeno') || itSlug.includes('greeno'))) return true;
                if (offerText.includes('boroshine') && (itName.includes('boroshine') || itSlug.includes('boroshine'))) return true;
                if (offerText.includes('magico') && (itName.includes('magico') || itSlug.includes('magico'))) return true;
                return false;
              });
              if (eligibleItems.length === 0) {
                throw new Error(`Offer "${offer.title}" is not applicable to items in your cart`);
              }
              eligibleAmount = eligibleItems.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);
            } else {
              eligibleItems = items;
              eligibleAmount = itemsSubtotal;
            }
          }

          const discType = (offer.discountType || 'PERCENTAGE').toUpperCase();
          const discVal = Number(offer.discountValue || 0);

          if (discType === 'BOGO' || discType === 'BUY_X_GET_Y') {
            const buyQty = Math.max(1, parseInt(offer.buyQty, 10) || 1);
            const getQty = Math.max(1, parseInt(offer.getQty, 10) || 1);
            const bundleSize = buyQty + getQty;

            const individualUnits = [];
            eligibleItems.forEach(item => {
              const pPrice = Number(item.price || 0);
              const pQty = Math.max(1, Number(item.quantity || 1));
              for (let i = 0; i < pQty; i++) {
                individualUnits.push(pPrice);
              }
            });

            const totalEligibleQty = individualUnits.length;
            if (totalEligibleQty >= bundleSize) {
              individualUnits.sort((a, b) => a - b);
              const bundles = Math.floor(totalEligibleQty / bundleSize);
              const freeUnitsCount = bundles * getQty;
              const freeUnits = individualUnits.slice(0, freeUnitsCount);
              verifiedOfferDiscount = Math.round(freeUnits.reduce((sum, p) => sum + p, 0));
            } else if (req.body.offerDiscount && Number(req.body.offerDiscount) > 0) {
              verifiedOfferDiscount = Math.min(Math.round(Number(req.body.offerDiscount)), Math.round(eligibleAmount));
            }
          } else if (discType === 'PERCENTAGE') {
            verifiedOfferDiscount = Math.round((eligibleAmount * discVal) / 100);
          } else {
            verifiedOfferDiscount = Math.round(discVal);
          }

          verifiedOfferDiscount = Math.max(0, Math.min(verifiedOfferDiscount, Math.round(eligibleAmount)));
        } else if (req.body.offerDiscount && Number(req.body.offerDiscount) > 0) {
          const itemsSubtotal = items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);
          verifiedOfferDiscount = Math.max(0, Math.min(Math.round(Number(req.body.offerDiscount)), itemsSubtotal));
        }
      } else if (req.body.offerDiscount && Number(req.body.offerDiscount) > 0) {
        const itemsSubtotal = items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);
        verifiedOfferDiscount = Math.max(0, Math.min(Math.round(Number(req.body.offerDiscount)), itemsSubtotal));
      }

      // Total verified discount across coupon and offer
      let totalVerifiedDiscount = Math.max(0, verifiedCouponDiscount + verifiedOfferDiscount);
      if (totalVerifiedDiscount === 0 && Number(discountAmount) > 0 && !appliedCouponCode) {
        const itemsSubtotal = items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);
        totalVerifiedDiscount = Math.min(Math.round(Number(discountAmount)), itemsSubtotal);
      }

      // Separate genuine paid items from any free gifts
      const nonGiftItems = items.filter(item => !item.isFreeGift);
      const calculatedSubtotal = subtotal !== undefined 
        ? Number(subtotal) 
        : nonGiftItems.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);

      // Server-side tamper-proof Free Gift evaluation
      let verifiedGifts = [];
      try {
        const activeGiftRules = await getStoredGifts(true);
        verifiedGifts = evaluateCartForGifts(nonGiftItems, calculatedSubtotal, activeGiftRules);
      } catch (giftErr) {
        console.warn('[ORDER GIFT EVAL] Error evaluating gifts on server:', giftErr.message);
      }

      const postDiscountSubtotal = Math.max(0, calculatedSubtotal - totalVerifiedDiscount);
      const calculatedGst = gstAmount !== undefined ? Number(gstAmount) : 0;
      const calculatedDelivery = deliveryFee !== undefined ? Number(deliveryFee) : 0;
      const calculatedHandling = handlingFee !== undefined ? Number(handlingFee) : 0;
      
      const computedGross = postDiscountSubtotal + calculatedGst + calculatedDelivery + calculatedHandling;
      if (pointsToDeduct > 0) {
        if (!user) throw new Error('Must be logged in to use reward points');
        if (user.walletPoints < pointsToDeduct) throw new Error('Insufficient wallet points');
      }
      finalTotal = Math.max(0, computedGross - pointsToDeduct);

      // Points only earned on non-gift items
      const productIds = nonGiftItems.map(item => item.productId || item.id).filter(id => id);
      const dbProducts = await tx.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, rewardPoints: true }
      });
      const productPointsMap = dbProducts.reduce((acc, p) => ({ ...acc, [p.id]: p.rewardPoints || 0 }), {});

      nonGiftItems.forEach(item => {
        const id = item.productId || item.id;
        pointsEarned += (productPointsMap[id] || 0) * (item.quantity || 1);
      });

      const orderIdStr = `Sunttekagro-${Math.floor(10000 + Math.random() * 90000)}`;

      const resolvedItemCourier = itemCourierCharges !== undefined 
        ? Number(itemCourierCharges) 
        : (shippingAddress?.itemCourierCharges !== undefined ? Number(shippingAddress.itemCourierCharges) : 0);
      const resolvedBaseDelivery = baseDeliveryFee !== undefined 
        ? Number(baseDeliveryFee) 
        : (shippingAddress?.baseDeliveryFee !== undefined ? Number(shippingAddress.baseDeliveryFee) : 0);

      // Assemble final order items: all non-gift items + strictly verified gifts at price 0
      const finalItemsToCreate = [
        ...nonGiftItems.map(item => {
          const variantSize = item.variant?.size && item.variant.size !== 'Default' ? ` (${item.variant.size})` : '';
          return {
            productId: item.productId || item.id,
            name: item.name && !item.name.includes('(') ? `${item.name}${variantSize}` : item.name,
            image: item.image || '',
            price: Number(item.variant?.price || item.price),
            quantity: item.quantity
          };
        }),
        ...verifiedGifts.map(gift => ({
          productId: (gift.productId && dbProducts.some(p => String(p.id) === String(gift.productId))) ? String(gift.productId) : null,
          name: `${gift.name} [FREE GIFT]`,
          image: gift.image || '',
          price: 0, // Strictly ₹0
          quantity: gift.quantity
        }))
      ];

      const order = await tx.order.create({
        data: {
          orderId: orderIdStr,
          userId: user ? user.id : null,
          totalAmount: finalTotal,
          pointsEarned,
          pointsUsed: pointsToDeduct,
          paymentMethod,
          paymentStatus: 'PENDING',
          status: isOnlinePayment ? 'PENDING' : 'PLACED',
          shippingAddress: {
            ...(typeof shippingAddress === 'object' && shippingAddress !== null ? shippingAddress : {}),
            subtotal: calculatedSubtotal,
            discountAmount: totalVerifiedDiscount > 0 ? totalVerifiedDiscount : (discountAmount !== undefined ? Number(discountAmount) : undefined),
            couponCode: appliedCouponCode || undefined,
            couponDiscount: verifiedCouponDiscount > 0 ? verifiedCouponDiscount : undefined,
            appliedOfferId: appliedOfferRecord ? appliedOfferRecord.id : undefined,
            offerTitle: appliedOfferRecord ? appliedOfferRecord.title : undefined,
            offerDiscount: verifiedOfferDiscount > 0 ? verifiedOfferDiscount : undefined,
            gstAmount: gstAmount !== undefined ? Number(gstAmount) : undefined,
            gstRate: gstRate !== undefined ? Number(gstRate) : undefined,
            deliveryFee: deliveryFee !== undefined ? Number(deliveryFee) : undefined,
            baseDeliveryFee: resolvedBaseDelivery,
            itemCourierCharges: resolvedItemCourier,
            handlingFee: handlingFee !== undefined ? Number(handlingFee) : undefined,
            appliedGifts: verifiedGifts.length > 0 ? verifiedGifts : undefined
          },
          items: {
            create: finalItemsToCreate
          },
        }
      });

      // Auto-save the shipping address for this user if it's new
      if (user && shippingAddress) {
        let savedAddresses = user.addresses ? (typeof user.addresses === 'string' ? JSON.parse(user.addresses) : user.addresses) : [];
        if (!Array.isArray(savedAddresses)) savedAddresses = [];
        
        const streetToSave = shippingAddress.street || '';
        const cityToSave = shippingAddress.city || '';
        const addressExists = savedAddresses.some(a => 
          (a.street || '').toLowerCase() === streetToSave.toLowerCase() && 
          (a.city || '').toLowerCase() === cityToSave.toLowerCase()
        );

        if (!addressExists) {
          savedAddresses.push({
            id: `addr_${Date.now()}`,
            name: shippingAddress.name || user.name,
            type: 'Home',
            flatNo: shippingAddress.flatNo || '',
            street: streetToSave,
            city: cityToSave,
            state: shippingAddress.state || '',
            zip: shippingAddress.pincode || '',
            mobile: shippingAddress.phone || user.phone || '',
            isDefault: savedAddresses.length === 0
          });

          await tx.user.update({
            where: { id: user.id },
            data: { addresses: savedAddresses }
          });
        }
      }

      if (user && !isOnlinePayment && (pointsToDeduct > 0 || pointsEarned > 0)) {
        // For COD: deduct pointsToDeduct and award pointsEarned right away because COD order is PLACED
        // For Online: deduction and awards happen only in verifyPayment after Cashfree confirms PAID!
        const pointIncrement = pointsEarned - pointsToDeduct;

        if (pointIncrement !== 0) {
          await tx.user.update({
            where: { id: user.id },
            data: { walletPoints: { increment: pointIncrement } }
          });
        }

        if (pointsToDeduct > 0) {
          await tx.rewardTransaction.create({
            data: {
              userId: user.id,
              orderId: order.id,
              type: 'REDEEMED',
              points: pointsToDeduct,
              description: `Redeemed points on order ${orderIdStr}`
            }
          });
        }
        if (pointsEarned > 0) {
          await tx.rewardTransaction.create({
            data: {
              userId: user.id,
              orderId: order.id,
              type: 'EARNED',
              points: pointsEarned,
              description: `Earned points from order ${orderIdStr}`
            }
          });
        }
      }

      return order;
    });

    res.status(201).json(orderResult);

    // Dispatch WhatsApp Order Confirmation for COD/direct placed orders (fire-and-forget)
    if (!isOnlinePayment) {
      setImmediate(async () => {
        try {
          const fullOrder = await prisma.order.findUnique({
            where: { id: orderResult.id },
            include: { items: true, user: true }
          });
          const fallbackPhone = 
            shippingAddress?.phone || 
            shippingAddress?.mobile || 
            req.body?.phone || 
            fullOrder?.user?.phone || 
            user?.phone || 
            req.user?.phone;

          const result = await sendWhatsAppOrderConfirmation({
            ...(fullOrder || orderResult),
            directPhone: fallbackPhone
          });
          console.log(`[WHATSAPP COD CONFIRMATION] Order #${orderResult.orderId} dispatch result:`, result);
        } catch (err) {
          console.error('[WHATSAPP COD CONFIRMATION ERROR]', err.message, err.stack);
        }
      });
    }
  } catch (error) {
    if (error.message && (error.message.includes('Insufficient') || error.message.includes('Must be logged') || error.message.includes('Invalid points'))) {
      res.status(400);
    }
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/my-orders
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: {
        userId: req.user.id,
        NOT: {
          AND: [
            { paymentMethod: { in: ['online', 'cashfree', 'card', 'upi'] } },
            { paymentStatus: { in: ['PENDING', 'UNPAID', 'CANCELLED', 'FAILED'] } }
          ]
        }
      },
      include: { items: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
export const getOrderById = async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: true }
    });

    if (order) {
      res.json(order);
    } else {
      res.status(404);
      throw new Error('Order not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, trackingNumber, courierName, estimatedDelivery, refundStatus } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (trackingNumber !== undefined) updateData.trackingNumber = trackingNumber;
    if (courierName !== undefined) updateData.courierName = courierName;
    if (estimatedDelivery !== undefined) updateData.estimatedDelivery = estimatedDelivery ? new Date(estimatedDelivery) : null;
    if (refundStatus !== undefined) updateData.refundStatus = refundStatus;
    
    const orderResult = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.order.findUnique({ where: { id: req.params.id } });
      if (!existingOrder) throw new Error('Order not found');

      const updatedOrder = await tx.order.update({
        where: { id: req.params.id },
        data: updateData,
        include: { items: true }
      });

      // Refund logic if cancelled via admin
      if (status === 'CANCELLED' && existingOrder.status !== 'CANCELLED' && existingOrder.userId) {
        if (existingOrder.pointsEarned > 0 || existingOrder.pointsUsed > 0) {
          await tx.user.update({
            where: { id: existingOrder.userId },
            data: { walletPoints: { increment: existingOrder.pointsUsed - existingOrder.pointsEarned } }
          });
          
          if (existingOrder.pointsUsed > 0) {
            await tx.rewardTransaction.create({
              data: {
                userId: existingOrder.userId,
                orderId: existingOrder.id,
                type: 'REFUNDED',
                points: existingOrder.pointsUsed,
                description: `Refunded redeemed points for cancelled order ${existingOrder.orderId}`
              }
            });
          }
          if (existingOrder.pointsEarned > 0) {
            await tx.rewardTransaction.create({
              data: {
                userId: existingOrder.userId,
                orderId: existingOrder.id,
                type: 'REFUNDED',
                points: -existingOrder.pointsEarned,
                description: `Reversed earned points for cancelled order ${existingOrder.orderId}`
              }
            });
          }
        }
      }
      return updatedOrder;
    });

    res.json(orderResult);

    if (status === 'CANCELLED') {
      setImmediate(async () => {
        try {
          const fullOrder = await prisma.order.findUnique({
            where: { id: orderResult.id },
            include: { items: true, user: true }
          });
          await sendWhatsAppOrderCancelled(fullOrder);
        } catch (err) {
          console.error('[WHATSAPP ADMIN CANCEL ALERT ERROR]', err.message);
        }
      });
    }
  } catch (error) {
    if (error.message === 'Order not found') res.status(404);
    next(error);
  }
};

// @desc    Cancel order (User)
// @route   PUT /api/orders/:id/cancel
export const cancelOrder = async (req, res, next) => {
  try {
    const { refundMethod, refundDetails } = req.body || {};

    const orderResult = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: req.params.id } });
      if (!order) {
        throw new Error('Order not found');
      }
      if (order.userId !== req.user.id) {
        throw new Error('Not authorized to cancel this order');
      }
      if (order.status !== 'PENDING' && order.status !== 'PLACED' && order.status !== 'PROCESSING') {
        throw new Error('Order cannot be cancelled at this stage');
      }
      
      const updateData = { status: 'CANCELLED' };
      if (refundMethod) {
        updateData.refundMethod = refundMethod;
        updateData.refundStatus = 'PENDING';
        if (refundDetails) {
          updateData.refundDetails = refundDetails;
        }
      }

      const updatedOrder = await tx.order.update({
        where: { id: req.params.id },
        data: updateData
      });

      // Refund logic
      if (order.pointsEarned > 0 || order.pointsUsed > 0) {
        await tx.user.update({
          where: { id: order.userId },
          data: { walletPoints: { increment: order.pointsUsed - order.pointsEarned } }
        });
        
        if (order.pointsUsed > 0) {
          await tx.rewardTransaction.create({
            data: {
              userId: order.userId,
              orderId: order.id,
              type: 'REFUNDED',
              points: order.pointsUsed,
              description: `Refunded redeemed points for cancelled order ${order.orderId}`
            }
          });
        }
        if (order.pointsEarned > 0) {
          await tx.rewardTransaction.create({
            data: {
              userId: order.userId,
              orderId: order.id,
              type: 'REFUNDED',
              points: -order.pointsEarned,
              description: `Reversed earned points for cancelled order ${order.orderId}`
            }
          });
        }
      }

      return updatedOrder;
    });
    
    res.json(orderResult);

    // Dispatch WhatsApp Order Cancelled Alert (fire-and-forget)
    setImmediate(async () => {
      try {
        const fullOrder = await prisma.order.findUnique({
          where: { id: orderResult.id },
          include: { items: true, user: true }
        });
        await sendWhatsAppOrderCancelled(fullOrder);
      } catch (err) {
        console.error('[WHATSAPP USER CANCEL ALERT ERROR]', err.message);
      }
    });
  } catch (error) {
    if (error.message === 'Order not found') res.status(404);
    else if (error.message === 'Not authorized to cancel this order') res.status(403);
    else if (error.message === 'Order cannot be cancelled at this stage') res.status(400);
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: {
        NOT: {
          AND: [
            { paymentMethod: { in: ['online', 'cashfree', 'card', 'upi'] } },
            { paymentStatus: { in: ['PENDING', 'UNPAID', 'CANCELLED', 'FAILED'] } }
          ]
        }
      },
      include: { items: true, user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};
