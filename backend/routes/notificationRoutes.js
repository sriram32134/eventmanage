const express = require('express');
const router = express.Router();
const { 
  getNotifications, 
  markNotificationRead, 
  dismissNotification, 
  clearAllNotifications 
} = require('../controllers/notificationController');
const { verifyToken, verifyStudent } = require('../middleware/authMiddleware');

router.get('/', verifyToken, getNotifications);
router.patch('/:id/read', verifyToken, markNotificationRead);
router.delete('/clear-all', verifyToken, clearAllNotifications);
router.delete('/:id', verifyToken, dismissNotification);

module.exports = router;
