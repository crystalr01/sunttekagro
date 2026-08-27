import prisma from '../config/prisma.js';

// @desc    Create new review
// @route   POST /api/reviews
export const createReview = async (req, res, next) => {
  try {
    const { productId, rating, title, description, images } = req.body;

    // Verify product exists
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    // Verify user has purchased and received this product
    const orderWithProduct = await prisma.order.findFirst({
      where: {
        userId: req.user.id,
        status: 'DELIVERED',
        items: {
          some: {
            productId: productId
          }
        }
      }
    });

    if (!orderWithProduct) {
      res.status(400);
      throw new Error('You can only review products that have been delivered to you.');
    }

    // Upsert review (allows creating or updating their single review for this product)
    const review = await prisma.review.upsert({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: productId
        }
      },
      update: {
        rating,
        title,
        description,
        images
      },
      create: {
        userId: req.user.id,
        productId,
        rating,
        title,
        description,
        images
      }
    });

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a product
// @route   GET /api/reviews/product/:id
export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { productId: req.params.id },
      include: {
        user: {
          select: { name: true }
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

    const orderWithProduct = await prisma.order.findFirst({
      where: {
        userId: req.user.id,
        status: 'DELIVERED',
        items: {
          some: {
            productId: productId
          }
        }
      }
    });

    res.json({ canReview: !!orderWithProduct });
  } catch (error) {
    next(error);
  }
};
