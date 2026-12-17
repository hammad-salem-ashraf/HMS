const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Invoice = sequelize.define(
  'Invoice',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    invoiceNumber: {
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
      references: {
        model: 'doctors',
        key: 'id',
      },
    },
    items: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    subTotal: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    discountPercent: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    taxPercent: {
      type: DataTypes.FLOAT,
      defaultValue: 5,
    },
    totalAmount: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    paidAmount: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    balanceAmount: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    paymentStatus: {
      type: DataTypes.ENUM('Paid', 'Partially Paid', 'Unpaid'),
      defaultValue: 'Unpaid',
    },
    paymentMethod: {
      type: DataTypes.ENUM('Cash', 'Credit Card', 'Debit Card', 'UPI / Online', 'Health Insurance', 'Pending'),
      defaultValue: 'Pending',
    },
    insuranceClaimDetails: {
      type: DataTypes.JSON,
      defaultValue: {
        provider: null,
        claimId: null,
        approvedAmount: null,
      },
    },
    issueDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    dueDate: {
      type: DataTypes.DATE,
    },
    notes: {
      type: DataTypes.TEXT,
      defaultValue: 'Thank you for choosing CarePulse Hospital.',
    },
  },
  {
    timestamps: true,
    tableName: 'invoices',
  }
);

module.exports = Invoice;
