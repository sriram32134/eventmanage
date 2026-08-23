const mongoose = require('mongoose');

const collegeInfoSchema = new mongoose.Schema({
  college_name: {
    type: String,
    required: true,
    default: 'MVGR College of Engineering'
  },
  description: {
    type: String,
    default: 'MVGR College of Engineering is committed to providing students with opportunities for academic growth, innovation, sports, technical activities and collaboration.'
  },
  logo_url: {
    type: String,
    default: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=300&q=80'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('CollegeInfo', collegeInfoSchema);
