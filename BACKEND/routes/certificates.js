const router = require('express').Router();
const ctrl = require('../controllers/certificateController');
const { auth, authorize } = require('../middleware/auth');

router.post('/', auth, authorize('ngo', 'admin'), ctrl.issue);
router.get('/my', auth, ctrl.myCertificates);

module.exports = router;
