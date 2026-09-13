import prisma from '../config/prisma.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const GIFTS_BACKUP_FILE = path.resolve(__dirname, '../data/gifts.json');

// Ensure DB table exists on module load
const ensureGiftTableExists = async () => {
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Gift" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "giftProductId" TEXT NOT NULL,
        "giftProductName" TEXT,
        "giftProductImage" TEXT,
        "giftProductPrice" DOUBLE PRECISION DEFAULT 0,
        "giftType" TEXT NOT NULL,
        "triggerProductId" TEXT,
        "triggerProductName" TEXT,
        "triggerProductMinQty" INTEGER DEFAULT 1,
        "minAmount" DOUBLE PRECISION DEFAULT 0,
        "quantity" INTEGER DEFAULT 1,
        "startDate" TIMESTAMP(3),
        "endDate" TIMESTAMP(3),
        "isActive" BOOLEAN DEFAULT true,
        "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Gift" ADD COLUMN IF NOT EXISTS "triggerProductMinQty" INTEGER DEFAULT 1;
      ALTER TABLE "Gift" ALTER COLUMN "giftProductId" DROP NOT NULL;
    `).catch(() => {});
  } catch (err) {
    console.warn('[GIFT DB] Could not verify/create Gift table directly, relying on file backup fallback:', err.message);
  }
};
ensureGiftTableExists();

// Helper: read gifts from JSON backup
const readGiftsFromFile = () => {
  try {
    if (fs.existsSync(GIFTS_BACKUP_FILE)) {
      const content = fs.readFileSync(GIFTS_BACKUP_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('Error reading gifts backup file:', err.message);
  }
  return [];
};

// Helper: write gifts to JSON backup
const writeGiftsToFile = (gifts) => {
  try {
    const dir = path.dirname(GIFTS_BACKUP_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(GIFTS_BACKUP_FILE, JSON.stringify(gifts, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing gifts backup file:', err.message);
  }
};

/**
 * Format a raw gift record
 */
const formatGift = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    name: raw.name,
    giftProductId: raw.giftProductId,
    giftProductName: raw.giftProductName || '',
    giftProductImage: raw.giftProductImage || '',
    giftProductPrice: Number(raw.giftProductPrice || 0),
    giftType: raw.giftType === 'PRODUCT_BASED' ? 'PRODUCT_BASED' : 'MIN_AMOUNT_BASED',
    triggerProductId: raw.triggerProductId || null,
    triggerProductName: raw.triggerProductName || '',
    triggerProductMinQty: Math.max(1, parseInt(raw.triggerProductMinQty || raw.triggerProductQty || 1, 10)),
    minAmount: Number(raw.minAmount || 0),
    quantity: Math.max(1, parseInt(raw.quantity, 10) || 1),
    startDate: raw.startDate ? new Date(raw.startDate).toISOString() : null,
    endDate: raw.endDate ? new Date(raw.endDate).toISOString() : null,
    isActive: raw.isActive !== false,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt
  };
};

/**
 * Helper to fetch all gifts from DB with fallback to JSON file
 */
export const getStoredGifts = async (activeOnly = false) => {
  try {
    let query = 'SELECT * FROM "Gift"';
    const conditions = [];
    if (activeOnly) {
      conditions.push('"isActive" = true');
    }
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    query += ' ORDER BY "createdAt" DESC';

    const rows = await prisma.$queryRawUnsafe(query);
    if (rows.length === 0) {
      const fileGifts = readGiftsFromFile();
      if (fileGifts.length > 0) {
        for (const g of fileGifts) {
          try {
            await prisma.$executeRawUnsafe(`
              INSERT INTO "Gift" ("id", "name", "giftProductId", "giftProductName", "giftProductImage", "giftProductPrice", "giftType", "triggerProductId", "triggerProductName", "triggerProductMinQty", "minAmount", "quantity", "startDate", "endDate", "isActive", "createdAt", "updatedAt")
              VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
              ON CONFLICT ("id") DO NOTHING;
            `, g.id, g.name, g.giftProductId, g.giftProductName, g.giftProductImage, g.giftProductPrice, g.giftType, g.triggerProductId || null, g.triggerProductName || null, g.triggerProductMinQty || 1, g.minAmount || 0, g.quantity || 1, g.startDate ? new Date(g.startDate) : null, g.endDate ? new Date(g.endDate) : null, g.isActive !== false, new Date(g.createdAt || Date.now()), new Date(g.updatedAt || Date.now()));
          } catch (e) {
            // Ignore error
          }
        }
        if (activeOnly) {
          const now = new Date();
          return fileGifts.filter(g => {
            if (!g.isActive) return false;
            if (g.startDate && new Date(g.startDate) > now) return false;
            if (g.endDate && new Date(g.endDate) < now) return false;
            return true;
          });
        }
        return fileGifts;
      }
    }
    const formatted = rows.map(formatGift);
    // Keep backup file in sync
    if (!activeOnly && formatted.length > 0) {
      writeGiftsToFile(formatted);
    }
    return formatted;
  } catch (err) {
    console.warn('[GIFT DB] Falling back to file storage:', err.message);
    const fileGifts = readGiftsFromFile();
    if (activeOnly) {
      const now = new Date();
      return fileGifts.filter(g => {
        if (!g.isActive) return false;
        if (g.startDate && new Date(g.startDate) > now) return false;
        if (g.endDate && new Date(g.endDate) < now) return false;
        return true;
      });
    }
    return fileGifts;
  }
};

// @desc    Get all gift rules
// @route   GET /api/gifts
// @access  Public / Admin
export const getGifts = async (req, res, next) => {
  try {
    const activeOnly = req.query.activeOnly === 'true';
    const gifts = await getStoredGifts(activeOnly);

    if (activeOnly) {
      const now = new Date();
      const validGifts = gifts.filter(g => {
        if (!g.isActive) return false;
        if (g.startDate && new Date(g.startDate) > now) return false;
        if (g.endDate && new Date(g.endDate) < now) return false;
        return true;
      });
      return res.json({ success: true, gifts: validGifts });
    }

    res.json({ success: true, gifts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single gift by ID
// @route   GET /api/gifts/:id
// @access  Public / Admin
export const getGiftById = async (req, res, next) => {
  try {
    const { id } = req.params;
    try {
      const rows = await prisma.$queryRawUnsafe('SELECT * FROM "Gift" WHERE "id" = $1 LIMIT 1', id);
      if (rows && rows.length > 0) {
        return res.json({ success: true, gift: formatGift(rows[0]) });
      }
    } catch {}

    const fileGifts = readGiftsFromFile();
    const found = fileGifts.find(g => g.id === id);
    if (!found) {
      res.status(404);
      throw new Error('Gift rule not found');
    }
    res.json({ success: true, gift: found });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new gift rule
// @route   POST /api/gifts
// @access  Admin
export const createGift = async (req, res, next) => {
  try {
    const {
      name,
      giftProductName,
      giftProductId,
      giftProductImage,
      giftProductPrice,
      giftType,
      triggerProductId,
      triggerProductMinQty = 1,
      minAmount,
      quantity = 1,
      startDate,
      endDate,
      isActive = true
    } = req.body;

    const resolvedGiftName = (giftProductName || name || '').trim();
    if (!resolvedGiftName) {
      res.status(400);
      throw new Error('Please enter the name of the gift');
    }

    const resolvedTitle = (name && name.trim()) ? name.trim() : `Free ${resolvedGiftName}`;

    // Look up gift product from DB if ID is provided
    let giftProduct = null;
    if (giftProductId) {
      try {
        giftProduct = await prisma.product.findUnique({
          where: { id: giftProductId },
          select: { id: true, name: true, image: true, price: true }
        });
      } catch {}
    }

    const normType = giftType === 'PRODUCT_BASED' ? 'PRODUCT_BASED' : 'MIN_AMOUNT_BASED';

    let triggerProduct = null;
    if (normType === 'PRODUCT_BASED') {
      if (!triggerProductId) {
        res.status(400);
        throw new Error('Please select a trigger product for product-based gift');
      }
      try {
        triggerProduct = await prisma.product.findUnique({
          where: { id: triggerProductId },
          select: { id: true, name: true }
        });
      } catch {}
    } else {
      if (minAmount === undefined || isNaN(parseFloat(minAmount)) || parseFloat(minAmount) < 0) {
        res.status(400);
        throw new Error('Please enter a valid minimum purchase amount');
      }
    }

    const giftId = randomUUID();
    const giftQty = Math.max(1, parseInt(quantity, 10) || 1);
    const triggerMinQty = normType === 'PRODUCT_BASED' ? Math.max(1, parseInt(triggerProductMinQty, 10) || 1) : 1;
    const minAmtVal = normType === 'MIN_AMOUNT_BASED' ? Math.max(0, parseFloat(minAmount) || 0) : 0;
    const startDt = startDate ? new Date(startDate) : null;
    const endDt = endDate ? new Date(endDate) : null;
    const activeVal = isActive !== false;

    const newGift = {
      id: giftId,
      name: resolvedTitle,
      giftProductId: giftProductId || null,
      giftProductName: resolvedGiftName,
      giftProductImage: giftProductImage || (giftProduct ? giftProduct.image : 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300&h=300&fit=crop'),
      giftProductPrice: Number(giftProductPrice !== undefined && giftProductPrice !== '' ? giftProductPrice : (giftProduct ? giftProduct.price : 0)),
      giftType: normType,
      triggerProductId: normType === 'PRODUCT_BASED' ? triggerProductId : null,
      triggerProductName: triggerProduct ? triggerProduct.name : (req.body.triggerProductName || null),
      triggerProductMinQty: triggerMinQty,
      minAmount: minAmtVal,
      quantity: giftQty,
      startDate: startDt ? startDt.toISOString() : null,
      endDate: endDt ? endDt.toISOString() : null,
      isActive: activeVal,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Insert into DB
    try {
      await prisma.$executeRawUnsafe(`
        INSERT INTO "Gift" (
          "id", "name", "giftProductId", "giftProductName", "giftProductImage",
          "giftProductPrice", "giftType", "triggerProductId", "triggerProductName",
          "triggerProductMinQty", "minAmount", "quantity", "startDate", "endDate",
          "isActive", "createdAt", "updatedAt"
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
      `,
        newGift.id,
        newGift.name,
        newGift.giftProductId,
        newGift.giftProductName,
        newGift.giftProductImage,
        newGift.giftProductPrice,
        newGift.giftType,
        newGift.triggerProductId,
        newGift.triggerProductName,
        newGift.triggerProductMinQty,
        newGift.minAmount,
        newGift.quantity,
        startDt,
        endDt,
        newGift.isActive
      );
    } catch (dbErr) {
      console.warn('[GIFT DB] Insert error, persisting to file backup:', dbErr.message);
    }

    // Always update backup file
    const currentFileGifts = readGiftsFromFile();
    writeGiftsToFile([newGift, ...currentFileGifts.filter(g => g.id !== giftId)]);

    res.status(201).json({ success: true, message: 'Gift rule created successfully', gift: newGift });
  } catch (error) {
    next(error);
  }
};

// @desc    Update existing gift rule
// @route   PUT /api/gifts/:id
// @access  Admin
export const updateGift = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      giftProductId,
      giftType,
      triggerProductId,
      triggerProductMinQty,
      minAmount,
      quantity,
      startDate,
      endDate,
      isActive
    } = req.body;

    let existing = null;
    try {
      const rows = await prisma.$queryRawUnsafe('SELECT * FROM "Gift" WHERE "id" = $1 LIMIT 1', id);
      if (rows && rows.length > 0) existing = formatGift(rows[0]);
    } catch {}

    if (!existing) {
      const fileGifts = readGiftsFromFile();
      existing = fileGifts.find(g => g.id === id);
    }

    if (!existing) {
      res.status(404);
      throw new Error('Gift rule not found');
    }

    const updatedName = name !== undefined ? name.trim() : existing.name;
    const updatedGiftProductId = giftProductId || existing.giftProductId;
    const updatedType = giftType !== undefined ? (giftType === 'PRODUCT_BASED' ? 'PRODUCT_BASED' : 'MIN_AMOUNT_BASED') : existing.giftType;

    let giftProduct = null;
    if (updatedGiftProductId !== existing.giftProductId) {
      try {
        giftProduct = await prisma.product.findUnique({
          where: { id: updatedGiftProductId },
          select: { id: true, name: true, image: true, price: true }
        });
      } catch {}
    }

    let triggerProduct = null;
    const updatedTriggerProductId = updatedType === 'PRODUCT_BASED' ? (triggerProductId || existing.triggerProductId) : null;
    if (updatedType === 'PRODUCT_BASED' && updatedTriggerProductId) {
      try {
        triggerProduct = await prisma.product.findUnique({
          where: { id: updatedTriggerProductId },
          select: { id: true, name: true }
        });
      } catch {}
    }

    const updatedTriggerProductMinQty = updatedType === 'PRODUCT_BASED'
      ? (triggerProductMinQty !== undefined ? Math.max(1, parseInt(triggerProductMinQty, 10) || 1) : (existing.triggerProductMinQty || 1))
      : 1;

    const updatedMinAmount = updatedType === 'MIN_AMOUNT_BASED'
      ? (minAmount !== undefined ? Math.max(0, parseFloat(minAmount) || 0) : existing.minAmount)
      : 0;

    const updatedQty = quantity !== undefined ? Math.max(1, parseInt(quantity, 10) || 1) : existing.quantity;
    const updatedStart = startDate !== undefined ? (startDate ? new Date(startDate) : null) : (existing.startDate ? new Date(existing.startDate) : null);
    const updatedEnd = endDate !== undefined ? (endDate ? new Date(endDate) : null) : (existing.endDate ? new Date(existing.endDate) : null);
    const updatedActive = isActive !== undefined ? Boolean(isActive) : existing.isActive;

    const updatedGift = {
      ...existing,
      name: updatedName,
      giftProductId: updatedGiftProductId,
      giftProductName: giftProduct ? giftProduct.name : (req.body.giftProductName || existing.giftProductName),
      giftProductImage: giftProduct ? giftProduct.image : (req.body.giftProductImage || existing.giftProductImage),
      giftProductPrice: giftProduct ? Number(giftProduct.price) : (req.body.giftProductPrice !== undefined ? Number(req.body.giftProductPrice) : existing.giftProductPrice),
      giftType: updatedType,
      triggerProductId: updatedTriggerProductId,
      triggerProductName: triggerProduct ? triggerProduct.name : (req.body.triggerProductName || existing.triggerProductName),
      triggerProductMinQty: updatedTriggerProductMinQty,
      minAmount: updatedMinAmount,
      quantity: updatedQty,
      startDate: updatedStart ? updatedStart.toISOString() : null,
      endDate: updatedEnd ? updatedEnd.toISOString() : null,
      isActive: updatedActive,
      updatedAt: new Date().toISOString()
    };

    try {
      await prisma.$executeRawUnsafe(`
        UPDATE "Gift" SET
          "name" = $1,
          "giftProductId" = $2,
          "giftProductName" = $3,
          "giftProductImage" = $4,
          "giftProductPrice" = $5,
          "giftType" = $6,
          "triggerProductId" = $7,
          "triggerProductName" = $8,
          "triggerProductMinQty" = $9,
          "minAmount" = $10,
          "quantity" = $11,
          "startDate" = $12,
          "endDate" = $13,
          "isActive" = $14,
          "updatedAt" = NOW()
        WHERE "id" = $15
      `,
        updatedGift.name,
        updatedGift.giftProductId,
        updatedGift.giftProductName,
        updatedGift.giftProductImage,
        updatedGift.giftProductPrice,
        updatedGift.giftType,
        updatedGift.triggerProductId,
        updatedGift.triggerProductName,
        updatedGift.triggerProductMinQty,
        updatedGift.minAmount,
        updatedGift.quantity,
        updatedStart,
        updatedEnd,
        updatedGift.isActive,
        id
      );
    } catch (dbErr) {
      console.warn('[GIFT DB] Update error, writing to file backup:', dbErr.message);
    }

    const fileGifts = readGiftsFromFile();
    const idx = fileGifts.findIndex(g => g.id === id);
    if (idx >= 0) fileGifts[idx] = updatedGift;
    else fileGifts.unshift(updatedGift);
    writeGiftsToFile(fileGifts);

    res.json({ success: true, message: 'Gift rule updated successfully', gift: updatedGift });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle gift active status
// @route   PATCH /api/gifts/:id/toggle
// @access  Admin
export const toggleGiftStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    let currentActive = true;

    try {
      const rows = await prisma.$queryRawUnsafe('SELECT "isActive" FROM "Gift" WHERE "id" = $1 LIMIT 1', id);
      if (rows && rows.length > 0) {
        currentActive = rows[0].isActive !== false;
      }
    } catch {}

    const newActive = !currentActive;

    try {
      await prisma.$executeRawUnsafe('UPDATE "Gift" SET "isActive" = $1, "updatedAt" = NOW() WHERE "id" = $2', newActive, id);
    } catch {}

    const fileGifts = readGiftsFromFile();
    const found = fileGifts.find(g => g.id === id);
    if (found) {
      found.isActive = newActive;
      found.updatedAt = new Date().toISOString();
      writeGiftsToFile(fileGifts);
    }

    res.json({ success: true, message: `Gift is now ${newActive ? 'Active' : 'Inactive'}`, isActive: newActive });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete gift rule
// @route   DELETE /api/gifts/:id
// @access  Admin
export const deleteGift = async (req, res, next) => {
  try {
    const { id } = req.params;
    try {
      await prisma.$executeRawUnsafe('DELETE FROM "Gift" WHERE "id" = $1', id);
    } catch {}

    const fileGifts = readGiftsFromFile();
    const filtered = fileGifts.filter(g => g.id !== id);
    writeGiftsToFile(filtered);

    res.json({ success: true, message: 'Gift rule deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Evaluate cart items & subtotal to return eligible free gifts
// @route   POST /api/gifts/evaluate
// @access  Public
export const evaluateGifts = async (req, res, next) => {
  try {
    const { items = [], subtotal = 0 } = req.body;
    const activeGifts = await getStoredGifts(true);
    const now = new Date();

    // Filter by date validity
    const validRules = activeGifts.filter(g => {
      if (!g.isActive) return false;
      if (g.startDate && new Date(g.startDate) > now) return false;
      if (g.endDate && new Date(g.endDate) < now) return false;
      return true;
    });

    const eligibleGifts = evaluateCartForGifts(items, subtotal, validRules);
    res.json({ success: true, eligibleGifts });
  } catch (error) {
    next(error);
  }
};

/**
 * Pure evaluation function used by both evaluateGifts and orderController
 */
export const evaluateCartForGifts = (items = [], subtotal = 0, giftRules = []) => {
  // Only consider non-gift items when calculating eligibility
  const nonGiftItems = (Array.isArray(items) ? items : []).filter(item => !item.isFreeGift);

  const nonGiftSubtotal = nonGiftItems.reduce((sum, item) => {
    const pPrice = Number(item.variant?.price || item.price || 0);
    const pQty = Number(item.quantity || 1);
    return sum + (pPrice * pQty);
  }, 0);

  const effectiveSubtotal = subtotal > 0 ? Number(subtotal) : nonGiftSubtotal;

  const eligibleGifts = [];
  const addedGiftProductIds = new Set();

  for (const rule of giftRules) {
    if (!rule.isActive) continue;

    let isEligible = false;

    if (rule.giftType === 'PRODUCT_BASED') {
      const triggerId = String(rule.triggerProductId || '').toLowerCase();
      const requiredQty = Math.max(1, parseInt(rule.triggerProductMinQty || rule.triggerProductQty || 1, 10));
      const matchingItems = nonGiftItems.filter(item => {
        const pId = String(item.productId || item.id || '').toLowerCase();
        const pSlug = String(item.slug || '').toLowerCase();
        return (pId === triggerId || pSlug === triggerId);
      });
      const totalTriggerQty = matchingItems.reduce((acc, it) => acc + Number(it.quantity || 1), 0);
      if (totalTriggerQty >= requiredQty) {
        isEligible = true;
      }
    } else if (rule.giftType === 'MIN_AMOUNT_BASED') {
      if (effectiveSubtotal >= Number(rule.minAmount || 0)) {
        isEligible = true;
      }
    }

    if (isEligible) {
      // Prevent duplicate gifts of the same gift product or custom gift name
      const giftKey = rule.giftProductId || rule.giftProductName || rule.name || rule.id;
      if (!addedGiftProductIds.has(giftKey)) {
        addedGiftProductIds.add(giftKey);
        eligibleGifts.push({
          id: `gift-${rule.id}`,
          giftRuleId: rule.id,
          giftRuleName: rule.name,
          giftType: rule.giftType,
          productId: rule.giftProductId || null,
          name: rule.giftProductName || rule.name || 'Free Gift Item',
          image: rule.giftProductImage || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300&h=300&fit=crop',
          originalPrice: Number(rule.giftProductPrice || 0),
          price: 0,
          quantity: Math.max(1, rule.quantity || 1),
          isFreeGift: true,
          courierType: 'included',
          courierCharge: 0
        });
      }
    }
  }

  return eligibleGifts;
};
