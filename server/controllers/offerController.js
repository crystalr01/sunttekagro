import prisma from '../config/prisma.js';
import { randomUUID } from 'crypto';

let schemaEnsured = false;
const ensureOfferSchema = async () => {
  if (schemaEnsured) return;
  try {
    await prisma.$executeRawUnsafe('ALTER TABLE "Offer" ADD COLUMN IF NOT EXISTS "buyQty" INTEGER DEFAULT 1;');
    await prisma.$executeRawUnsafe('ALTER TABLE "Offer" ADD COLUMN IF NOT EXISTS "getQty" INTEGER DEFAULT 1;');
    await prisma.$executeRawUnsafe('ALTER TABLE "Offer" ADD COLUMN IF NOT EXISTS "priority" INTEGER DEFAULT 0;');
    // Sync any existing offers where buyQty was default 1 based on tag
    await prisma.$executeRawUnsafe(`UPDATE "Offer" SET "buyQty" = 3, "getQty" = 4 WHERE (UPPER("tag") LIKE '%BUY 3 GET 4%' OR UPPER("title") LIKE '%BUY 3 GET 4%') AND ("buyQty" IS NULL OR "buyQty" = 1);`);
    await prisma.$executeRawUnsafe(`UPDATE "Offer" SET "buyQty" = 2, "getQty" = 3 WHERE (UPPER("tag") LIKE '%BUY 2 GET 3%' OR UPPER("title") LIKE '%BUY 2 GET 3%') AND ("buyQty" IS NULL OR "buyQty" = 1);`);
    await prisma.$executeRawUnsafe(`UPDATE "Offer" SET "buyQty" = 2, "getQty" = 1 WHERE (UPPER("tag") LIKE '%BUY 2 GET 1%' OR UPPER("title") LIKE '%BUY 2 GET 1%') AND ("buyQty" IS NULL OR "buyQty" = 1);`);
    await prisma.$executeRawUnsafe(`UPDATE "Offer" SET "buyQty" = 3, "getQty" = 1 WHERE (UPPER("tag") LIKE '%BUY 3 GET 1%' OR UPPER("title") LIKE '%BUY 3 GET 1%') AND ("buyQty" IS NULL OR "buyQty" = 1);`);
    schemaEnsured = true;
  } catch (e) {
    console.warn('Auto-migration warning for Offer table:', e?.message || e);
  }
};

/**
 * Format raw offer record from database to standard clean object
 */
const formatOffer = (raw) => {
  if (!raw) return null;
  const rawType = (raw.discountType || 'PERCENTAGE').toUpperCase();
  let discType = 'PERCENTAGE';
  if (rawType === 'FIXED') discType = 'FIXED';
  else if (rawType === 'BOGO' || rawType === 'BUY_X_GET_Y') discType = 'BOGO';

  const discVal = Number(raw.discountValue || 0);
  let buyQty = parseInt(raw.buyQty, 10);
  let getQty = parseInt(raw.getQty, 10);

  // Extract BOGO quantities from tag/title if raw values are 1 & 1 or missing
  const tagOrTitle = `${raw.tag || ''} ${raw.title || ''}`;
  const match = tagOrTitle.match(/BUY\s*(\d+)\s*GET\s*(\d+)/i);
  if (match) {
    const parsedBuy = parseInt(match[1], 10);
    const parsedGet = parseInt(match[2], 10);
    if (parsedBuy && parsedGet && (!buyQty || !getQty || (buyQty === 1 && getQty === 1 && (parsedBuy !== 1 || parsedGet !== 1)))) {
      buyQty = parsedBuy;
      getQty = parsedGet;
    }
  }

  buyQty = Math.max(1, buyQty || 1);
  getQty = Math.max(1, getQty || 1);

  let pIds = [];
  if (Array.isArray(raw.productIds)) {
    pIds = raw.productIds;
  } else if (typeof raw.productIds === 'string') {
    try {
      const parsed = JSON.parse(raw.productIds);
      pIds = Array.isArray(parsed) ? parsed : [raw.productIds];
    } catch {
      pIds = raw.productIds.split(',').map(s => s.trim()).filter(Boolean);
    }
  }

  return {
    id: raw.id,
    tag: raw.tag || (discType === 'BOGO' ? `BUY ${buyQty} GET ${getQty} FREE` : 'SPECIAL OFFER'),
    title: raw.title,
    subtitle: raw.subtitle || '',
    img: raw.img || '',
    link: raw.link || '/collections/fertilizers',
    discountType: discType,
    discountValue: discVal,
    buyQty,
    getQty,
    priority: raw.priority !== undefined && raw.priority !== null ? parseInt(raw.priority, 10) : 0,
    applyTo: (raw.applyTo || 'ALL').toUpperCase() === 'SPECIFIC' ? 'SPECIFIC' : 'ALL',
    productIds: pIds,
    minSpend: Number(raw.minSpend || 0),
    isActive: raw.isActive !== false,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt
  };
};

// @desc    Get all offers
// @route   GET /api/offers
export const getOffers = async (req, res, next) => {
  try {
    await ensureOfferSchema();
    const { activeOnly } = req.query;
    let query = 'SELECT * FROM "Offer"';
    const params = [];

    if (activeOnly === 'true') {
      query += ' WHERE "isActive" = true';
    }

    query += ' ORDER BY "createdAt" DESC';

    const rows = await prisma.$queryRawUnsafe(query, ...params);
    const formatted = rows.map(formatOffer);

    // Sort by priority rank ascending (1 = 1st position, 2 = 2nd, etc.). Priority 0 comes last.
    formatted.sort((a, b) => {
      const prioA = (a.priority && a.priority > 0) ? a.priority : 999999;
      const prioB = (b.priority && b.priority > 0) ? b.priority : 999999;
      if (prioA !== prioB) return prioA - prioB;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    res.json(formatted);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single offer by ID
// @route   GET /api/offers/:id
export const getOfferById = async (req, res, next) => {
  try {
    await ensureOfferSchema();
    const { id } = req.params;
    const rows = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Offer" WHERE "id" = $1 LIMIT 1
    `, id);

    if (!rows || rows.length === 0) {
      res.status(404);
      throw new Error('Offer not found');
    }

    res.json(formatOffer(rows[0]));
  } catch (error) {
    next(error);
  }
};

// @desc    Create new offer
// @route   POST /api/offers
export const createOffer = async (req, res, next) => {
  try {
    await ensureOfferSchema();
    const {
      tag,
      title,
      subtitle,
      img,
      link,
      discountType = 'PERCENTAGE',
      discountValue = 10,
      buyQty = 1,
      getQty = 1,
      priority = 0,
      applyTo = 'ALL',
      productIds = [],
      minSpend = 0,
      isActive = true
    } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      throw new Error('Please enter an offer title');
    }

    const rawType = (discountType || 'PERCENTAGE').toUpperCase();
    let typeNorm = 'PERCENTAGE';
    if (rawType === 'FIXED') typeNorm = 'FIXED';
    else if (rawType === 'BOGO' || rawType === 'BUY_X_GET_Y') typeNorm = 'BOGO';

    const cleanBuyQty = Math.max(1, parseInt(buyQty, 10) || 1);
    const cleanGetQty = Math.max(1, parseInt(getQty, 10) || 1);
    const cleanPriority = Math.max(0, parseInt(priority, 10) || 0);

    let val = parseFloat(discountValue);
    if (typeNorm === 'BOGO') {
      val = isNaN(val) ? 0 : val;
    } else {
      if (isNaN(val) || val <= 0) {
        res.status(400);
        throw new Error('Please enter a valid positive discount value');
      }

      if (typeNorm === 'PERCENTAGE' && val > 100) {
        res.status(400);
        throw new Error('Percentage discount cannot exceed 100%');
      }
    }

    const applyToNorm = applyTo?.toUpperCase() === 'SPECIFIC' ? 'SPECIFIC' : 'ALL';
    const cleanProductIds = Array.isArray(productIds) ? productIds.filter(Boolean) : [];

    if (applyToNorm === 'SPECIFIC' && cleanProductIds.length === 0) {
      res.status(400);
      throw new Error('Please select at least one product for a product-specific offer');
    }

    const minSpendNum = Math.max(0, parseFloat(minSpend) || 0);
    const activeBool = isActive !== undefined ? Boolean(isActive) : true;
    const newId = randomUUID();

    await prisma.$executeRawUnsafe(`
      INSERT INTO "Offer" (
        "id", "tag", "title", "subtitle", "img", "link",
        "discountType", "discountValue", "buyQty", "getQty", "priority", "applyTo", "productIds",
        "minSpend", "isActive", "createdAt", "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
    `,
      newId,
      tag?.trim() || (typeNorm === 'BOGO' ? `BUY ${cleanBuyQty} GET ${cleanGetQty} FREE` : 'SPECIAL OFFER'),
      title.trim(),
      subtitle?.trim() || '',
      img?.trim() || '',
      link?.trim() || '/collections/fertilizers',
      typeNorm,
      val,
      cleanBuyQty,
      cleanGetQty,
      cleanPriority,
      applyToNorm,
      cleanProductIds,
      minSpendNum,
      activeBool
    );

    const created = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Offer" WHERE "id" = $1 LIMIT 1
    `, newId);

    res.status(201).json(formatOffer(created[0]));
  } catch (error) {
    next(error);
  }
};

// @desc    Update existing offer
// @route   PUT /api/offers/:id
export const updateOffer = async (req, res, next) => {
  try {
    await ensureOfferSchema();
    const { id } = req.params;
    const {
      tag,
      title,
      subtitle,
      img,
      link,
      discountType,
      discountValue,
      buyQty,
      getQty,
      priority,
      applyTo,
      productIds,
      minSpend,
      isActive
    } = req.body;

    const existing = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Offer" WHERE "id" = $1 LIMIT 1
    `, id);

    if (!existing || existing.length === 0) {
      res.status(404);
      throw new Error('Offer not found');
    }

    const current = existing[0];
    const cleanTitle = title !== undefined ? title.trim() : current.title;
    if (!cleanTitle) {
      res.status(400);
      throw new Error('Offer title cannot be empty');
    }

    const rawType = discountType !== undefined
      ? discountType?.toUpperCase()
      : (current.discountType || 'PERCENTAGE').toUpperCase();
    let typeNorm = 'PERCENTAGE';
    if (rawType === 'FIXED') typeNorm = 'FIXED';
    else if (rawType === 'BOGO' || rawType === 'BUY_X_GET_Y') typeNorm = 'BOGO';

    const cleanBuyQty = buyQty !== undefined
      ? Math.max(1, parseInt(buyQty, 10) || 1)
      : (current.buyQty || 1);
    const cleanGetQty = getQty !== undefined
      ? Math.max(1, parseInt(getQty, 10) || 1)
      : (current.getQty || 1);
    const cleanPriority = priority !== undefined
      ? Math.max(0, parseInt(priority, 10) || 0)
      : (current.priority || 0);

    let val = discountValue !== undefined
      ? parseFloat(discountValue)
      : Number(current.discountValue || 0);

    if (typeNorm === 'BOGO') {
      val = isNaN(val) ? 0 : val;
    } else {
      if (isNaN(val) || val <= 0) {
        res.status(400);
        throw new Error('Please enter a valid positive discount value');
      }

      if (typeNorm === 'PERCENTAGE' && val > 100) {
        res.status(400);
        throw new Error('Percentage discount cannot exceed 100%');
      }
    }

    const applyToNorm = applyTo !== undefined
      ? (applyTo?.toUpperCase() === 'SPECIFIC' ? 'SPECIFIC' : 'ALL')
      : current.applyTo;

    const cleanProductIds = productIds !== undefined
      ? (Array.isArray(productIds) ? productIds.filter(Boolean) : [])
      : (Array.isArray(current.productIds) ? current.productIds : []);

    if (applyToNorm === 'SPECIFIC' && cleanProductIds.length === 0) {
      res.status(400);
      throw new Error('Please select at least one product for a product-specific offer');
    }

    const minSpendNum = minSpend !== undefined ? Math.max(0, parseFloat(minSpend) || 0) : Number(current.minSpend || 0);
    const activeBool = isActive !== undefined ? Boolean(isActive) : current.isActive;
    const cleanTag = tag !== undefined ? tag.trim() : current.tag;
    const cleanSubtitle = subtitle !== undefined ? subtitle.trim() : current.subtitle;
    const cleanImg = img !== undefined ? img.trim() : current.img;
    const cleanLink = link !== undefined ? link.trim() : current.link;

    await prisma.$executeRawUnsafe(`
      UPDATE "Offer" SET
        "tag" = $1,
        "title" = $2,
        "subtitle" = $3,
        "img" = $4,
        "link" = $5,
        "discountType" = $6,
        "discountValue" = $7,
        "buyQty" = $8,
        "getQty" = $9,
        "priority" = $10,
        "applyTo" = $11,
        "productIds" = $12,
        "minSpend" = $13,
        "isActive" = $14,
        "updatedAt" = NOW()
      WHERE "id" = $15
    `,
      cleanTag,
      cleanTitle,
      cleanSubtitle,
      cleanImg,
      cleanLink,
      typeNorm,
      val,
      cleanBuyQty,
      cleanGetQty,
      cleanPriority,
      applyToNorm,
      cleanProductIds,
      minSpendNum,
      activeBool,
      id
    );

    const updated = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Offer" WHERE "id" = $1 LIMIT 1
    `, id);

    res.json(formatOffer(updated[0]));
  } catch (error) {
    next(error);
  }
};

// @desc    Delete offer
// @route   DELETE /api/offers/:id
export const deleteOffer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.$queryRawUnsafe(`
      SELECT "id" FROM "Offer" WHERE "id" = $1 LIMIT 1
    `, id);

    if (!existing || existing.length === 0) {
      res.status(404);
      throw new Error('Offer not found');
    }

    await prisma.$executeRawUnsafe(`DELETE FROM "Offer" WHERE "id" = $1`, id);
    res.json({ message: 'Offer deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Validate offer against cart items and calculate exact discount
// @route   POST /api/offers/validate
export const validateOffer = async (req, res, next) => {
  try {
    await ensureOfferSchema();
    const { offerId, items = [], totalPrice = 0 } = req.body;

    if (!offerId) {
      res.status(400);
      throw new Error('Please provide an offer ID');
    }

    const rows = await prisma.$queryRawUnsafe(`
      SELECT * FROM "Offer" WHERE "id" = $1 LIMIT 1
    `, String(offerId));

    if (!rows || rows.length === 0) {
      res.status(404);
      throw new Error('The selected offer is invalid or does not exist.');
    }

    const offer = formatOffer(rows[0]);

    if (!offer.isActive) {
      res.status(400);
      throw new Error(`Offer "${offer.title}" is currently inactive.`);
    }

    const totalOrderNum = Number(totalPrice || 0);
    if (totalOrderNum < offer.minSpend) {
      res.status(400);
      throw new Error(`Offer "${offer.title}" requires a minimum order of ₹${offer.minSpend.toLocaleString('en-IN')}.`);
    }

    // Product eligibility validation
    let eligibleAmount = 0;
    let eligibleItems = [];
    const cartItems = Array.isArray(items) ? items : [];

    if (offer.applyTo === 'SPECIFIC') {
      const allowedIds = (offer.productIds || []).map(id => String(id).toLowerCase());

      eligibleItems = cartItems.filter(item => {
        const pId = String(item.productId || item.id || '').toLowerCase();
        const pSlug = String(item.slug || '').toLowerCase();
        return allowedIds.includes(pId) || allowedIds.includes(pSlug);
      });

      if (eligibleItems.length === 0) {
        let productNames = [];
        if (offer.productIds.length > 0) {
          try {
            const matchedProducts = await prisma.product.findMany({
              where: {
                OR: [
                  { id: { in: offer.productIds } },
                  { slug: { in: offer.productIds } }
                ]
              },
              select: { name: true }
            });
            productNames = matchedProducts.map(p => p.name);
          } catch (e) {
            console.error('Failed to lookup product names for offer:', e);
          }
        }

        const productNamesText = productNames.length > 0
          ? productNames.join(', ')
          : 'the designated product(s)';

        res.status(400);
        throw new Error(`Offer "${offer.title}" is valid only for: ${productNamesText}. Please add eligible items to your cart.`);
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
    if (offer.discountType === 'BOGO') {
      const buyQty = Math.max(1, offer.buyQty || 1);
      const getQty = Math.max(1, offer.getQty || 1);
      const bundleSize = buyQty + getQty;

      // Expand all eligible items into individual units with prices
      const individualUnits = [];
      eligibleItems.forEach(item => {
        const pPrice = Number(item.price || 0);
        const pQty = Math.max(1, Number(item.quantity || 1));
        for (let i = 0; i < pQty; i++) {
          individualUnits.push(pPrice);
        }
      });

      const totalEligibleQty = individualUnits.length;
      if (totalEligibleQty < bundleSize) {
        const needed = bundleSize - totalEligibleQty;
        res.status(400);
        throw new Error(`Offer requires purchasing at least ${bundleSize} items (Buy ${buyQty} Get ${getQty} Free). Please add ${needed} more eligible item${needed > 1 ? 's' : ''} to your cart.`);
      }

      // Sort prices ascending so customer gets the best deal (cheapest items free)
      individualUnits.sort((a, b) => a - b);
      const bundles = Math.floor(totalEligibleQty / bundleSize);
      const freeUnitsCount = bundles * getQty;
      const freeUnits = individualUnits.slice(0, freeUnitsCount);
      calculatedDiscount = Math.round(freeUnits.reduce((sum, p) => sum + p, 0));
    } else if (offer.discountType === 'PERCENTAGE') {
      calculatedDiscount = Math.round((eligibleAmount * offer.discountValue) / 100);
    } else {
      // FIXED
      calculatedDiscount = Math.round(offer.discountValue);
    }

    // Never allow discount to exceed the eligible items amount or be negative
    const finalDiscount = Math.max(0, Math.min(calculatedDiscount, Math.round(eligibleAmount)));

    res.json({
      valid: true,
      offer,
      discount: finalDiscount,
      discountAmount: finalDiscount,
      eligibleAmount: Math.round(eligibleAmount),
      applyTo: offer.applyTo,
      eligibleProductIds: offer.productIds,
      eligibleItemCount: eligibleItems.length
    });
  } catch (error) {
    next(error);
  }
};
