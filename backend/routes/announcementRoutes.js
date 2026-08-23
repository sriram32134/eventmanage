const express = require('express');
const router = express.Router();
const { 
  createAnnouncement, 
  getAnnouncements, 
  getAllAnnouncementsForAdmin,
  updateAnnouncement, 
  toggleHighlightAnnouncement,
  deleteAnnouncement 
} = require('../controllers/announcementController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

router.get('/', getAnnouncements);
router.get('/admin-all', verifyToken, verifyAdmin, getAllAnnouncementsForAdmin);
router.post('/', verifyToken, verifyAdmin, createAnnouncement);
router.put('/:id', verifyToken, verifyAdmin, updateAnnouncement);
router.patch('/:id/highlight', verifyToken, verifyAdmin, toggleHighlightAnnouncement);
router.delete('/:id', verifyToken, verifyAdmin, deleteAnnouncement);

module.exports = router;
