const { Certificate, Deployment, Opportunity, User } = require('../models');

// POST /api/certificates  (issue certificate after completion)
exports.issue = async (req, res) => {
  try {
    const { deploymentId } = req.body;

    const deployment = await Deployment.findById(deploymentId)
      .populate('volunteerId', 'name')
      .populate({
        path: 'opportunityId',
        populate: { path: 'ngoId', select: 'name' }
      });

    if (!deployment) return res.status(404).json({ message: 'Deployment not found' });
    if (deployment.status !== 'completed') {
      return res.status(400).json({ message: 'Deployment must be completed first' });
    }

    // Check if certificate already exists
    const existing = await Certificate.findOne({
      volunteerId: deployment.volunteerId._id,
      opportunityId: deployment.opportunityId._id
    });
    
    if (existing) return res.status(400).json({ message: 'Certificate already issued', certificate: existing });

    const certificate = new Certificate({
      volunteerId: deployment.volunteerId._id,
      ngoId: deployment.ngoId,
      opportunityId: deployment.opportunityId._id,
      volunteerName: deployment.volunteerId.name,
      ngoName: deployment.opportunityId.ngoId.name,
      eventName: deployment.opportunityId.title,
      hoursContributed: deployment.hoursLogged
    });

    await certificate.save();
    res.status(201).json({ message: 'Certificate issued', certificate });
  } catch (error) {
    console.error('Issue certificate error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/certificates/my
exports.myCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({ volunteerId: req.user.id })
      .sort({ issuedDate: -1 });
    res.json({ certificates });
  } catch (error) {
    console.error('My certificates error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
