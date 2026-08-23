const express = require('express');
const router = express.Router();
const { studentLogin, adminLogin, changePassword, getMe } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/student/login', studentLogin);
router.post('/admin/login', adminLogin);
router.post('/change-password', verifyToken, changePassword);
router.get('/me', verifyToken, getMe);

module.exports = router;
