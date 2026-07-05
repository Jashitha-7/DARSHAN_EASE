const asyncHandler = require('express-async-handler');
const Slot = require('../models/Slot');
const Temple = require('../models/Temple');

// @desc    Get available slots for a temple, optionally filtered by date (YYYY-MM-DD)
// @route   GET /api/slots/temple/:templeId?date=
// @access  Public
const getSlotsForTemple = asyncHandler(async (req, res) => {
  const { templeId } = req.params;
  const { date } = req.query;

  const filter = { temple: templeId };

  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    filter.date = { $gte: start, $lte: end };
  } else {
    // Default to only showing slots from today onward
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    filter.date = { $gte: startOfToday };
  }

  const slots = await Slot.find(filter).sort({ date: 1, startTime: 1 });
  res.json(slots);
});

// @desc    Create a new slot for a temple
// @route   POST /api/slots
// @access  Private/Admin
const createSlot = asyncHandler(async (req, res) => {
  const { temple, date, startTime, endTime, capacity } = req.body;

  if (!temple || !date || !startTime || !endTime || !capacity) {
    res.status(400);
    throw new Error('Please provide temple, date, startTime, endTime and capacity');
  }

  const templeExists = await Temple.findById(temple);
  if (!templeExists) {
    res.status(404);
    throw new Error('Temple not found');
  }

  const slot = await Slot.create({ temple, date, startTime, endTime, capacity });
  res.status(201).json(slot);
});

// @desc    Update a slot (e.g. change capacity or timing)
// @route   PUT /api/slots/:id
// @access  Private/Admin
const updateSlot = asyncHandler(async (req, res) => {
  const slot = await Slot.findById(req.params.id);
  if (!slot) {
    res.status(404);
    throw new Error('Slot not found');
  }
  Object.assign(slot, req.body);
  const updated = await slot.save();
  res.json(updated);
});

// @desc    Delete a slot
// @route   DELETE /api/slots/:id
// @access  Private/Admin
const deleteSlot = asyncHandler(async (req, res) => {
  const slot = await Slot.findById(req.params.id);
  if (!slot) {
    res.status(404);
    throw new Error('Slot not found');
  }
  if (slot.bookedCount > 0) {
    res.status(400);
    throw new Error('Cannot delete a slot that already has bookings');
  }
  await slot.deleteOne();
  res.json({ message: 'Slot deleted' });
});

module.exports = { getSlotsForTemple, createSlot, updateSlot, deleteSlot };
