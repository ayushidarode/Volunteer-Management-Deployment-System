const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  requiredSkills: {
    type: [String],
    default: []
  },
  location: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  volunteersNeeded: {
    type: Number,
    default: 1
  },
  volunteersFilled: {
    type: Number,
    default: 0
  },
  priority: {
    type: String,
    enum: ['normal', 'urgent', 'critical'],
    default: 'normal'
  },
  status: {
    type: String,
    enum: ['open', 'filled', 'completed', 'cancelled'],
    default: 'open'
  }
}, {
  timestamps: true
});

const Opportunity = mongoose.model('Opportunity', opportunitySchema);
module.exports = Opportunity;
