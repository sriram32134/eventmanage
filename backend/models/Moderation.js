const mongoose = require('mongoose');

const moderationSchema = new mongoose.Schema({
  student_post_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentPost',
    required: true
  },
  admin_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  removed_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Moderation', moderationSchema);
