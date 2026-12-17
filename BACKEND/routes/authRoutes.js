const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  getDemoUsers,
  updateProfile,
} = require('../controllers/authController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.get('/demo-users', getDemoUsers);
router.put('/profile', protect, updateProfile);
router.get('/users', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { User } = require('../models');
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'phone', 'department', 'status', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});
router.get('/users/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { User, Doctor, Patient } = require('../models');
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
    });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Get associated profiles
    let doctorProfile = null;
    let patientProfile = null;
    
    if (user.role === 'Doctor') {
      doctorProfile = await Doctor.findOne({ where: { userId: user.id } });
    } else if (user.role === 'Patient') {
      patientProfile = await Patient.findOne({ where: { userId: user.id } });
    }
    
    res.json({
      success: true,
      data: {
        ...user.toJSON(),
        doctorProfile,
        patientProfile,
      },
    });
  } catch (error) {
    next(error);
  }
});
router.put('/users/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { User } = require('../models');
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    const allowedFields = ['name', 'email', 'phone', 'role', 'department', 'status', 'avatar', 'avatarPublicId'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });
    
    // Handle password update if provided
    if (req.body.password) {
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.password, salt);
    }
    
    await user.save();
    
    res.json({
      success: true,
      data: user,
      message: 'User updated successfully',
    });
  } catch (error) {
    next(error);
  }
});
router.delete('/users/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { User, Doctor, Patient } = require('../models');
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Prevent admin from deleting themselves
    if (user.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    }
    
    // Delete associated profiles
    await Doctor.destroy({ where: { userId: user.id } });
    await Patient.destroy({ where: { userId: user.id } });
    // Delete user
    await user.destroy();
    
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
