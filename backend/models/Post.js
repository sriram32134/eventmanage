const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  subtitle: {
    type: String,
    trim: true,
    default: ''
  },
  category: {
    type: String,
    enum: ['EVENT', 'HACKATHON', 'SESSION', 'SPORTS'],
    required: true
  },
  image_url: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: true
  },
  event_date: {
    type: Date,
    required: true
  },
  start_time: {
    type: String,
    default: ''
  },
  end_time: {
    type: String,
    default: ''
  },
  venue: {
    type: String,
    default: ''
  },
  youtube_url: {
    type: String,
    default: ''
  },
  reference_links: [{
    label: { type: String, default: '' },
    url: { type: String, default: '' }
  }],
  registration_url: {
    type: String,
    default: ''
  },
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('Post', postSchema);
