import prisma from '../config/prisma.js';

// @desc    Get all stores
// @route   GET /api/stores
export const getStores = async (req, res, next) => {
  try {
    const stores = await prisma.store.findMany({
      orderBy: { city: 'asc' }
    });
    res.json(stores);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a store
// @route   POST /api/stores
export const createStore = async (req, res, next) => {
  try {
    const { name, city, address, phone, mapsUrl, hours } = req.body;
    const store = await prisma.store.create({
      data: {
        name,
        city: city || 'Sangli',
        address,
        phone: phone || '+91 96074 73939',
        mapsUrl: mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(name + ' ' + address)}`,
        hours: hours || '10:00 AM - 9:00 PM'
      }
    });
    res.status(201).json(store);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a store
// @route   PUT /api/stores/:id
export const updateStore = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, city, address, phone, mapsUrl, hours } = req.body;

    const store = await prisma.store.update({
      where: { id },
      data: {
        name,
        city,
        address,
        phone,
        mapsUrl,
        hours
      }
    });

    res.json(store);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a store
// @route   DELETE /api/stores/:id
export const deleteStore = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.store.delete({
      where: { id }
    });
    res.json({ message: 'Store removed successfully' });
  } catch (error) {
    next(error);
  }
};
