const { Opportunity, Deployment, VolunteerProfile } = require('../models');

/**

* =========================================
* CREATE OPPORTUNITY
* POST /api/opportunities
* =========================================
  */

exports.create = async (req, res) => {
try {
const {
title,
description,
requiredSkills,
location,
date,
endDate,
volunteersNeeded,
priority,
category,
image
} = req.body;

```
// Validation
if (!title || !description || !location || !date) {
  return res.status(400).json({
    success: false,
    message: 'Please fill all required fields'
  });
}

const opportunity = await Opportunity.create({
  ngoId: req.user.id,
  title,
  description,
  requiredSkills: requiredSkills || [],
  location,
  date,
  endDate,
  volunteersNeeded: volunteersNeeded || 1,
  volunteersFilled: 0,
  priority: priority || 'normal',
  category: category || 'General',
  image,
  status: 'open'
});

res.status(201).json({
  success: true,
  message: 'Opportunity created successfully',
  opportunity
});
```

} catch (error) {
console.error('Create Opportunity Error:', error);

```
res.status(500).json({
  success: false,
  message: 'Server Error'
});
```

}
};

/**

* =========================================
* GET ALL OPPORTUNITIES
* GET /api/opportunities
* =========================================
  */

exports.list = async (req, res) => {
try {

```
const {
  status,
  priority,
  category,
  skill,
  search,
  page = 1,
  limit = 10
} = req.query;

const query = {};

// Filters
if (status) query.status = status;

if (priority) query.priority = priority;

if (category) query.category = category;

if (skill) {
  query.requiredSkills = {
    $in: [skill]
  };
}

// Search Functionality
if (search) {
  query.$or = [
    {
      title: {
        $regex: search,
        $options: 'i'
      }
    },
    {
      description: {
        $regex: search,
        $options: 'i'
      }
    },
    {
      location: {
        $regex: search,
        $options: 'i'
      }
    }
  ];
}

const opportunities = await Opportunity.find(query)
  .populate('ngoId', 'name email')
  .sort({ createdAt: -1 })
  .skip((page - 1) * limit)
  .limit(Number(limit));

const total = await Opportunity.countDocuments(query);

res.json({
  success: true,
  total,
  currentPage: Number(page),
  totalPages: Math.ceil(total / limit),
  opportunities
});
```

} catch (error) {
console.error('Get Opportunities Error:', error);

```
res.status(500).json({
  success: false,
  message: 'Server Error'
});
```

}
};

/**

* =========================================
* GET NGO OPPORTUNITIES
* GET /api/opportunities/my
* =========================================
  */

exports.myOpportunities = async (req, res) => {
try {

```
const opportunities = await Opportunity.find({
  ngoId: req.user.id
}).sort({ createdAt: -1 });

const detailedOpportunities = await Promise.all(
  opportunities.map(async (opp) => {

    const deployments = await Deployment.find({
      opportunityId: opp._id
    }).populate('volunteerId', 'name email');

    return {
      ...opp.toObject(),
      deployments
    };
  })
);

res.json({
  success: true,
  opportunities: detailedOpportunities
});
```

} catch (error) {
console.error('My Opportunities Error:', error);

```
res.status(500).json({
  success: false,
  message: 'Server Error'
});
```

}
};

/**

* =========================================
* GET SINGLE OPPORTUNITY
* GET /api/opportunities/:id
* =========================================
  */

exports.getById = async (req, res) => {
try {

```
const opportunity = await Opportunity.findById(req.params.id)
  .populate('ngoId', 'name email');

if (!opportunity) {
  return res.status(404).json({
    success: false,
    message: 'Opportunity not found'
  });
}

const deployments = await Deployment.find({
  opportunityId: opportunity._id
}).populate('volunteerId', 'name email');

res.json({
  success: true,
  opportunity: {
    ...opportunity.toObject(),
    deployments
  }
});
```

} catch (error) {
console.error('Get Opportunity Error:', error);

```
res.status(500).json({
  success: false,
  message: 'Server Error'
});
```

}
};

/**

* =========================================
* UPDATE OPPORTUNITY
* PUT /api/opportunities/:id
* =========================================
  */

exports.update = async (req, res) => {
try {

```
const opportunity = await Opportunity.findById(req.params.id);

if (!opportunity) {
  return res.status(404).json({
    success: false,
    message: 'Opportunity not found'
  });
}

// Authorization Check
if (opportunity.ngoId.toString() !== req.user.id) {
  return res.status(403).json({
    success: false,
    message: 'Unauthorized access'
  });
}

Object.assign(opportunity, req.body);

await opportunity.save();

res.json({
  success: true,
  message: 'Opportunity updated successfully',
  opportunity
});
```

} catch (error) {
console.error('Update Opportunity Error:', error);

```
res.status(500).json({
  success: false,
  message: 'Server Error'
});
```

}
};

/**

* =========================================
* DELETE OPPORTUNITY
* DELETE /api/opportunities/:id
* =========================================
  */

exports.remove = async (req, res) => {
try {

```
const opportunity = await Opportunity.findById(req.params.id);

if (!opportunity) {
  return res.status(404).json({
    success: false,
    message: 'Opportunity not found'
  });
}

// Authorization Check
if (
  opportunity.ngoId.toString() !== req.user.id &&
  req.user.role !== 'admin'
) {
  return res.status(403).json({
    success: false,
    message: 'Unauthorized access'
  });
}

await opportunity.deleteOne();

res.json({
  success: true,
  message: 'Opportunity deleted successfully'
});
```

} catch (error) {
console.error('Delete Opportunity Error:', error);

```
res.status(500).json({
  success: false,
  message: 'Server Error'
});
```

}
};

/**

* =========================================
* MATCH VOLUNTEERS
* POST /api/opportunities/:id/match
* =========================================
  */

exports.matchVolunteers = async (req, res) => {
try {

```
const opportunity = await Opportunity.findById(req.params.id);

if (!opportunity) {
  return res.status(404).json({
    success: false,
    message: 'Opportunity not found'
  });
}

// Match Volunteers Based On Skills
const matchedProfiles = await VolunteerProfile.find({
  skills: {
    $in: opportunity.requiredSkills
  }
})
  .populate('userId', 'name email')
  .limit(
    opportunity.volunteersNeeded -
    opportunity.volunteersFilled
  );

res.json({
  success: true,
  totalMatched: matchedProfiles.length,
  matchedProfiles
});
```

} catch (error) {
console.error('Volunteer Match Error:', error);

```
res.status(500).json({
  success: false,
  message: 'Server Error'
});
```

}
};
