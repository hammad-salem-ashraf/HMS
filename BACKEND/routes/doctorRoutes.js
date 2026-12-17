const express = require('express');
const router = express.Router();
const {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  getSpecialties,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/meta/specialties', getSpecialties);
router.get('/', getAllDoctors);
router.get('/:id', getDoctorById);
router.post('/', protect, authorize('Admin'), createDoctor);
router.put('/:id', protect, authorize('Admin', 'Doctor'), updateDoctor);
router.delete('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { Doctor, User } = require('../models');
    const doctor = await Doctor.findByPk(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    
    // Delete associated user
    await User.destroy({ where: { id: doctor.userId } });
    // Delete doctor profile
    await doctor.destroy();
    
    res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
