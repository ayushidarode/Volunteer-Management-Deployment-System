const { Deployment, Opportunity, User, VolunteerProfile, Certificate } = require('../models');

// GET /api/analytics/volunteer
exports.volunteerStats = async (req, res) => {
  try {
    const profile = await VolunteerProfile.findOne({ userId: req.user.id });
    const certCount = await Certificate.countDocuments({ volunteerId: req.user.id });
    const deployments = await Deployment.countDocuments({ volunteerId: req.user.id });

    res.json({
      stats: {
        totalHours: profile ? profile.totalHours : 0,
        eventsAttended: profile ? profile.eventsAttended : 0,
        certificatesEarned: certCount,
        totalDeployments: deployments
      }
    });
  } catch (error) {
    console.error('VolunteerStats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/analytics/ngo
exports.ngoStats = async (req, res) => {
  try {
    const totalOpportunities = await Opportunity.countDocuments({ ngoId: req.user.id });
    const activeOpps = await Opportunity.countDocuments({ ngoId: req.user.id, status: 'open' });
    const totalDeployments = await Deployment.countDocuments({ ngoId: req.user.id });
    const completedDeployments = await Deployment.countDocuments({ ngoId: req.user.id, status: 'completed' });
    
    // Sum hours logged using aggregation
    const hoursResult = await Deployment.aggregate([
      { $match: { ngoId: req.user.id } },
      { $group: { _id: null, total: { $sum: "$hoursLogged" } } }
    ]);
    const totalHours = hoursResult.length > 0 ? hoursResult[0].total : 0;

    // Count unique volunteers using distinct
    const uniqueVolunteers = await Deployment.distinct('volunteerId', { ngoId: req.user.id });

    res.json({
      stats: {
        totalOpportunities,
        activeOpportunities: activeOpps,
        totalVolunteers: uniqueVolunteers.length,
        totalDeployments,
        completedTasks: completedDeployments,
        totalHoursLogged: totalHours,
        engagementRate: totalDeployments > 0 ? Math.round((completedDeployments / totalDeployments) * 100) : 0
      }
    });
  } catch (error) {
    console.error('NgoStats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
