const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['NORMAL', 'IMPORTANT', 'URGENT'],
    default: 'NORMAL'
  },
  image_url: {
    type: String,
    default: ''
  },
  is_highlighted: {
    type: Boolean,
    default: false
  },
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  expiry_date: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'EXPIRED', 'REMOVED'],
    default: 'ACTIVE'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('Announcement', announcementSchema);
