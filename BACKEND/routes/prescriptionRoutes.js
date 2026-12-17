const express = require('express');
const router = express.Router();
const {
  getPrescriptions,
  getPrescriptionById,
  createPrescription,
  verifyQrPrescription,
  dispensePrescription,
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/', protect, getPrescriptions);
router.post('/verify-qr', protect, verifyQrPrescription);
router.post('/:id/dispense', protect, authorize('Admin', 'Doctor', 'Receptionist'), dispensePrescription);
router.get('/:id', protect, getPrescriptionById);
router.post('/', protect, authorize('Admin', 'Doctor'), createPrescription);
router.put('/:id', protect, authorize('Admin', 'Doctor'), async (req, res, next) => {
  try {
    const { Prescription } = require('../models');
    const prescription = await Prescription.findByPk(req.params.id);
    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }
    await prescription.update(req.body);
    res.json({ success: true, data: prescription, message: 'Prescription updated successfully' });
  } catch (error) {
    next(error);
  }
});
router.delete('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { Prescription } = require('../models');
    const prescription = await Prescription.findByPk(req.params.id);
    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }
    await prescription.destroy();
    res.json({ success: true, message: 'Prescription deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
