const express = require('express');
const router = express.Router();
const { createStudent, getStudents, getStudentById, deleteStudent } = require('../controllers/studentController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

router.post('/', verifyToken, verifyAdmin, createStudent);
router.get('/', verifyToken, verifyAdmin, getStudents);
router.get('/:id', verifyToken, verifyAdmin, getStudentById);
router.delete('/:id', verifyToken, verifyAdmin, deleteStudent);

module.exports = router;
