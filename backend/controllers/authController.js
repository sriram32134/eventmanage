const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'mysecretkey', {
    expiresIn: '7d'
  });
};

// Student Login (Student ID + Password)
const studentLogin = async (req, res) => {
  try {
    const { student_id, password } = req.body;

    if (!student_id || !password) {
      return res.status(400).json({ message: 'Student ID and Password are required' });
    }

    const student = await User.findOne({ 
      student_id: { $regex: new RegExp(`^${student_id.trim()}$`, 'i') }, 
      role: 'STUDENT' 
    });

    if (!student) {
      return res.status(401).json({ message: 'Invalid Student ID or Password' });
    }

    const isMatch = await bcrypt.compare(password, student.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid Student ID or Password' });
    }

    const token = generateToken(student._id, student.role);

    return res.json({
      message: 'Student login successful',
      token,
      user: {
        id: student._id,
        student_id: student.student_id,
        name: student.name,
        email: student.email,
        department: student.department,
        year: student.year,
        section: student.section,
        role: student.role,
        is_temporary_password: student.is_temporary_password
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during student login', error: error.message });
  }
};

// Admin Login (Email + Password)
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and Password are required' });
    }

    const admin = await User.findOne({ 
      email: email.toLowerCase().trim(), 
      role: 'ADMIN' 
    });

    if (!admin) {
      return res.status(401).json({ message: 'Invalid Admin Credentials' });
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid Admin Credentials' });
    }

    const token = generateToken(admin._id, admin.role);

    return res.json({
      message: 'Admin login successful',
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        is_temporary_password: false
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during admin login', error: error.message });
  }
};

// Change Password (Used for mandatory first login & general change)
const changePassword = async (req, res) => {
  try {
    const { new_password, current_password } = req.body;

    if (!new_password || new_password.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters long' });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // If it's not a temporary password, verify the current password first
    if (!user.is_temporary_password && current_password) {
      const isMatch = await bcrypt.compare(current_password, user.password_hash);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
    }

    const salt = await bcrypt.genSalt(10);
    user.password_hash = await bcrypt.hash(new_password, salt);
    user.is_temporary_password = false;
    await user.save();

    return res.json({
      message: 'Password updated successfully',
      is_temporary_password: false
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error changing password', error: error.message });
  }
};

// Get current user details
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password_hash');
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching user details', error: error.message });
  }
};

module.exports = {
  studentLogin,
  adminLogin,
  changePassword,
  getMe
};
