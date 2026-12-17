const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Patient = sequelize.define(
  'Patient',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    patientId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Patient name is required' },
      },
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Patient age is required' },
      },
    },
    gender: {
      type: DataTypes.ENUM('Male', 'Female', 'Other'),
      allowNull: false,
    },
    bloodGroup: {
      type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'),
      defaultValue: 'Unknown',
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Phone number is required' },
      },
    },
    email: {
      type: DataTypes.STRING,
    },
    address: {
      type: DataTypes.STRING,
      defaultValue: 'Not specified',
    },
    emergencyContact: {
      type: DataTypes.JSON,
      defaultValue: {
        name: '',
        relation: '',
        phone: '',
      },
    },
    allergies: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    chronicConditions: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    insuranceProvider: {
      type: DataTypes.STRING,
      defaultValue: 'Self Pay',
    },
    policyNumber: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    admissionStatus: {
      type: DataTypes.ENUM('Outpatient', 'Inpatient', 'Discharged', 'Emergency'),
      defaultValue: 'Outpatient',
    },
    currentBedId: {
      type: DataTypes.INTEGER,
      references: {
        model: 'beds',
        key: 'id',
      },
    },
  },
  {
    timestamps: true,
    tableName: 'patients',
  }
);

module.exports = Patient;
