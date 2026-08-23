const mongoose = require('mongoose');

const studentPostSchema = new mongoose.Schema({
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  requirement_type: {
    type: String,
    enum: ['Project Team', 'Hackathon', 'Sports', 'Cultural', 'Other'],
    required: true
  },
  image_url: {
    type: String,
    default: ''
  },
  reason: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: true
  },
  contact_information: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'REMOVED', 'EXPIRED'],
    default: 'ACTIVE'
  },
  expiry_date: {
    type: Date,
    default: null
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('StudentPost', studentPostSchema);
