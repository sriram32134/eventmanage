const Announcement = require('../models/Announcement');
const Notification = require('../models/Notification');

// Create Announcement (Admin)
const createAnnouncement = async (req, res) => {
  try {
    const { title, description, priority, image_url, is_highlighted, expiry_date } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and Description are required' });
    }

    const announcement = await Announcement.create({
      title: title.trim(),
      description: description.trim(),
      priority: priority || 'NORMAL',
      image_url: image_url || '',
      is_highlighted: !!is_highlighted,
      expiry_date: expiry_date || null,
      created_by: req.user._id,
      status: 'ACTIVE'
    });

    // Send Notification
    const notifType = is_highlighted || priority === 'URGENT' || priority === 'IMPORTANT' 
      ? 'IMPORTANT_ANNOUNCEMENT' 
      : 'NEW_ANNOUNCEMENT';

    const notifTitle = is_highlighted 
      ? '🚨 Important Announcement' 
      : '📢 New Announcement';

    await Notification.create({
      type: notifType,
      title: notifTitle,
      message: announcement.title,
      reference_type: 'ANNOUNCEMENT',
      reference_id: announcement._id.toString()
    });

    return res.status(201).json({ message: 'Announcement created successfully', announcement });
  } catch (error) {
    return res.status(500).json({ message: 'Error creating announcement', error: error.message });
  }
};

// Get Announcements (Active & non-expired for students)
const getAnnouncements = async (req, res) => {
  try {
    const { highlighted_only } = req.query;
    const now = new Date();

    let query = {
      status: 'ACTIVE',
      $or: [
        { expiry_date: null },
        { expiry_date: { $gt: now } }
      ]
    };

    if (highlighted_only === 'true') {
      query.is_highlighted = true;
    }

    const announcements = await Announcement.find(query)
      .sort({ is_highlighted: -1, created_at: -1 });

    return res.json({ announcements, count: announcements.length });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching announcements', error: error.message });
  }
};

// Get all announcements for Admin (including expired/inactive)
const getAllAnnouncementsForAdmin = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ created_at: -1 });
    return res.json({ announcements, count: announcements.length });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching admin announcements', error: error.message });
  }
};

// Update Announcement (Admin)
const updateAnnouncement = async (req, res) => {
  try {
    const { title, description, priority, image_url, is_highlighted, expiry_date, status } = req.body;

    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    if (title) announcement.title = title.trim();
    if (description) announcement.description = description.trim();
    if (priority) announcement.priority = priority;
    if (image_url !== undefined) announcement.image_url = image_url;
    if (is_highlighted !== undefined) announcement.is_highlighted = is_highlighted;
    if (expiry_date !== undefined) announcement.expiry_date = expiry_date;
    if (status) announcement.status = status;

    await announcement.save();

    return res.json({ message: 'Announcement updated successfully', announcement });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating announcement', error: error.message });
  }
};

// Toggle Announcement Highlight Status (Admin)
const toggleHighlightAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    announcement.is_highlighted = !announcement.is_highlighted;
    await announcement.save();

    return res.json({ 
      message: `Announcement ${announcement.is_highlighted ? 'highlighted' : 'unhighlighted'} successfully`, 
      announcement 
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error toggling announcement highlight', error: error.message });
  }
};

// Delete Announcement (Admin)
const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    return res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting announcement', error: error.message });
  }
};

module.exports = {
  createAnnouncement,
  getAnnouncements,
  getAllAnnouncementsForAdmin,
  updateAnnouncement,
  toggleHighlightAnnouncement,
  deleteAnnouncement
};
