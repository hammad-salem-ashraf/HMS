const { User, Doctor, Patient, Appointment, Prescription, Invoice, Bed } = require('../models');
const { Op } = require('sequelize');

// @desc    Get dashboard metrics tailored by role
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const role = req.user?.role || 'Admin';

    // Start of today and end of today
    const now = new Date();
    const startOfToday = new Date(now.setHours(0, 0, 0, 0));
    const endOfToday = new Date(now.setHours(23, 59, 59, 999));

    if (role === 'Doctor') {
      const doctorProfile = await Doctor.findOne({ where: { userId: req.user.id } });
      const doctorId = doctorProfile?.id;

      const [todayAppointments, totalAppointments, completedAppointments, prescriptionsCount] =
        await Promise.all([
          Appointment.findAll({
            where: {
              doctorId,
              appointmentDate: { [Op.between]: [startOfToday, endOfToday] },
            },
            include: [
              {
                model: Patient,
                as: 'patient',
                attributes: ['id', 'name', 'patientId', 'phone', 'age', 'gender', 'bloodGroup'],
              },
            ],
            order: [['tokenNumber', 'ASC']],
          }),
          Appointment.count({ where: { doctorId } }),
          Appointment.count({ where: { doctorId, status: 'Completed' } }),
          Prescription.count({ where: { doctorId } }),
        ]);

      return res.json({
        success: true,
        data: {
          role: 'Doctor',
          todayQueue: todayAppointments,
          metrics: {
            todayCount: todayAppointments.length,
            totalAppointments,
            completedAppointments,
            prescriptionsCount,
            experienceYears: doctorProfile?.experienceYears || 5,
            rating: doctorProfile?.rating || 4.9,
          },
        },
      });
    }

    if (role === 'Patient') {
      const patientProfile = await Patient.findOne({ where: { userId: req.user.id } });
      const patientId = patientProfile?.id;

      const [myAppointments, myPrescriptions, myInvoices] = await Promise.all([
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
          limit: 5,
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
                  attributes: ['id', 'name'],
                },
              ],
            },
          ],
          order: [['createdAt', 'DESC']],
          limit: 5,
        }),
        Invoice.findAll({
          where: { patientId },
          order: [['issueDate', 'DESC']],
          limit: 5,
        }),
      ]);

      const unpaidInvoices = myInvoices.filter((i) => i.paymentStatus !== 'Paid');
      const pendingBalance = unpaidInvoices.reduce((acc, i) => acc + i.balanceAmount, 0);

      return res.json({
        success: true,
        data: {
          role: 'Patient',
          patient: patientProfile,
          myAppointments,
          myPrescriptions,
          myInvoices,
          metrics: {
            totalVisits: myAppointments.length,
            activePrescriptions: myPrescriptions.length,
            pendingBillsCount: unpaidInvoices.length,
            pendingBalance,
          },
        },
      });
    }

    // Default: Admin and Receptionist view
    const [
      totalPatients,
      totalDoctors,
      todayAppointments,
      totalBeds,
      occupiedBeds,
      recentAppointments,
      invoices,
    ] = await Promise.all([
      Patient.count(),
      Doctor.count(),
      Appointment.count({
        where: {
          appointmentDate: { [Op.between]: [startOfToday, endOfToday] },
        },
      }),
      Bed.count(),
      Bed.count({ where: { status: 'Occupied' } }),
      Appointment.findAll({
        include: [
          {
            model: Patient,
            as: 'patient',
            attributes: ['id', 'name', 'patientId'],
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
        order: [['createdAt', 'DESC']],
        limit: 6,
      }),
      Invoice.findAll(),
    ]);

    const totalRevenue = invoices.reduce((acc, curr) => acc + (curr.paidAmount || 0), 0);
    const pendingRevenue = invoices.reduce((acc, curr) => acc + (curr.balanceAmount || 0), 0);
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    return res.json({
      success: true,
      data: {
        role: role,
        metrics: {
          totalPatients,
          totalDoctors,
          todayAppointments,
          totalBeds,
          occupiedBeds,
          occupancyRate,
          totalRevenue,
          pendingRevenue,
        },
        recentAppointments,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
};
