const mongoose = require('mongoose');

const savedPostSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  post_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  post_type: {
    type: String,
    enum: ['ADMIN_POST', 'STUDENT_POST'],
    required: true
  },
  saved_at: {
    type: Date,
    default: Date.now
  }
});

// Ensure a user cannot save the exact same post multiple times
savedPostSchema.index({ user_id: 1, post_id: 1 }, { unique: true });

module.exports = mongoose.model('SavedPost', savedPostSchema);
