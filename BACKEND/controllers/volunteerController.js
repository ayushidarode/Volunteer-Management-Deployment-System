const { VolunteerProfile, User } = require('../models');

// GET /api/volunteers/profile
exports.getProfile = async (req, res) => {
  try {
    const profile = await VolunteerProfile.findOne({ userId: req.user.id })
      .populate('userId', 'name email');
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json({ profile });
  } catch (error) {
    console.error('GetProfile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/volunteers/profile
exports.updateProfile = async (req, res) => {
  try {
    const { phone, address, skills, experience, status, availability } = req.body;

    const profile = await VolunteerProfile.findOneAndUpdate(
      { userId: req.user.id },
      { phone, address, skills, experience, status, availability },
      { new: true, upsert: true }
    );

    res.json({ message: 'Profile updated successfully', profile });
  } catch (error) {
    console.error('UpdateProfile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/volunteers/list  (for NGOs)
exports.listVolunteers = async (req, res) => {
  try {
    const { skill, availability, search } = req.query;

    const query = {};
    if (skill) {
      query.skills = skill; // Mongoose handles array membership automatically
    }
    if (availability) {
      query.availability = availability;
    }

    const profiles = await VolunteerProfile.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ volunteers: profiles });
  } catch (error) {
    console.error('ListVolunteers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
