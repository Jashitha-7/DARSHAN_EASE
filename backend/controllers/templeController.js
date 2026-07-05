const asyncHandler = require('express-async-handler');
const Temple = require('../models/Temple');
const Slot = require('../models/Slot');
const Booking = require('../models/Booking');

// @desc    List all active temples, with optional search by name/city/deity
// @route   GET /api/temples?search=
// @access  Public
const getTemples = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = { isActive: true };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
      { deity: { $regex: search, $options: 'i' } },
    ];
  }

  const temples = await Temple.find(filter).sort({ name: 1 });
  res.json(temples);
});

// @desc    Get a single temple by id
// @route   GET /api/temples/:id
// @access  Public
const getTempleById = asyncHandler(async (req, res) => {
  const temple = await Temple.findById(req.params.id);
  if (!temple) {
    res.status(404);
    throw new Error('Temple not found');
  }
  res.json(temple);
});

// @desc    Create a new temple
// @route   POST /api/temples
// @access  Private/Admin
const createTemple = asyncHandler(async (req, res) => {
  const { name, deity, city, state, address, description, imageUrl, timings, poojaTypes } =
    req.body;

  if (!name || !deity || !city || !state || !address) {
    res.status(400);
    throw new Error('Please provide name, deity, city, state and address');
  }

  const temple = await Temple.create({
    name,
    deity,
    city,
    state,
    address,
    description,
    imageUrl,
    timings,
    poojaTypes: poojaTypes || [],
  });

  res.status(201).json(temple);
});

// @desc    Update a temple
// @route   PUT /api/temples/:id
// @access  Private/Admin
const updateTemple = asyncHandler(async (req, res) => {
  const temple = await Temple.findById(req.params.id);
  if (!temple) {
    res.status(404);
    throw new Error('Temple not found');
  }

  Object.assign(temple, req.body);
  const updated = await temple.save();
  res.json(updated);
});

// @desc    Deactivate (soft-delete) a temple
// @route   DELETE /api/temples/:id
// @access  Private/Admin
const deleteTemple = asyncHandler(async (req, res) => {
  const temple = await Temple.findById(req.params.id);
  if (!temple) {
    res.status(404);
    throw new Error('Temple not found');
  }
  temple.isActive = false;
  await temple.save();
  res.json({ message: 'Temple removed from listings' });
});

// @desc    Get basic stats for the admin dashboard
// @route   GET /api/temples/admin/stats
// @access  Private/Admin
const getAdminStats = asyncHandler(async (req, res) => {
  const [templeCount, slotCount, bookingCount, bookings] = await Promise.all([
    Temple.countDocuments({ isActive: true }),
    Slot.countDocuments(),
    Booking.countDocuments(),
    Booking.find({ status: { $ne: 'cancelled' } }).select('totalAmount'),
  ]);

  const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);

  res.json({ templeCount, slotCount, bookingCount, totalRevenue });
});

module.exports = {
  getTemples,
  getTempleById,
  createTemple,
  updateTemple,
  deleteTemple,
  getAdminStats,
};
