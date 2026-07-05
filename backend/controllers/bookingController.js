const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Slot = require('../models/Slot');
const Temple = require('../models/Temple');
const generateBookingRef = require('../utils/generateBookingRef');

// @desc    Create a new darshan booking
// @route   POST /api/bookings
// @access  Private
const createBooking = asyncHandler(async (req, res) => {
  const { templeId, slotId, poojaType, devotees, contactPhone } = req.body;

  if (!templeId || !slotId || !poojaType || !devotees || devotees.length === 0 || !contactPhone) {
    res.status(400);
    throw new Error('Please provide temple, slot, pooja type, devotee details and a contact number');
  }

  const temple = await Temple.findById(templeId);
  if (!temple) {
    res.status(404);
    throw new Error('Temple not found');
  }

  const pooja = temple.poojaTypes.find((p) => p.name === poojaType);
  if (!pooja) {
    res.status(400);
    throw new Error('Selected pooja type is not offered at this temple');
  }

  const slot = await Slot.findById(slotId);
  if (!slot) {
    res.status(404);
    throw new Error('Selected time slot not found');
  }

  const seatsNeeded = devotees.length;
  if (slot.capacity - slot.bookedCount < seatsNeeded) {
    res.status(400);
    throw new Error('Not enough seats available in this slot for the number of devotees');
  }

  const totalAmount = pooja.price * seatsNeeded;

  // Reserve the seats first so two simultaneous bookings can't overbook the slot
  const updatedSlot = await Slot.findOneAndUpdate(
    { _id: slotId, $expr: { $gte: [{ $subtract: ['$capacity', '$bookedCount'] }, seatsNeeded] } },
    { $inc: { bookedCount: seatsNeeded } },
    { new: true }
  );

  if (!updatedSlot) {
    res.status(400);
    throw new Error('Slot was just filled by another booking. Please pick a different slot.');
  }

  let booking;
  try {
    booking = await Booking.create({
      bookingRef: generateBookingRef(),
      user: req.user._id,
      temple: templeId,
      slot: slotId,
      poojaType,
      devotees,
      contactPhone,
      totalAmount,
    });
  } catch (error) {
    // Roll back the seat reservation if booking creation failed
    await Slot.findByIdAndUpdate(slotId, { $inc: { bookedCount: -seatsNeeded } });
    throw error;
  }

  const populated = await booking.populate([{ path: 'temple' }, { path: 'slot' }]);
  res.status(201).json(populated);
});

// @desc    Get all bookings for the logged-in user
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('temple', 'name city imageUrl')
    .populate('slot')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

// @desc    Get a single booking by id (owner or admin only)
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('temple')
    .populate('slot')
    .populate('user', 'name email phone');

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const isOwner = booking.user._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this booking');
  }

  res.json(booking);
});

// @desc    Cancel a booking and free up the slot seats
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const isOwner = booking.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to cancel this booking');
  }

  if (booking.status === 'cancelled') {
    res.status(400);
    throw new Error('Booking is already cancelled');
  }

  booking.status = 'cancelled';
  booking.paymentStatus = 'refunded';
  await booking.save();

  await Slot.findByIdAndUpdate(booking.slot, { $inc: { bookedCount: -booking.devotees.length } });

  res.json({ message: 'Booking cancelled successfully', booking });
});

// @desc    Get all bookings (admin)
// @route   GET /api/bookings
// @access  Private/Admin
const getAllBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate('temple', 'name city')
    .populate('slot')
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
};
