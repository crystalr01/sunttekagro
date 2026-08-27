import prisma from '../config/prisma.js';

// @desc    Log a recently viewed product
// @route   POST /api/users/recently-viewed
export const addRecentlyViewed = async (req, res, next) => {
  try {
    const { productId, name, price, image } = req.body;
    console.log(`[userController] POST /api/users/recently-viewed called for productId: ${productId}`);
    
    // Ensure product exists in DB since frontend is the source of truth for now
    const product = await prisma.product.upsert({
      where: { id: productId },
      update: { name, price, image },
      create: { 
        id: productId, 
        name: name || 'Product', 
        price: price || 0, 
        image: image || '',
        slug: productId,
        category: 'general',
        description: ''
      }
    });

    // Upsert recent view
    const viewed = await prisma.recentlyViewed.upsert({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: productId
        }
      },
      update: {
        viewedAt: new Date()
      },
      create: {
        userId: req.user.id,
        productId: productId
      }
    });
    
    res.json(viewed);
  } catch (error) {
    next(error);
  }
};

// @desc    Get recently viewed products
// @route   GET /api/users/recently-viewed
export const getRecentlyViewed = async (req, res, next) => {
  try {
    const views = await prisma.recentlyViewed.findMany({
      where: { userId: req.user.id },
      include: { product: true },
      orderBy: { viewedAt: 'desc' },
      take: 12
    });
    
    // Format to return just the products
    const products = views.map(view => view.product);
    res.json(products);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users for admin dashboard
// @route   GET /api/users/admin/customers
export const adminGetUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        orders: true,
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedUsers = users.map(user => {
      const ordersCount = user.orders.length;
      const totalSpent = user.orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || 'N/A',
        walletPoints: user.walletPoints || 0,
        ordersCount,
        totalSpent,
        status: totalSpent >= 2000 ? 'VIP' : (ordersCount > 0 ? 'Active' : 'New')
      };
    });

    res.json(formattedUsers);
  } catch (error) {
    next(error);
  }
};
