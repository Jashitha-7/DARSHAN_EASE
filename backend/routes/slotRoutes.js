const express = require('express');
const router = express.Router();
const {
  getSlotsForTemple,
  createSlot,
  updateSlot,
  deleteSlot,
} = require('../controllers/slotController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/temple/:templeId', getSlotsForTemple);
router.post('/', protect, adminOnly, createSlot);
router.route('/:id').put(protect, adminOnly, updateSlot).delete(protect, adminOnly, deleteSlot);

module.exports = router;
