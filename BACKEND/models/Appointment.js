const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Appointment = sequelize.define(
  'Appointment',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    appointmentNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    patientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'patients',
        key: 'id',
      },
    },
    doctorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'doctors',
        key: 'id',
      },
    },
    department: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    appointmentDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    timeSlot: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    tokenNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('General Checkup', 'Follow-up', 'Emergency', 'Specialist Consultation', 'Vaccination'),
      defaultValue: 'General Checkup',
    },
    status: {
      type: DataTypes.ENUM('Scheduled', 'Confirmed', 'In Consultation', 'Completed', 'Cancelled', 'No Show'),
      defaultValue: 'Scheduled',
    },
    reasonForVisit: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Please provide reason for visit' },
      },
    },
    symptoms: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    consultationNotes: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    paymentStatus: {
      type: DataTypes.ENUM('Pending', 'Paid', 'Waived'),
      defaultValue: 'Pending',
    },
  },
  {
    timestamps: true,
    tableName: 'appointments',
  }
);

module.exports = Appointment;
