const express = require('express');
const router = express.Router();
const {
  getAppointments,
  getAppointmentById,
  bookAppointment,
  updateAppointment,
  getAvailableSlots,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/slots/:doctorId', getAvailableSlots);
router.get('/', protect, getAppointments);
router.get('/:id', protect, getAppointmentById);
router.post('/', protect, bookAppointment);
router.put('/:id', protect, updateAppointment);
router.delete('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { Appointment } = require('../models');
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    
    await appointment.destroy();
    res.json({ success: true, message: 'Appointment cancelled/deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
