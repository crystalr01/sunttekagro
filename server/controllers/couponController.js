import prisma from '../config/prisma.js';
import { randomUUID } from 'crypto';

// Helper to normalize coupon objects across legacy and new schemas
const formatCoupon = (c) => {
  if (!c) return null;
  const discountType = (c.discountType || (c.type === 'fixed' ? 'FIXED' : 'PERCENTAGE')).toUpperCase();
  const discountValue = Number(c.discountValue !== undefined && c.discountValue !== null ? c.discountValue : (c.discountPercent || 0));
  const minSpend = Number(c.minSpend || 0);
  const applyTo = (c.applyTo || 'ALL').toUpperCase();
  const productIds = Array.isArray(c.productIds) ? c.productIds : [];
  const maxUses = c.maxUses !== null && c.maxUses !== undefined ? Number(c.maxUses) : null;
  const usedCount = Number(c.usedCount || 0);
  const isActive = c.isActive !== undefined && c.isActive !== null ? Boolean(c.isActive) : true;

  return {
    id: c.id,
    code: c.code,
    discountType,
    discountValue,
    discountPercent: discountType === 'PERCENTAGE' ? discountValue : 0,
    minSpend,
    type: discountType === 'PERCENTAGE' ? 'percent' : 'fixed',
    description: c.description || (discountType === 'PERCENTAGE' ? `${discountValue}% OFF on orders above ₹${minSpend}` : `₹${discountValue} OFF on orders above ₹${minSpend}`),
    applyTo,
    productIds,
    maxUses,
    usedCount,
    isActive,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt
  };
};

// @desc    Get all coupons (Admin and active listing)
// @route   GET /api/coupons
export const getCoupons = async (req, res, next) => {
  try {
    const rawCoupons = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Coupon" ORDER BY "createdAt" DESC
    `);
    const coupons = rawCoupons.map(formatCoupon);
    res.json(coupons);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new coupon
// @route   POST /api/coupons
export const createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      discountType = 'PERCENTAGE',
      discountValue,
      discountPercent,
      minSpend = 0,
      applyTo = 'ALL',
      productIds = [],
      maxUses,
      description,
      isActive = true
    } = req.body;

    const cleanCode = code?.trim()?.toUpperCase();
    if (!cleanCode) {
      res.status(400);
      throw new Error('Coupon code is required');
    }

    // Check for existing coupon code
    const existing = await prisma.$queryRawUnsafe(`
      SELECT "id" FROM "Coupon" WHERE UPPER("code") = UPPER($1) LIMIT 1
    `, cleanCode);

    if (existing && existing.length > 0) {
      res.status(400);
      throw new Error(`Coupon with code ${cleanCode} already exists`);
    }

    const typeNorm = discountType?.toUpperCase() === 'FIXED' ? 'FIXED' : 'PERCENTAGE';
    const value = parseFloat(discountValue !== undefined ? discountValue : discountPercent);

    if (isNaN(value) || value <= 0) {
      res.status(400);
      throw new Error('Please enter a valid positive discount value');
    }

    if (typeNorm === 'PERCENTAGE' && value > 100) {
      res.status(400);
      throw new Error('Percentage discount cannot exceed 100%');
    }

    const applyToNorm = applyTo?.toUpperCase() === 'SPECIFIC' ? 'SPECIFIC' : 'ALL';
    const cleanProductIds = Array.isArray(productIds) ? productIds.filter(Boolean) : [];

    if (applyToNorm === 'SPECIFIC' && cleanProductIds.length === 0) {
      res.status(400);
      throw new Error('Please select at least one product for specific product coupon');
    }

    const minSpendNum = Math.max(0, parseFloat(minSpend) || 0);
    const maxUsesNum = maxUses !== undefined && maxUses !== '' && maxUses !== null ? parseInt(maxUses, 10) : null;
    const desc = description?.trim() || (typeNorm === 'PERCENTAGE' ? `${value}% OFF` : `₹${value} OFF`);
    const newId = randomUUID();

    await prisma.$executeRawUnsafe(`
      INSERT INTO "Coupon" (
        "id", "code", "discountType", "discountValue", "discountPercent",
        "minSpend", "type", "description", "applyTo", "productIds",
        "maxUses", "usedCount", "isActive", "createdAt", "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 0, $12, NOW(), NOW()
      )
    `, 
      newId,
      cleanCode,
      typeNorm,
      value,
      typeNorm === 'PERCENTAGE' ? value : 0,
      minSpendNum,
      typeNorm === 'PERCENTAGE' ? 'percent' : 'fixed',
      desc,
      applyToNorm,
      cleanProductIds,
      maxUsesNum,
      Boolean(isActive)
    );

    const created = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Coupon" WHERE "id" = $1 LIMIT 1
    `, newId);

    res.status(201).json(formatCoupon(created[0]));
  } catch (error) {
    next(error);
  }
};

// @desc    Update coupon
// @route   PUT /api/coupons/:id
export const updateCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      code,
      discountType,
      discountValue,
      minSpend,
      applyTo,
      productIds,
      maxUses,
      description,
      isActive
    } = req.body;

    const existing = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Coupon" WHERE "id" = $1 OR UPPER("code") = UPPER($1) LIMIT 1
    `, id);

    if (!existing || existing.length === 0) {
      res.status(404);
      throw new Error('Coupon not found');
    }

    const current = existing[0];
    const cleanCode = code ? code.trim().toUpperCase() : current.code;

    // Check code uniqueness if changing code
    if (cleanCode !== current.code) {
      const duplicate = await prisma.$queryRawUnsafe(`
        SELECT "id" FROM "Coupon" WHERE UPPER("code") = UPPER($1) AND "id" != $2 LIMIT 1
      `, cleanCode, current.id);
      if (duplicate && duplicate.length > 0) {
        res.status(400);
        throw new Error(`Coupon code ${cleanCode} is already taken`);
      }
    }

    const typeNorm = discountType !== undefined 
      ? (discountType.toUpperCase() === 'FIXED' ? 'FIXED' : 'PERCENTAGE') 
      : (current.discountType || 'PERCENTAGE');

    const value = discountValue !== undefined 
      ? parseFloat(discountValue) 
      : Number(current.discountValue || current.discountPercent || 0);

    if (isNaN(value) || value <= 0) {
      res.status(400);
      throw new Error('Please enter a valid positive discount value');
    }

    if (typeNorm === 'PERCENTAGE' && value > 100) {
      res.status(400);
      throw new Error('Percentage discount cannot exceed 100%');
    }

    const applyToNorm = applyTo !== undefined 
      ? (applyTo.toUpperCase() === 'SPECIFIC' ? 'SPECIFIC' : 'ALL') 
      : (current.applyTo || 'ALL');

    const cleanProductIds = productIds !== undefined 
      ? (Array.isArray(productIds) ? productIds.filter(Boolean) : []) 
      : (current.productIds || []);

    if (applyToNorm === 'SPECIFIC' && cleanProductIds.length === 0) {
      res.status(400);
      throw new Error('Please select at least one product for specific product coupon');
    }

    const minSpendNum = minSpend !== undefined ? Math.max(0, parseFloat(minSpend) || 0) : Number(current.minSpend || 0);
    const maxUsesNum = maxUses !== undefined 
      ? (maxUses !== '' && maxUses !== null ? parseInt(maxUses, 10) : null) 
      : current.maxUses;
    const activeBool = isActive !== undefined ? Boolean(isActive) : current.isActive;
    const desc = description !== undefined ? description.trim() : current.description;

    await prisma.$executeRawUnsafe(`
      UPDATE "Coupon" SET
        "code" = $1,
        "discountType" = $2,
        "discountValue" = $3,
        "discountPercent" = $4,
        "minSpend" = $5,
        "type" = $6,
        "description" = $7,
        "applyTo" = $8,
        "productIds" = $9,
        "maxUses" = $10,
        "isActive" = $11,
        "updatedAt" = NOW()
      WHERE "id" = $12
    `,
      cleanCode,
      typeNorm,
      value,
      typeNorm === 'PERCENTAGE' ? value : 0,
      minSpendNum,
      typeNorm === 'PERCENTAGE' ? 'percent' : 'fixed',
      desc,
      applyToNorm,
      cleanProductIds,
      maxUsesNum,
      activeBool,
      current.id
    );

    const updated = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Coupon" WHERE "id" = $1 LIMIT 1
    `, current.id);

    res.json(formatCoupon(updated[0]));
  } catch (error) {
    next(error);
  }
};

// @desc    Delete coupon
// @route   DELETE /api/coupons/:id
export const deleteCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.$executeRawUnsafe(`
      DELETE FROM "Coupon" WHERE "id" = $1 OR UPPER("code") = UPPER($1)
    `, id);
    res.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Deep validate coupon code against cart items and calculate exact discount
// @route   POST /api/coupons/validate
export const validateCoupon = async (req, res, next) => {
  try {
    const { code, totalPrice = 0, items = [] } = req.body;
    const cleanCode = code?.trim()?.toUpperCase();

    if (!cleanCode) {
      res.status(400);
      throw new Error('Please enter a coupon code');
    }

    const rows = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Coupon" WHERE UPPER("code") = UPPER($1) LIMIT 1
    `, cleanCode);

    if (!rows || rows.length === 0) {
      res.status(404);
      throw new Error(`Coupon "${cleanCode}" is invalid. Please check the code and try again.`);
    }

    const coupon = formatCoupon(rows[0]);

    if (!coupon.isActive) {
      res.status(400);
      throw new Error(`Coupon "${coupon.code}" is currently inactive or disabled.`);
    }

    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      res.status(400);
      throw new Error(`Coupon "${coupon.code}" has reached its maximum usage limit.`);
    }

    const totalOrderNum = Number(totalPrice || 0);
    if (totalOrderNum < coupon.minSpend) {
      res.status(400);
      throw new Error(`Coupon "${coupon.code}" requires a minimum order of ₹${coupon.minSpend.toLocaleString('en-IN')}.`);
    }

    // Product eligibility validation
    let eligibleAmount = 0;
    let eligibleItems = [];

    const cartItems = Array.isArray(items) ? items : [];

    if (coupon.applyTo === 'SPECIFIC') {
      const allowedIds = (coupon.productIds || []).map(id => String(id).toLowerCase());
      
      eligibleItems = cartItems.filter(item => {
        const pId = String(item.productId || item.id || '').toLowerCase();
        const pSlug = String(item.slug || '').toLowerCase();
        return allowedIds.includes(pId) || allowedIds.includes(pSlug);
      });

      if (eligibleItems.length === 0) {
        // Fetch product names for a helpful error message
        let productNames = [];
        if (coupon.productIds.length > 0) {
          try {
            const matchedProducts = await prisma.product.findMany({
              where: {
                OR: [
                  { id: { in: coupon.productIds } },
                  { slug: { in: coupon.productIds } }
                ]
              },
              select: { name: true }
            });
            productNames = matchedProducts.map(p => p.name);
          } catch (e) {
            console.error('Failed to lookup product names for coupon error:', e);
          }
        }

        const productNamesText = productNames.length > 0 
          ? productNames.join(', ') 
          : 'the designated product(s)';

        res.status(400);
        throw new Error(`Coupon "${coupon.code}" is valid only for: ${productNamesText}. Please add eligible item(s) to your cart.`);
      }

      eligibleAmount = eligibleItems.reduce((acc, item) => {
        const pPrice = Number(item.price || 0);
        const pQty = Number(item.quantity || 1);
        return acc + (pPrice * pQty);
      }, 0);

    } else {
      // "ALL" products
      if (cartItems.length > 0) {
        eligibleAmount = cartItems.reduce((acc, item) => {
          const pPrice = Number(item.price || 0);
          const pQty = Number(item.quantity || 1);
          return acc + (pPrice * pQty);
        }, 0);
      } else {
        eligibleAmount = totalOrderNum;
      }
      eligibleItems = cartItems;
    }

    if (eligibleAmount <= 0) {
      res.status(400);
      throw new Error('Eligible amount for discount is zero.');
    }

    // Calculate discount amount
    let calculatedDiscount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      calculatedDiscount = Math.round((eligibleAmount * coupon.discountValue) / 100);
    } else {
      // FIXED
      calculatedDiscount = Math.round(coupon.discountValue);
    }

    // Never allow discount to exceed the eligible items amount or be negative
    const finalDiscount = Math.max(0, Math.min(calculatedDiscount, Math.round(eligibleAmount)));

    res.json({
      valid: true,
      coupon,
      discount: finalDiscount,
      discountAmount: finalDiscount,
      eligibleAmount: Math.round(eligibleAmount),
      applyTo: coupon.applyTo,
      eligibleProductIds: coupon.productIds,
      eligibleItemCount: eligibleItems.length
    });
  } catch (error) {
    next(error);
  }
};
