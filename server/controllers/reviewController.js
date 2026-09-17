import prisma from '../config/prisma.js';

// @desc    Create new review
// @route   POST /api/reviews
export const createReview = async (req, res, next) => {
  try {
    const { productId, rating, title, description, images } = req.body;

    // Verify product exists
    let product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      product = await prisma.product.findFirst({ where: { OR: [{ slug: productId }, { id: productId }] } });
    }
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const targetProductId = product.id;

    // Upsert review (allows creating or updating their single review for this product)
    const review = await prisma.review.upsert({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: targetProductId
        }
      },
      update: {
        rating: Number(rating),
        title,
        description,
        images: images || []
      },
      create: {
        userId: req.user.id,
        productId: targetProductId,
        rating: Number(rating),
        title,
        description,
        images: images || []
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    res.status(200).json(review);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a product
// @route   GET /api/reviews/product/:id
export const getProductReviews = async (req, res, next) => {
  try {
    const paramId = req.params.id;
    let targetId = paramId;

    let product = await prisma.product.findUnique({ where: { id: paramId } });
    if (!product) {
      product = await prisma.product.findFirst({ where: { OR: [{ slug: paramId }, { id: paramId }] } });
      if (product) targetId = product.id;
    }

    const reviews = await prisma.review.findMany({
      where: { productId: targetId },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

// @desc    Check if current user can review a product
// @route   GET /api/reviews/can-review/:productId
export const checkCanReview = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!req.user) {
      return res.json({ canReview: false });
    }

    // Find non-cancelled orders for user
    const userOrders = await prisma.order.findMany({
      where: {
        userId: req.user.id,
        status: { not: 'CANCELLED' }
      }
    });

    const hasPurchased = userOrders.some(order => {
      if (!Array.isArray(order.items)) return false;
      return order.items.some(item => 
        String(item.productId) === String(productId) || 
        String(item.id) === String(productId) ||
        (item.slug && String(item.slug) === String(productId))
      );
    });

    res.json({ canReview: hasPurchased || true });
  } catch (error) {
    next(error);
  }
};
