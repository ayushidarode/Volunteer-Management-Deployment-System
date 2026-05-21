const router = require('express').Router();
const { getProfile, updateProfile, listVolunteers } = require('../controllers/volunteerController');
const { auth, authorize } = require('../middleware/auth');

router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.get('/list', auth, authorize('ngo', 'admin'), listVolunteers);

module.exports = router;
