const express = require('express');
const router = express.Router();
const { getCollegeInfo, updateCollegeInfo } = require('../controllers/collegeController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

router.get('/', getCollegeInfo);
router.put('/', verifyToken, verifyAdmin, updateCollegeInfo);

module.exports = router;
