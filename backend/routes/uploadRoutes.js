const express = require('express');
const router = express.Router();
const multer = require('multer');
const imagekit = require('../config/imagekit');
const { verifyToken } = require('../middleware/authMiddleware');

const storage = multer.memoryStorage();
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

router.post('/', verifyToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' });
    }

    if (!imagekit) {
      return res.status(500).json({ message: 'ImageKit is not configured properly' });
    }

    const uploadResponse = await imagekit.upload({
      file: req.file.buffer.toString('base64'),
      fileName: `college_app_${Date.now()}_${req.file.originalname.replace(/[^a-zA-Z0-9.]/g, '_')}`,
      folder: '/college_events'
    });

    return res.json({
      url: uploadResponse.url,
      fileId: uploadResponse.fileId,
      name: uploadResponse.name
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error uploading image to ImageKit', error: error.message });
  }
});

module.exports = router;
