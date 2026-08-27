import prisma from '../config/prisma.js';

// @desc    Validate coupon code
// @route   POST /api/coupons/validate
export const validateCoupon = async (req, res, next) => {
  try {
    const { code, totalPrice } = req.body;
    const cleanCode = code?.trim()?.toUpperCase();

    const coupon = await prisma.coupon.findUnique({
      where: { code: cleanCode }
    });

    if (!coupon) {
      res.status(404);
      throw new Error('Invalid coupon code. Try Sunttekagro10, PLANT15 or WELCOME20.');
    }

    if (totalPrice < coupon.minSpend) {
      res.status(400);
      throw new Error(`Coupon ${coupon.code} requires a minimum order of ₹${coupon.minSpend}.`);
    }

    const discountAmount = coupon.type === 'percent'
      ? Math.round((totalPrice * coupon.discountPercent) / 100)
      : 0;

    res.json({
      valid: true,
      coupon,
      discountAmount
    });
  } catch (error) {
    next(error);
  }
};
