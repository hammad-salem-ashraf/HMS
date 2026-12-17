const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Doctor = sequelize.define(
  'Doctor',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    specialty: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Specialty is required' },
      },
    },
    qualifications: {
      type: DataTypes.JSON,
      defaultValue: ['MBBS', 'MD'],
    },
    experienceYears: {
      type: DataTypes.INTEGER,
      defaultValue: 5,
    },
    department: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    consultationFee: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 50,
    },
    biography: {
      type: DataTypes.TEXT,
      defaultValue: 'Experienced medical specialist dedicated to evidence-based healthcare and patient wellness.',
    },
    roomNumber: {
      type: DataTypes.STRING,
      defaultValue: 'OPD-101',
    },
    availableDays: {
      type: DataTypes.JSON,
      defaultValue: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    },
    availableTimeSlots: {
      type: DataTypes.JSON,
      defaultValue: [
        '09:00 AM - 10:00 AM',
        '10:00 AM - 11:00 AM',
        '11:00 AM - 12:00 PM',
        '02:00 PM - 03:00 PM',
        '03:00 PM - 04:00 PM',
        '04:00 PM - 05:00 PM',
      ],
    },
    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 4.8,
      validate: {
        min: 1,
        max: 5,
      },
    },
    totalPatientsTreated: {
      type: DataTypes.INTEGER,
      defaultValue: 120,
    },
  },
  {
    timestamps: true,
    tableName: 'doctors',
  }
);

module.exports = Doctor;
