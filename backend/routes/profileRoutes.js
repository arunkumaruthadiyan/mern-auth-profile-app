const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/profileController');
const protect = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// protect runs FIRST, then upload.single('profile_image') parses FormData + req.body!
router.get('/', protect, getProfile);
router.post('/update', protect, upload.single('profile_image'), updateProfile);

module.exports = router;