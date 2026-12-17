const { Prescription, Appointment, Doctor, Patient, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all prescriptions (filtered by doctor/patient)
// @route   GET /api/prescriptions
// @access  Private
const getPrescriptions = async (req, res, next) => {
  try {
    const { patientId, doctorId } = req.query;
    let where = {};

    if (req.user && req.user.role === 'Doctor') {
      const doc = await Doctor.findOne({ where: { userId: req.user.id } });
      if (doc) where.doctorId = doc.id;
    } else if (req.user && req.user.role === 'Patient') {
      const pat = await Patient.findOne({ where: { userId: req.user.id } });
      if (pat) where.patientId = pat.id;
    }

    if (patientId) where.patientId = patientId;
    if (doctorId) where.doctorId = doctorId;

    const prescriptions = await Prescription.findAll({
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
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      count: prescriptions.length,
      data: prescriptions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single prescription by ID
// @route   GET /api/prescriptions/:id
// @access  Private
const getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await Prescription.findByPk(req.params.id, {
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
        {
          model: Appointment,
          as: 'appointment',
        },
      ],
    });

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    res.json({
      success: true,
      data: prescription,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new digital prescription
// @route   POST /api/prescriptions
// @access  Private (Doctor, Admin)
const createPrescription = async (req, res, next) => {
  try {
    let {
      appointmentId,
      patientId,
      doctorId,
      vitals,
      diagnosis,
      symptomsObserved,
      medicines,
      labTestsRecommended,
      dietaryAdvice,
      doctorNotes,
      followUpDate,
      attachments,
    } = req.body;

    // If doctor is creating it, auto-resolve their Doctor profile
    if (req.user && req.user.role === 'Doctor' && !doctorId) {
      const doc = await Doctor.findOne({ where: { userId: req.user.id } });
      if (doc) doctorId = doc.id;
    }

    const count = await Prescription.count();
    const prescriptionId = `RX-${String(count + 5001).padStart(5, '0')}`;

    const prescription = await Prescription.create({
      prescriptionId,
      appointmentId: appointmentId || null,
      patientId,
      doctorId,
      vitals: vitals || {},
      diagnosis,
      symptomsObserved: symptomsObserved || [],
      medicines: medicines || [],
      labTestsRecommended: labTestsRecommended || [],
      dietaryAdvice: dietaryAdvice || 'Maintain regular diet and hydration.',
      doctorNotes: doctorNotes || '',
      followUpDate: followUpDate || null,
      attachments: attachments || [],
    });

    // If linked to an appointment, mark appointment as completed
    if (appointmentId) {
      await Appointment.update(
        {
          status: 'Completed',
          consultationNotes: diagnosis,
        },
        { where: { id: appointmentId } }
      );
    }

    const populated = await Prescription.findByPk(prescription.id, {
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

    res.status(201).json({
      success: true,
      data: populated,
      message: 'Prescription created successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify and fetch prescription from scanned QR Code or Prescription ID
// @route   POST /api/prescriptions/verify-qr
// @access  Private (Pharmacy, Staff, Doctor, Admin)
const verifyQrPrescription = async (req, res, next) => {
  try {
    const { qrData, code } = req.body;
    const input = qrData || code || '';

    if (!input.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide QR code text or Prescription ID' });
    }

    // Extract prescription identifier (e.g. RX-05001 or RX-50001)
    const match = input.match(/RX-\d+/i);
    let prescription = null;

    if (match) {
      const rxId = match[0].toUpperCase();
      prescription = await Prescription.findOne({
        where: { prescriptionId: rxId },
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
          {
            model: Appointment,
            as: 'appointment',
          },
        ],
      });
    }

    // Fallback: search by exact string
    if (!prescription) {
      prescription = await Prescription.findOne({
        where: {
          [Op.or]: [
            { prescriptionId: input.trim().toUpperCase() },
            { id: input.length >= 1 ? input : null },
          ],
        },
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
          {
            model: Appointment,
            as: 'appointment',
          },
        ],
      });
    }

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: `No matching prescription found for code: "${input}". Please verify the QR code.`,
      });
    }

    res.json({
      success: true,
      data: prescription,
      message: 'Prescription verified successfully with Hospital Registry',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Dispense medications for a prescription
// @route   POST /api/prescriptions/:id/dispense
// @access  Private (Pharmacy, Staff, Admin)
const dispensePrescription = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { pharmacyNotes, pharmacistName } = req.body;

    const prescription = await Prescription.findByPk(id, {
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
              attributes: ['id', 'name', 'email', 'avatar'],
            },
          ],
        },
      ],
    });

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    prescription.dispenseStatus = 'Dispensed';
    prescription.dispensedAt = new Date();
    prescription.dispensedBy = pharmacistName || req.user?.name || 'CarePulse Central Pharmacy';
    if (pharmacyNotes) prescription.pharmacyNotes = pharmacyNotes;

    await prescription.save();

    res.json({
      success: true,
      data: prescription,
      message: `Medications for ${prescription.prescriptionId} marked as Dispensed by ${prescription.dispensedBy}`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPrescriptions,
  getPrescriptionById,
  createPrescription,
  verifyQrPrescription,
  dispensePrescription,
};
