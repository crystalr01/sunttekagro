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
      
      let phone = user.phone || '';
      if (!phone && user.orders && user.orders.length > 0) {
        for (const order of user.orders) {
          try {
            const addr = typeof order.shippingAddress === 'string' ? JSON.parse(order.shippingAddress) : order.shippingAddress;
            if (addr && addr.phone) {
              phone = addr.phone;
              break;
            }
          } catch {}
        }
      }
      if (!phone && user.addresses) {
        try {
          const addrs = typeof user.addresses === 'string' ? JSON.parse(user.addresses) : user.addresses;
          if (Array.isArray(addrs) && addrs.length > 0 && addrs[0].phone) {
            phone = addrs[0].phone;
          }
        } catch {}
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: phone || 'N/A',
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

// @desc    Get user addresses
// @route   GET /api/users/addresses
export const getUserAddresses = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    let addresses = [];
    if (user.addresses) {
      addresses = typeof user.addresses === 'string' ? JSON.parse(user.addresses) : user.addresses;
    }
    res.json(addresses || []);
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new address
// @route   POST /api/users/addresses
export const addAddress = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    let addresses = user.addresses ? (typeof user.addresses === 'string' ? JSON.parse(user.addresses) : user.addresses) : [];
    
    if (!Array.isArray(addresses)) addresses = [];

    const newAddress = {
      id: `addr_${Date.now()}`,
      ...req.body,
      isDefault: addresses.length === 0 ? true : (req.body.isDefault || false)
    };

    if (newAddress.isDefault) {
      addresses = addresses.map(a => ({ ...a, isDefault: false }));
    }

    addresses.push(newAddress);

    await prisma.user.update({
      where: { id: req.user.id },
      data: { addresses }
    });

    res.status(201).json(addresses);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an address
// @route   PUT /api/users/addresses/:id
export const updateAddress = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    let addresses = user.addresses ? (typeof user.addresses === 'string' ? JSON.parse(user.addresses) : user.addresses) : [];
    
    if (!Array.isArray(addresses)) addresses = [];

    const addressIndex = addresses.findIndex(a => a.id === req.params.id);
    if (addressIndex === -1) {
      res.status(404);
      throw new Error('Address not found');
    }

    if (req.body.isDefault) {
      addresses = addresses.map(a => ({ ...a, isDefault: false }));
    }

    addresses[addressIndex] = { ...addresses[addressIndex], ...req.body };

    await prisma.user.update({
      where: { id: req.user.id },
      data: { addresses }
    });

    res.json(addresses);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an address
// @route   DELETE /api/users/addresses/:id
export const deleteAddress = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    let addresses = user.addresses ? (typeof user.addresses === 'string' ? JSON.parse(user.addresses) : user.addresses) : [];
    
    if (!Array.isArray(addresses)) addresses = [];

    addresses = addresses.filter(a => a.id !== req.params.id);

    // If the default was deleted and there are remaining addresses, make the first one default
    if (addresses.length > 0 && !addresses.some(a => a.isDefault)) {
      addresses[0].isDefault = true;
    }

    await prisma.user.update({
      where: { id: req.user.id },
      data: { addresses }
    });

    res.json(addresses);
  } catch (error) {
    next(error);
  }
};
