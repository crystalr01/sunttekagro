import prisma from '../config/prisma.js';
import QRCode from 'qrcode';

// @desc    Fetch all products with filtering, search & sorting
// @route   GET /api/products
export const getProducts = async (req, res, next) => {
  try {
    const { category, search, minPrice, maxPrice, sort } = req.query;

    let where = {};

    if (category && category !== 'plants') {
      where.OR = [
        { category: category },
        { tags: { has: category } }
      ];
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    let orderBy = [{ createdAt: 'desc' }];
    if (sort === 'price-asc') orderBy = [{ price: 'asc' }];
    if (sort === 'price-desc') orderBy = [{ price: 'desc' }];
    if (sort === 'rating') orderBy = [{ rating: 'desc' }];

    let products = await prisma.product.findMany({
      where,
      orderBy
    });

    // Sort by priority rank ascending (1 = 1st position, 2 = 2nd, etc.). Priority 0 comes last.
    products.sort((a, b) => {
      const prioA = (a.priority && a.priority > 0) ? a.priority : 999999;
      const prioB = (b.priority && b.priority > 0) ? b.priority : 999999;
      if (prioA !== prioB) return prioA - prioB;

      if (!sort || sort === 'newest') {
        if (a.badge === 'Bestseller' && b.badge !== 'Bestseller') return -1;
        if (a.badge !== 'Bestseller' && b.badge === 'Bestseller') return 1;
      }
      return 0;
    });

    res.json(products);
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch single product by slug
// @route   GET /api/products/:slug
export const getProductBySlug = async (req, res, next) => {
  try {
    const param = req.params.slug;
    let product = await prisma.product.findUnique({
      where: { slug: param }
    });

    if (!product) {
      // Try finding by UUID / ID if valid
      product = await prisma.product.findUnique({
        where: { id: param }
      }).catch(() => null);
    }

    if (!product) {
      // Case insensitive fallback search
      product = await prisma.product.findFirst({
        where: {
          OR: [
            { slug: { equals: param, mode: 'insensitive' } },
            { id: param }
          ]
        }
      });
    }

    if (product) {
      res.json(product);
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create new product (Admin)
// @route   POST /api/products
export const createProduct = async (req, res, next) => {
  try {
    const { name, slug, subtitle, price, mrp, priority, rewardPoints, category, image, description, badge, careGuide, variants, tags, gallery } = req.body;

    let cleanSlug = (slug || name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || `product-${Date.now()}`;
    const existingSlug = await prisma.product.findUnique({ where: { slug: cleanSlug } });
    if (existingSlug) {
      cleanSlug = `${cleanSlug}-${Date.now().toString().slice(-4)}`;
    }
    const priceNum = parseFloat(price) || 0;
    const mrpNum = mrp ? parseFloat(mrp) : Math.round(priceNum * 1.3);
    const priorityNum = parseInt(priority, 10) || 0;
    const rewardPointsNum = parseInt(rewardPoints, 10) || 0;

    const product = await prisma.product.create({
      data: {
        name: name || 'Untitled Plant',
        slug: cleanSlug,
        subtitle: subtitle || null,
        price: priceNum,
        mrp: mrpNum,
        priority: priorityNum,
        rewardPoints: rewardPointsNum,
        category: category || 'indoor-plants',
        image: image || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&h=600&fit=crop',
        description: description || `${name} is a vibrant and healthy plant suitable for home and office spaces.`,
        badge: badge || null,
        careGuide: careGuide || null,
        variants: variants || null,
        gallery: Array.isArray(gallery) ? gallery : [],
        tags: Array.isArray(tags) ? tags : [category || 'indoor-plants']
      }
    });

    try {
      const baseUrl = req.body.frontendUrl || req.headers.origin || 'http://localhost:5173';
      const qrCodeUrl = `${baseUrl}/products/${product.slug}`;
      const qrCodeData = await QRCode.toDataURL(qrCodeUrl);
      
      const updatedProduct = await prisma.product.update({
        where: { id: product.id },
        data: { qrCode: qrCodeData }
      });
      res.status(201).json(updatedProduct);
    } catch (qrError) {
      console.error('Error generating QR code:', qrError);
      res.status(201).json(product);
    }
  } catch (error) {
    if (error.code === 'P2002') {
      res.status(400);
      return next(new Error('A product with this slug already exists. Please choose a different name.'));
    }
    next(error);
  }
};

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
export const updateProduct = async (req, res, next) => {
  try {
    const { name, slug, subtitle, price, mrp, priority, rewardPoints, rating, reviews, category, tags, image, description, badge, careGuide, variants, qrCode, gallery } = req.body;
    
    const data = {};
    if (name !== undefined) data.name = name;
    if (slug !== undefined) {
      let cleanSlug = slug.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      if (cleanSlug) {
        const existing = await prisma.product.findFirst({
          where: {
            slug: cleanSlug,
            NOT: { id: req.params.id }
          }
        });
        if (existing) {
          cleanSlug = `${cleanSlug}-${Date.now().toString().slice(-4)}`;
        }
        data.slug = cleanSlug;
      }
    }
    if (subtitle !== undefined) {
      data.subtitle = (typeof subtitle === 'string' && subtitle.trim()) ? subtitle.trim() : null;
    }
    if (price !== undefined) data.price = parseFloat(price);
    if (mrp !== undefined) data.mrp = parseFloat(mrp);
    if (priority !== undefined) data.priority = parseInt(priority, 10) || 0;
    if (rewardPoints !== undefined) data.rewardPoints = parseInt(rewardPoints, 10) || 0;
    if (rating !== undefined) data.rating = parseFloat(rating);
    if (reviews !== undefined) data.reviews = parseInt(reviews, 10);
    if (category !== undefined) data.category = category;
    if (tags !== undefined) data.tags = Array.isArray(tags) ? tags : [category || 'indoor-plants'];
    if (image !== undefined) data.image = image;
    if (description !== undefined) data.description = description;
    if (badge !== undefined) data.badge = badge;
    if (careGuide !== undefined) data.careGuide = careGuide;
    if (variants !== undefined) data.variants = variants;
    if (qrCode !== undefined) data.qrCode = qrCode;
    if (gallery !== undefined) data.gallery = Array.isArray(gallery) ? gallery : [];

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data
    });
    res.json(product);
  } catch (error) {
    if (error.code === 'P2002') {
      res.status(400);
      return next(new Error('A product with this slug already exists.'));
    }
    next(error);
  }
};

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
export const deleteProduct = async (req, res, next) => {
  try {
    await prisma.product.delete({
      where: { id: req.params.id }
    });
    res.json({ message: 'Product removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate QR code for a product (Admin)
// @route   POST /api/products/:id/qrcode
export const generateProductQr = async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id }
    });

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const baseUrl = req.body.frontendUrl || req.headers.origin || 'http://localhost:5173';
    const qrCodeUrl = `${baseUrl}/products/${product.slug}`;
    const qrCodeData = await QRCode.toDataURL(qrCodeUrl);

    const updatedProduct = await prisma.product.update({
      where: { id: product.id },
      data: { qrCode: qrCodeData }
    });

    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};
