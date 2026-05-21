const { Deployment, Opportunity, User, VolunteerProfile, Notification } = require('../models');

// POST /api/deployments  (assign volunteer to opportunity)
exports.assign = async (req, res) => {
  try {
    const { volunteerId, opportunityId } = req.body;

    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) return res.status(404).json({ message: 'Opportunity not found' });

    // Check if already assigned
    const existing = await Deployment.findOne({ volunteerId, opportunityId });
    if (existing) return res.status(400).json({ message: 'Volunteer already assigned' });

    const deployment = new Deployment({
      volunteerId,
      opportunityId,
      ngoId: opportunity.ngoId,
      status: 'pending'
    });

    await deployment.save();

    // Update filled count
    opportunity.volunteersFilled += 1;
    await opportunity.save();

    // Create notification for the volunteer
    await Notification.create({
      userId: volunteerId,
      type: 'assignment',
      title: 'New Assignment',
      content: `You have been assigned to "${opportunity.title}"`,
      link: `/volunteer/calendar`
    });

    res.status(201).json({ message: 'Volunteer assigned', deployment });
  } catch (error) {
    console.error('Assign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/deployments/my  (volunteer's deployments)
exports.myDeployments = async (req, res) => {
  try {
    const deployments = await Deployment.find({ volunteerId: req.user.id })
      .populate({
        path: 'opportunityId',
        populate: { path: 'ngoId', select: 'name' }
      })
      .sort({ createdAt: -1 });

    // Format to match frontend expectation (mapping opportunityId to opportunity)
    const formatted = deployments.map(d => ({
      ...d.toObject(),
      opportunity: d.opportunityId
    }));

    res.json({ deployments: formatted });
  } catch (error) {
    console.error('My deployments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/deployments/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status, hoursLogged } = req.body;
    const deployment = await Deployment.findById(req.params.id);
    if (!deployment) return res.status(404).json({ message: 'Not found' });

    deployment.status = status;
    if (hoursLogged !== undefined) deployment.hoursLogged = hoursLogged;
    
    if (status === 'completed') {
      deployment.attended = true;
      // Update volunteer total hours
      const profile = await VolunteerProfile.findOne({ userId: deployment.volunteerId });
      if (profile) {
        profile.totalHours += hoursLogged || 0;
        profile.eventsAttended += 1;
        await profile.save();
      }
    }

    await deployment.save();
    res.json({ message: 'Status updated', deployment });
  } catch (error) {
    console.error('Update deployment status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/deployments/:id/apply  (volunteer applies)
exports.apply = async (req, res) => {
  try {
    const opportunityId = req.params.id;
    const volunteerId = req.user.id;

    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) return res.status(404).json({ message: 'Opportunity not found' });

    if (opportunity.volunteersFilled >= opportunity.volunteersNeeded) {
      return res.status(400).json({ message: 'Opportunity is already filled' });
    }

    const existing = await Deployment.findOne({ volunteerId, opportunityId });
    if (existing) return res.status(400).json({ message: 'Already applied' });

    const deployment = new Deployment({
      volunteerId,
      opportunityId,
      ngoId: opportunity.ngoId,
      status: 'pending'
    });

    await deployment.save();

    opportunity.volunteersFilled += 1;
    await opportunity.save();

    // Notify the NGO
    await Notification.create({
      userId: opportunity.ngoId,
      type: 'assignment',
      title: 'New Application',
      content: `A volunteer has applied for "${opportunity.title}"`,
      link: `/ngo/dashboard`
    });

    res.status(201).json({ message: 'Application submitted', deployment });
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
