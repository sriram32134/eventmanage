const express = require('express');
const router = express.Router();
const { 
  createStudentPost, 
  getStudentPosts, 
  getMyStudentPosts, 
  getAllStudentPostsForAdmin,
  deleteStudentPostByAdmin 
} = require('../controllers/studentPostController');
const { verifyToken, verifyStudent, verifyAdmin } = require('../middleware/authMiddleware');

router.get('/', getStudentPosts);
router.get('/my-posts', verifyToken, verifyStudent, getMyStudentPosts);
router.get('/admin-all', verifyToken, verifyAdmin, getAllStudentPostsForAdmin);
router.post('/', verifyToken, verifyStudent, createStudentPost);
router.delete('/:id', verifyToken, verifyAdmin, deleteStudentPostByAdmin);

module.exports = router;
