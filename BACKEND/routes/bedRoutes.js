const express = require('express');
const router = express.Router();
const {
  getBeds,
  allocateBed,
  dischargeBed,
  getWardStats,
} = require('../controllers/bedController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/stats', protect, getWardStats);
router.get('/', protect, getBeds);
router.put('/:id/allocate', protect, authorize('Admin', 'Receptionist', 'Doctor'), allocateBed);
router.put('/:id/discharge', protect, authorize('Admin', 'Receptionist', 'Doctor'), dischargeBed);
router.post('/', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { Bed } = require('../models');
    const bed = await Bed.create(req.body);
    res.status(201).json({ success: true, data: bed, message: 'Bed created successfully' });
  } catch (error) {
    next(error);
  }
});
router.put('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { Bed } = require('../models');
    const bed = await Bed.findByPk(req.params.id);
    if (!bed) {
      return res.status(404).json({ success: false, message: 'Bed not found' });
    }
    await bed.update(req.body);
    res.json({ success: true, data: bed, message: 'Bed updated successfully' });
  } catch (error) {
    next(error);
  }
});
router.delete('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { Bed } = require('../models');
    const bed = await Bed.findByPk(req.params.id);
    if (!bed) {
      return res.status(404).json({ success: false, message: 'Bed not found' });
    }
    await bed.destroy();
    res.json({ success: true, message: 'Bed deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
