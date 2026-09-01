import prisma from '../config/prisma.js';

// @desc    Create new order
// @route   POST /api/orders
export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, totalAmount, pointsUsed } = req.body;

    if (!items || items.length === 0) {
      res.status(400);
      throw new Error('No order items provided');
    }

    let finalTotal = parseFloat(totalAmount);
    let pointsToDeduct = parseInt(pointsUsed, 10) || 0;
    let pointsEarned = 0;

    const orderResult = await prisma.$transaction(async (tx) => {
      let user = null;
      if (req.user) {
        user = await tx.user.findUnique({ where: { id: req.user.id } });
        if (!user) throw new Error('User not found');
      }

      if (pointsToDeduct > 0) {
        if (!user) throw new Error('Must be logged in to use reward points');
        if (user.walletPoints < pointsToDeduct) throw new Error('Insufficient wallet points');
        finalTotal -= pointsToDeduct;
        if (finalTotal < 0) throw new Error('Invalid points deduction');
      }

      const productIds = items.map(item => item.productId || item.id).filter(id => id);
      const dbProducts = await tx.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, rewardPoints: true }
      });
      const productPointsMap = dbProducts.reduce((acc, p) => ({ ...acc, [p.id]: p.rewardPoints || 0 }), {});

      items.forEach(item => {
        const id = item.productId || item.id;
        pointsEarned += (productPointsMap[id] || 0) * (item.quantity || 1);
      });

      const orderIdStr = `Sunttekagro-${Math.floor(10000 + Math.random() * 90000)}`;

      const order = await tx.order.create({
        data: {
          orderId: orderIdStr,
          userId: user ? user.id : null,
          totalAmount: finalTotal,
          pointsEarned,
          pointsUsed: pointsToDeduct,
          paymentMethod,
          paymentStatus: paymentMethod === 'cod' ? 'PENDING' : 'PAID',
          shippingAddress,
          items: {
            create: items.map(item => ({
              productId: item.productId || item.id,
              name: item.name,
              image: item.image,
              price: item.price,
              quantity: item.quantity
            }))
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

      if (user && (pointsToDeduct > 0 || pointsEarned > 0)) {
        await tx.user.update({
          where: { id: user.id },
          data: { walletPoints: { increment: pointsEarned - pointsToDeduct } }
        });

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
      where: { userId: req.user.id },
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
      include: { items: true, user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};
