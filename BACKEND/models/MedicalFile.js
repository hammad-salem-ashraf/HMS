const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const MedicalFile = sequelize.define(
  'MedicalFile',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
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
      references: {
        model: 'doctors',
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('Lab Report', 'X-Ray / MRI Scan', 'Discharge Summary', 'Prescription Copy', 'Insurance Doc', 'Other'),
      defaultValue: 'Lab Report',
    },
    fileUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    cloudinaryPublicId: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    fileSize: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    fileFormat: {
      type: DataTypes.STRING,
      defaultValue: 'image/jpeg',
    },
    notes: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
  },
  {
    timestamps: true,
    tableName: 'medical_files',
  }
);

module.exports = MedicalFile;
