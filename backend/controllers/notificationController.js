const Notification = require('../models/Notification');

// Get active notifications for current student
const getNotifications = async (req, res) => {
  try {
    const userId = req.user._id;

    // Notifications directed to this user or global notifications (user_id is null)
    // AND NOT dismissed by this user
    const notifications = await Notification.find({
      $or: [
        { user_id: userId },
        { user_id: null }
      ],
      dismissed_by: { $ne: userId }
    }).sort({ created_at: -1 }).limit(30);

    const formattedNotifications = notifications.map(notif => {
      const isRead = notif.read_by.some(id => id.toString() === userId.toString());
      return {
        _id: notif._id,
        type: notif.type,
        title: notif.title,
        message: notif.message,
        reference_type: notif.reference_type,
        reference_id: notif.reference_id,
        created_at: notif.created_at,
        is_read: isRead
      };
    });

    const unreadCount = formattedNotifications.filter(n => !n.is_read).length;

    return res.json({
      notifications: formattedNotifications,
      unread_count: unreadCount
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching notifications', error: error.message });
  }
};

// Mark single notification as read
const markNotificationRead = async (req, res) => {
  try {
    const userId = req.user._id;
    const notifId = req.params.id;

    await Notification.findByIdAndUpdate(notifId, {
      $addToSet: { read_by: userId }
    });

    return res.json({ message: 'Notification marked as read' });
  } catch (error) {
    return res.status(500).json({ message: 'Error marking notification read', error: error.message });
  }
};

// Dismiss single notification
const dismissNotification = async (req, res) => {
  try {
    const userId = req.user._id;
    const notifId = req.params.id;

    await Notification.findByIdAndUpdate(notifId, {
      $addToSet: { dismissed_by: userId }
    });

    return res.json({ message: 'Notification dismissed successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Error dismissing notification', error: error.message });
  }
};

// Clear all notifications for user
const clearAllNotifications = async (req, res) => {
  try {
    const userId = req.user._id;

    await Notification.updateMany(
      {
        $or: [
          { user_id: userId },
          { user_id: null }
        ],
        dismissed_by: { $ne: userId }
      },
      {
        $addToSet: { dismissed_by: userId }
      }
    );

    return res.json({ message: 'All notifications cleared successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Error clearing notifications', error: error.message });
  }
};

module.exports = {
  getNotifications,
  markNotificationRead,
  dismissNotification,
  clearAllNotifications
};
