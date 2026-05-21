const router = require('express').Router();
const ctrl = require('../controllers/opportunityController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, ctrl.list);
router.get('/my', auth, authorize('ngo'), ctrl.myOpportunities);
router.get('/:id', auth, ctrl.getById);
router.post('/', auth, authorize('ngo'), ctrl.create);
router.put('/:id', auth, authorize('ngo'), ctrl.update);
router.delete('/:id', auth, authorize('ngo', 'admin'), ctrl.remove);
router.post('/:id/match', auth, authorize('ngo'), ctrl.matchVolunteers);

module.exports = router;
