const router = require('express').Router();
const ctrl = require('../controllers/analyticsController');
const { auth, authorize } = require('../middleware/auth');

router.get('/volunteer', auth, authorize('volunteer'), ctrl.volunteerStats);
router.get('/ngo', auth, authorize('ngo'), ctrl.ngoStats);

module.exports = router;
