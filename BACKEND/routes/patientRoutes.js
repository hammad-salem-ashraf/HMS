const express = require('express');
const router = express.Router();
const {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  getPatientHistory,
} = require('../controllers/patientController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/', protect, authorize('Admin', 'Doctor', 'Receptionist'), getAllPatients);
router.get('/:id', protect, getPatientById);
router.get('/:id/history', protect, getPatientHistory);
router.post('/', protect, authorize('Admin', 'Doctor', 'Receptionist'), createPatient);
router.put('/:id', protect, authorize('Admin', 'Doctor', 'Receptionist'), updatePatient);
router.delete('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { Patient, User } = require('../models');
    const patient = await Patient.findByPk(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }
    
    // Delete associated user if exists
    if (patient.userId) {
      await User.destroy({ where: { id: patient.userId } });
    }
    // Delete patient profile
    await patient.destroy();
    
    res.json({ success: true, message: 'Patient deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
