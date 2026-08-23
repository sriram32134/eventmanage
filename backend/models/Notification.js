const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null // null implies broadcast to all students
  },
  type: {
    type: String,
    enum: ['NEW_ANNOUNCEMENT', 'IMPORTANT_ANNOUNCEMENT', 'NEW_EVENT', 'UPDATED_EVENT', 'POST_REMOVED'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  reference_type: {
    type: String,
    enum: ['ANNOUNCEMENT', 'POST', 'STUDENT_POST'],
    default: null
  },
  reference_id: {
    type: String,
    default: null
  },
  read_by: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  dismissed_by: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('Notification', notificationSchema);
