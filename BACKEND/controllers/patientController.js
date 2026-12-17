const { Patient, Appointment, Prescription, Invoice, MedicalFile, Bed, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all patients with search & filter
// @route   GET /api/patients
// @access  Private (Admin, Doctor, Receptionist)
const getAllPatients = async (req, res, next) => {
  try {
    const { search, bloodGroup, admissionStatus } = req.query;
    let where = {};

    if (bloodGroup) {
      where.bloodGroup = bloodGroup;
    }

    if (admissionStatus) {
      where.admissionStatus = admissionStatus;
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { patientId: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const patients = await Patient.findAll({
      where,
      include: [
        {
          model: Bed,
          as: 'currentBed',
          attributes: ['id', 'bedNumber', 'wardType', 'roomNumber'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single patient by ID
// @route   GET /api/patients/:id
// @access  Private
const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findByPk(req.params.id, {
      include: [
        {
          model: Bed,
          as: 'currentBed',
          attributes: ['id', 'bedNumber', 'wardType', 'roomNumber', 'dailyRate'],
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'avatar', 'email'],
        },
      ],
    });

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient record not found' });
    }

    res.json({
      success: true,
      data: patient,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new patient
// @route   POST /api/patients
// @access  Private (Admin, Receptionist, Doctor)
const createPatient = async (req, res, next) => {
  try {
    const {
      name,
      age,
      gender,
      bloodGroup,
      phone,
      email,
      address,
      emergencyContact,
      allergies,
      chronicConditions,
      insuranceProvider,
      policyNumber,
      admissionStatus,
    } = req.body;

    const count = await Patient.count();
    const patientId = `PAT-${String(count + 101).padStart(4, '0')}`;

    const patient = await Patient.create({
      patientId,
      name,
      age,
      gender,
      bloodGroup: bloodGroup || 'Unknown',
      phone,
      email: email || '',
      address: address || 'Not specified',
      emergencyContact: emergencyContact || { name: '', relation: '', phone: '' },
      allergies: allergies || [],
      chronicConditions: chronicConditions || [],
      insuranceProvider: insuranceProvider || 'Self Pay',
      policyNumber: policyNumber || '',
      admissionStatus: admissionStatus || 'Outpatient',
    });

    res.status(201).json({
      success: true,
      data: patient,
      message: 'Patient registered successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient record
// @route   PUT /api/patients/:id
// @access  Private
const updatePatient = async (req, res, next) => {
  try {
    let patient = await Patient.findByPk(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    await patient.update(req.body);

    await patient.reload();

    res.json({
      success: true,
      data: patient,
      message: 'Patient details updated',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complete medical history timeline for a patient
// @route   GET /api/patients/:id/history
// @access  Private
const getPatientHistory = async (req, res, next) => {
  try {
    const patientId = req.params.id;

    const [patient, appointments, prescriptions, invoices, medicalFiles] = await Promise.all([
      Patient.findByPk(patientId),
      Appointment.findAll({
        where: { patientId },
        include: [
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
        order: [['appointmentDate', 'DESC']],
      }),
      Prescription.findAll({
        where: { patientId },
        include: [
          {
            model: Doctor,
            as: 'doctor',
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'avatar', 'department'],
              },
            ],
          },
        ],
        order: [['createdAt', 'DESC']],
      }),
      Invoice.findAll({
        where: { patientId },
        order: [['issueDate', 'DESC']],
      }),
      MedicalFile.findAll({
        where: { patientId },
        order: [['createdAt', 'DESC']],
      }),
    ]);

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    res.json({
      success: true,
      data: {
        patient,
        appointments,
        prescriptions,
        invoices,
        medicalFiles,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  getPatientHistory,
};
