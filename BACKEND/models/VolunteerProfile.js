const mongoose = require('mongoose');

const volunteerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  phone: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    default: ''
  },
  skills: {
    type: [String],
    default: []
  },
  experience: {
    type: String,
    enum: ['beginner', 'intermediate', 'expert'],
    default: 'beginner'
  },
  status: {
    type: String,
    enum: ['student', 'professional', 'freelancer', 'other'],
    default: 'student'
  },
  availability: {
    type: String,
    default: 'anytime'
  },
  totalHours: {
    type: Number,
    default: 0
  },
  eventsAttended: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const VolunteerProfile = mongoose.model('VolunteerProfile', volunteerProfileSchema);
module.exports = VolunteerProfile;
