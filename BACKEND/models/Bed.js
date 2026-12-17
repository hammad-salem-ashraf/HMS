const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Bed = sequelize.define(
  'Bed',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    bedNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    wardType: {
      type: DataTypes.ENUM('General Ward', 'Semi-Private', 'Private Deluxe', 'ICU', 'NICU', 'Emergency Room'),
      allowNull: false,
    },
    floor: {
      type: DataTypes.STRING,
      defaultValue: '1st Floor',
    },
    roomNumber: {
      type: DataTypes.STRING,
      defaultValue: '101',
    },
    dailyRate: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 150,
    },
    status: {
      type: DataTypes.ENUM('Available', 'Occupied', 'Sanitizing / Maintenance', 'Reserved'),
      defaultValue: 'Available',
    },
    currentPatientId: {
      type: DataTypes.INTEGER,
      references: {
        model: 'patients',
        key: 'id',
      },
    },
    attendingDoctorId: {
      type: DataTypes.INTEGER,
      references: {
        model: 'doctors',
        key: 'id',
      },
    },
    admittedAt: {
      type: DataTypes.DATE,
    },
    notes: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
  },
  {
    timestamps: true,
    tableName: 'beds',
  }
);

module.exports = Bed;
