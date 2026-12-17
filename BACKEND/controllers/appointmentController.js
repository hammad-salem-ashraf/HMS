const { Appointment, Doctor, Patient, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all appointments with filters
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res, next) => {
  try {
    const { doctorId, patientId, status, date, department } = req.query;
    let where = {};

    // Role-based scoping if user is Doctor or Patient
    if (req.user && req.user.role === 'Doctor') {
      const doc = await Doctor.findOne({ where: { userId: req.user.id } });
      if (doc) where.doctorId = doc.id;
    } else if (req.user && req.user.role === 'Patient') {
      const pat = await Patient.findOne({ where: { userId: req.user.id } });
      if (pat) where.patientId = pat.id;
    }

    if (doctorId) where.doctorId = doctorId;
    if (patientId) where.patientId = patientId;
    if (status) where.status = status;
    if (department) where.department = department;

    if (date) {
      const searchDate = new Date(date);
      const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));
      where.appointmentDate = { [Op.between]: [startOfDay, endOfDay] };
    }

    const appointments = await Appointment.findAll({
      where,
      include: [
        {
          model: Patient,
          as: 'patient',
          attributes: ['id', 'patientId', 'name', 'age', 'gender', 'phone', 'bloodGroup', 'allergies'],
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'email', 'avatar'],
            },
          ],
        },
      ],
      order: [['appointmentDate', 'DESC'], ['tokenNumber', 'ASC']],
    });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id, {
      include: [
        {
          model: Patient,
          as: 'patient',
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'email', 'phone', 'avatar'],
            },
          ],
        },
      ],
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private
const bookAppointment = async (req, res, next) => {
  try {
    let {
      patientId,
      doctorId,
      department,
      appointmentDate,
      timeSlot,
      type,
      reasonForVisit,
      symptoms,
    } = req.body;

    // If user is a Patient, automatically assign their patient ID
    if (req.user && req.user.role === 'Patient' && !patientId) {
      const pat = await Patient.findOne({ where: { userId: req.user.id } });
      if (!pat) {
        return res.status(400).json({ success: false, message: 'Patient profile not found for this account' });
      }
      patientId = pat.id;
    }

    // Verify doctor exists
    const doctor = await Doctor.findByPk(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const appDate = new Date(appointmentDate);
    const startOfDay = new Date(new Date(appDate).setHours(0, 0, 0, 0));
    const endOfDay = new Date(new Date(appDate).setHours(23, 59, 59, 999));

    // Calculate queue token number for this doctor on this day
    const existingCount = await Appointment.count({
      where: {
        doctorId,
        appointmentDate: { [Op.between]: [startOfDay, endOfDay] },
      },
    });

    const tokenNumber = existingCount + 1;
    const totalAppointments = await Appointment.count();
    const appointmentNumber = `APT-${String(totalAppointments + 1001).padStart(5, '0')}`;

    const appointment = await Appointment.create({
      appointmentNumber,
      patientId,
      doctorId,
      department: department || doctor.department,
      appointmentDate: appDate,
      timeSlot,
      tokenNumber,
      type: type || 'General Checkup',
      reasonForVisit,
      symptoms: symptoms || [],
      status: 'Scheduled',
    });

    const populated = await Appointment.findByPk(appointment.id, {
      include: [
        {
          model: Patient,
          as: 'patient',
          attributes: ['id', 'name', 'phone', 'patientId'],
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'avatar'],
            },
          ],
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: populated,
      message: `Appointment booked successfully! Token #${tokenNumber}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status / notes
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res, next) => {
  try {
    let appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const allowedUpdates = ['status', 'consultationNotes', 'paymentStatus', 'timeSlot', 'appointmentDate'];
    allowedUpdates.forEach((key) => {
      if (req.body[key] !== undefined) {
        appointment[key] = req.body[key];
      }
    });

    await appointment.save();

    const updated = await Appointment.findByPk(appointment.id, {
      include: [
        {
          model: Patient,
          as: 'patient',
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'avatar'],
            },
          ],
        },
      ],
    });

    res.json({
      success: true,
      data: updated,
      message: 'Appointment updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor's available slots for a specific date
// @route   GET /api/appointments/slots/:doctorId
// @access  Public
const getAvailableSlots = async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    const doctor = await Doctor.findByPk(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const allSlots = doctor.availableTimeSlots || [
      '09:00 AM - 10:00 AM',
      '10:00 AM - 11:00 AM',
      '11:00 AM - 12:00 PM',
      '02:00 PM - 03:00 PM',
      '03:00 PM - 04:00 PM',
      '04:00 PM - 05:00 PM',
    ];

    let bookedSlots = [];
    if (date) {
      const searchDate = new Date(date);
      const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));

      const booked = await Appointment.findAll({
        where: {
          doctorId,
          appointmentDate: { [Op.between]: [startOfDay, endOfDay] },
          status: { [Op.ne]: 'Cancelled' },
        },
        attributes: ['timeSlot'],
      });

      bookedSlots = booked.map((b) => b.timeSlot);
    }

    const slotsWithStatus = allSlots.map((slot) => ({
      slot,
      isAvailable: !bookedSlots.includes(slot),
    }));

    res.json({
      success: true,
      data: slotsWithStatus,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAppointments,
  getAppointmentById,
  bookAppointment,
  updateAppointment,
  getAvailableSlots,
};
