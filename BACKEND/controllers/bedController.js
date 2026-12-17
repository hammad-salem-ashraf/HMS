const { Bed, Patient, Doctor, User } = require('../models');

// @desc    Get all beds with filters
// @route   GET /api/beds
// @access  Private
const getBeds = async (req, res, next) => {
  try {
    const { wardType, status, floor } = req.query;
    let where = {};

    if (wardType) where.wardType = wardType;
    if (status) where.status = status;
    if (floor) where.floor = floor;

    const beds = await Bed.findAll({
      where,
      include: [
        {
          model: Patient,
          as: 'currentPatient',
          attributes: ['id', 'patientId', 'name', 'age', 'gender', 'phone', 'bloodGroup', 'admissionStatus'],
        },
        {
          model: Doctor,
          as: 'attendingDoctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'department', 'avatar'],
            },
          ],
        },
      ],
      order: [['wardType', 'ASC'], ['bedNumber', 'ASC']],
    });

    res.json({
      success: true,
      count: beds.length,
      data: beds,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Allocate bed to a patient
// @route   PUT /api/beds/:id/allocate
// @access  Private (Admin, Receptionist, Doctor)
const allocateBed = async (req, res, next) => {
  try {
    const { patientId, doctorId, notes } = req.body;
    const bed = await Bed.findByPk(req.params.id);

    if (!bed) {
      return res.status(404).json({ success: false, message: 'Bed not found' });
    }

    if (bed.status === 'Occupied') {
      return res.status(400).json({ success: false, message: `Bed ${bed.bedNumber} is already occupied` });
    }

    const patient = await Patient.findByPk(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Update bed
    bed.status = 'Occupied';
    bed.currentPatientId = patientId;
    bed.attendingDoctorId = doctorId || null;
    bed.admittedAt = new Date();
    if (notes) bed.notes = notes;
    await bed.save();

    // Update patient's current bed & admission status
    patient.currentBedId = bed.id;
    patient.admissionStatus = 'Inpatient';
    await patient.save();

    const populated = await Bed.findByPk(bed.id, {
      include: [
        {
          model: Patient,
          as: 'currentPatient',
        },
        {
          model: Doctor,
          as: 'attendingDoctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name'],
            },
          ],
        },
      ],
    });

    res.json({
      success: true,
      data: populated,
      message: `Bed ${bed.bedNumber} successfully allocated to ${patient.name}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Discharge patient / free up bed
// @route   PUT /api/beds/:id/discharge
// @access  Private (Admin, Receptionist, Doctor)
const dischargeBed = async (req, res, next) => {
  try {
    const bed = await Bed.findByPk(req.params.id);
    if (!bed) {
      return res.status(404).json({ success: false, message: 'Bed not found' });
    }

    if (bed.currentPatientId) {
      await Patient.update(
        {
          currentBedId: null,
          admissionStatus: 'Discharged',
        },
        { where: { id: bed.currentPatientId } }
      );
    }

    bed.status = 'Available';
    bed.currentPatientId = null;
    bed.attendingDoctorId = null;
    bed.admittedAt = null;
    await bed.save();

    res.json({
      success: true,
      data: bed,
      message: `Bed ${bed.bedNumber} is now freed and marked Available`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ward statistics & occupancy rate
// @route   GET /api/beds/stats
// @access  Private
const getWardStats = async (req, res, next) => {
  try {
    const totalBeds = await Bed.count();
    const occupiedBeds = await Bed.count({ where: { status: 'Occupied' } });
    const availableBeds = await Bed.count({ where: { status: 'Available' } });
    const maintenanceBeds = await Bed.count({ where: { status: 'Sanitizing / Maintenance' } });

    const beds = await Bed.findAll();
    const wardBreakdown = {};
    beds.forEach((bed) => {
      if (!wardBreakdown[bed.wardType]) {
        wardBreakdown[bed.wardType] = { total: 0, occupied: 0, available: 0 };
      }
      wardBreakdown[bed.wardType].total++;
      if (bed.status === 'Occupied') wardBreakdown[bed.wardType].occupied++;
      if (bed.status === 'Available') wardBreakdown[bed.wardType].available++;
    });

    const wardBreakdownArray = Object.entries(wardBreakdown).map(([wardType, stats]) => ({
      _id: wardType,
      ...stats,
    }));

    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    res.json({
      success: true,
      data: {
        totalBeds,
        occupiedBeds,
        availableBeds,
        maintenanceBeds,
        occupancyRate,
        wardBreakdown: wardBreakdownArray,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBeds,
  allocateBed,
  dischargeBed,
  getWardStats,
};
