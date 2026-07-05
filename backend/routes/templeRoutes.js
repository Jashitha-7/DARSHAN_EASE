const express = require('express');
const router = express.Router();
const {
  getTemples,
  getTempleById,
  createTemple,
  updateTemple,
  deleteTemple,
  getAdminStats,
} = require('../controllers/templeController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/admin/stats', protect, adminOnly, getAdminStats);

router.route('/').get(getTemples).post(protect, adminOnly, createTemple);

router
  .route('/:id')
  .get(getTempleById)
  .put(protect, adminOnly, updateTemple)
  .delete(protect, adminOnly, deleteTemple);

module.exports = router;
