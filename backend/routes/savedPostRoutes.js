const express = require('express');
const router = express.Router();
const { savePost, unsavePost, getSavedPosts } = require('../controllers/savedPostController');
const { verifyToken, verifyStudent } = require('../middleware/authMiddleware');

router.get('/', verifyToken, verifyStudent, getSavedPosts);
router.post('/', verifyToken, verifyStudent, savePost);
router.delete('/:postId', verifyToken, verifyStudent, unsavePost);

module.exports = router;
