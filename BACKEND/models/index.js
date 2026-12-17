const sequelize = require('../config/db').sequelize;
const User = require('./User');
const Doctor = require('./Doctor');
const Patient = require('./Patient');
const Appointment = require('./Appointment');
const Bed = require('./Bed');
const Prescription = require('./Prescription');
const Invoice = require('./Invoice');
const MedicalFile = require('./MedicalFile');

// Associations
User.hasOne(Doctor, { foreignKey: 'userId', as: 'doctorProfile' });
Doctor.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Patient, { foreignKey: 'userId', as: 'patientProfile' });
Patient.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Doctor.hasMany(Appointment, { foreignKey: 'doctorId', as: 'appointments' });
Appointment.belongsTo(Doctor, { foreignKey: 'doctorId', as: 'doctor' });

Patient.hasMany(Appointment, { foreignKey: 'patientId', as: 'appointments' });
Appointment.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });

Patient.hasOne(Bed, { foreignKey: 'currentPatientId', as: 'currentBed' });
Bed.belongsTo(Patient, { foreignKey: 'currentPatientId', as: 'currentPatient' });

Doctor.hasOne(Bed, { foreignKey: 'attendingDoctorId', as: 'assignedBed' });
Bed.belongsTo(Doctor, { foreignKey: 'attendingDoctorId', as: 'attendingDoctor' });

Appointment.hasOne(Prescription, { foreignKey: 'appointmentId', as: 'prescription' });
Prescription.belongsTo(Appointment, { foreignKey: 'appointmentId', as: 'appointment' });

Patient.hasMany(Prescription, { foreignKey: 'patientId', as: 'prescriptions' });
Prescription.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });

Doctor.hasMany(Prescription, { foreignKey: 'doctorId', as: 'prescriptions' });
Prescription.belongsTo(Doctor, { foreignKey: 'doctorId', as: 'doctor' });

Patient.hasMany(Invoice, { foreignKey: 'patientId', as: 'invoices' });
Invoice.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });

Doctor.hasMany(Invoice, { foreignKey: 'doctorId', as: 'invoices' });
Invoice.belongsTo(Doctor, { foreignKey: 'doctorId', as: 'doctor' });

Patient.hasMany(MedicalFile, { foreignKey: 'patientId', as: 'medicalFiles' });
MedicalFile.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });

Doctor.hasMany(MedicalFile, { foreignKey: 'doctorId', as: 'medicalFiles' });
MedicalFile.belongsTo(Doctor, { foreignKey: 'doctorId', as: 'doctor' });

module.exports = {
  sequelize,
  User,
  Doctor,
  Patient,
  Appointment,
  Bed,
  Prescription,
  Invoice,
  MedicalFile,
};
