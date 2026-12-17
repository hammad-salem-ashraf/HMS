const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Prescription = sequelize.define(
  'Prescription',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    prescriptionId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    appointmentId: {
      type: DataTypes.INTEGER,
      references: {
        model: 'appointments',
        key: 'id',
      },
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
    vitals: {
      type: DataTypes.JSON,
      defaultValue: {
        bloodPressure: '120/80 mmHg',
        heartRate: '72 bpm',
        temperature: '98.6 °F',
        spO2: '99%',
        weight: '70 kg',
        height: '175 cm',
      },
    },
    diagnosis: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Diagnosis is required' },
      },
    },
    symptomsObserved: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    medicines: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    labTestsRecommended: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    dietaryAdvice: {
      type: DataTypes.TEXT,
      defaultValue: 'Eat balanced meals, avoid oily foods and stay hydrated.',
    },
    doctorNotes: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    followUpDate: {
      type: DataTypes.DATE,
    },
    attachments: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    dispenseStatus: {
      type: DataTypes.ENUM('Pending', 'Dispensed', 'Partially Dispensed'),
      defaultValue: 'Pending',
    },
    dispensedAt: {
      type: DataTypes.DATE,
    },
    dispensedBy: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    pharmacyNotes: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
  },
  {
    timestamps: true,
    tableName: 'prescriptions',
  }
);

module.exports = Prescription;
