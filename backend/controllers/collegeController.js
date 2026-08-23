const CollegeInfo = require('../models/CollegeInfo');

// Get College Info
const getCollegeInfo = async (req, res) => {
  try {
    let info = await CollegeInfo.findOne();
    if (!info) {
      info = await CollegeInfo.create({
        college_name: 'MVGR College of Engineering',
        description: 'MVGR College of Engineering is committed to providing students with opportunities for academic growth, innovation, sports, technical activities and collaboration.',
        logo_url: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=300&q=80'
      });
    }
    return res.json({ college: info });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching college information', error: error.message });
  }
};

// Update College Info (Admin)
const updateCollegeInfo = async (req, res) => {
  try {
    const { college_name, description, logo_url } = req.body;

    let info = await CollegeInfo.findOne();
    if (!info) {
      info = new CollegeInfo();
    }

    if (college_name) info.college_name = college_name.trim();
    if (description) info.description = description.trim();
    if (logo_url !== undefined) info.logo_url = logo_url;

    await info.save();

    return res.json({ message: 'College information updated successfully', college: info });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating college information', error: error.message });
  }
};

module.exports = {
  getCollegeInfo,
  updateCollegeInfo
};
