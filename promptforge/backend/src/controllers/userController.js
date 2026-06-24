const User = require('../models/User');

// GET PROFILE: GET /api/user/profile
const getProfile = async (req, res) => {
  // req.user is already attached by the protect middleware
  res.status(200).json({ success: true, user: req.user });
};

// UPDATE PROFILE: PUT /api/user/profile
const updateProfile = async (req, res) => {
  try {
    const { name, bio, occupation, avatar, preferences } = req.body;

    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Only update fields that were actually provided
    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (occupation !== undefined) user.occupation = occupation;
    if (avatar !== undefined) user.avatar = avatar;
    if (preferences !== undefined) {
      // preferences is a plain JS object already (MySQL JSON column),
      // no .toObject() needed like the old Mongoose subdocument required
      user.preferences = { ...user.preferences, ...preferences };
    }

    await user.save();

    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CHANGE PASSWORD: PUT /api/user/password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    // Need the password field this time, so use the withPassword scope
    const user = await User.scope('withPassword').findByPk(req.user.id);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword; // Will be re-hashed by the beforeUpdate hook
    await user.save();

    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProfile, updateProfile, changePassword };
