const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

// Helper to generate temporary password
const generateTempPassword = (studentId) => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const prefix = studentId.slice(0, 4).toUpperCase();
  return `${prefix}@${randomDigits}`;
};

// Admin adds student
const createStudent = async (req, res) => {
  try {
    const { student_id, name, email, department, year, section } = req.body;

    if (!student_id || !name || !email) {
      return res.status(400).json({ message: 'Student ID, Name, and Email are required' });
    }

    const existingStudentId = await User.findOne({ student_id: student_id.trim().toUpperCase() });
    if (existingStudentId) {
      return res.status(400).json({ message: 'Student ID already exists' });
    }

    const existingEmail = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email address already registered' });
    }

    const tempPassword = generateTempPassword(student_id.trim());
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(tempPassword, salt);

    const newStudent = await User.create({
      student_id: student_id.trim().toUpperCase(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      department: department ? department.trim().toUpperCase() : 'CSE',
      year: year ? year.toString().trim() : '3',
      section: section ? section.trim().toUpperCase() : 'A',
      password_hash: hashedPassword,
      is_temporary_password: true,
      role: 'STUDENT'
    });

    return res.status(201).json({
      message: 'Student account created successfully',
      student: {
        id: newStudent._id,
        student_id: newStudent.student_id,
        name: newStudent.name,
        email: newStudent.email,
        department: newStudent.department,
        year: newStudent.year,
        section: newStudent.section,
        created_at: newStudent.created_at
      },
      temporary_password: tempPassword
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error creating student account', error: error.message });
  }
};

// Admin gets all students with flexible department, year, and search filters
const getStudents = async (req, res) => {
  try {
    const { department, year, search } = req.query;
    let query = { role: 'STUDENT' };

    if (department && department !== 'ALL') {
      if (department.toUpperCase() === 'DE') {
        query.department = { $regex: /DE|IT/i };
      } else {
        query.department = { $regex: new RegExp(department.trim(), 'i') };
      }
    }

    if (year && year !== 'ALL') {
      const yearDigit = year.toString().replace(/[^0-9]/g, '');
      if (yearDigit) {
        query.year = { $regex: new RegExp(yearDigit, 'i') };
      }
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { student_id: regex },
        { email: regex }
      ];
    }

    const students = await User.find(query)
      .select('-password_hash')
      .sort({ created_at: -1 });

    return res.json({ students, count: students.length });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching students list', error: error.message });
  }
};

// Admin gets single student
const getStudentById = async (req, res) => {
  try {
    const idParam = req.params.id;
    let queryConditions = [{ student_id: idParam }];
    if (mongoose.Types.ObjectId.isValid(idParam)) {
      queryConditions.push({ _id: idParam });
    }

    const student = await User.findOne({
      role: 'STUDENT',
      $or: queryConditions
    }).select('-password_hash');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    return res.json({ student });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching student details', error: error.message });
  }
};

// Admin deletes student account (by ObjectId or student_id)
const deleteStudent = async (req, res) => {
  try {
    const idParam = req.params.id;
    let queryConditions = [{ student_id: idParam }, { email: idParam.toLowerCase() }];
    if (mongoose.Types.ObjectId.isValid(idParam)) {
      queryConditions.push({ _id: idParam });
    }

    const student = await User.findOneAndDelete({
      role: 'STUDENT',
      $or: queryConditions
    });

    if (!student) {
      return res.status(404).json({ message: 'Student account not found' });
    }
    return res.json({ message: 'Student account deleted successfully', deleted_id: student._id });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting student account', error: error.message });
  }
};

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  deleteStudent
};
