const router = require('express').Router();
const ctrl = require('../controllers/messageController');
const { auth } = require('../middleware/auth');

router.get('/conversations', auth, ctrl.getConversations);
router.get('/:partnerId', auth, ctrl.getChat);
router.post('/', auth, ctrl.send);

module.exports = router;
