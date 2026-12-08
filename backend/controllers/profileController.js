const fs = require('fs');
const path = require('path');
const User = require('../models/User');

const formatUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    dob: user.dob || '',
    phone: user.phone || '',
    address: user.address || '',
    profile_image: user.profile_image || '',
    profile_image_url: user.profile_image
        ? `${process.env.BASE_URL}/${user.profile_image}`
        : null,
});

// 1. Get Authenticated User Profile
const getProfile = async (req, res) => {
    return res.status(200).json({
        success: true,
        user: formatUser(req.user),
    });
};

// 2. Update Profile + Optional Image Upload
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const { name, email, dob, phone, address } = req.body || {};

        if (!name || !name.trim() || !email || !email.trim()) {
            return res.status(400).json({ success: false, message: 'Name and email are required' });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const emailTaken = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: user._id }, // Exclude current user!
        });
        if (emailTaken) {
            return res.status(409).json({ success: false, message: 'Email is already in use' });
        }

        // Handle Image Replace
        if (req.file) {
            if (user.profile_image) {
                const oldPath = path.join(__dirname, '..', user.profile_image);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            user.profile_image = `uploads/profiles/${req.file.filename}`;
        }

        user.name = name.trim();
        user.email = normalizedEmail;
        user.dob = dob || '';
        user.phone = phone ? phone.trim() : '';
        user.address = address ? address.trim() : '';

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: formatUser(user),
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
};

module.exports = { getProfile, updateProfile };