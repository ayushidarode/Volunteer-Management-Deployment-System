const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema({
  volunteerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  opportunityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true
  },
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  hoursLogged: {
    type: Number,
    default: 0
  },
  attended: {
    type: Boolean,
    default: false
  },
  feedback: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

const Deployment = mongoose.model('Deployment', deploymentSchema);
module.exports = Deployment;
