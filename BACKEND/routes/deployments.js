const router = require('express').Router();
const ctrl = require('../controllers/deploymentController');
const { auth, authorize } = require('../middleware/auth');

router.post('/', auth, authorize('ngo'), ctrl.assign);
router.get('/my', auth, ctrl.myDeployments);
router.put('/:id/status', auth, authorize('ngo', 'admin'), ctrl.updateStatus);
router.post('/:id/apply', auth, authorize('volunteer'), ctrl.apply);

module.exports = router;
