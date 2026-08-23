const express = require('express');
const router = express.Router();
const { createPost, getPosts, getPostById, updatePost, deletePost } = require('../controllers/postController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

router.get('/', getPosts);
router.get('/:id', getPostById);
router.post('/', verifyToken, verifyAdmin, createPost);
router.put('/:id', verifyToken, verifyAdmin, updatePost);
router.delete('/:id', verifyToken, verifyAdmin, deletePost);

module.exports = router;
