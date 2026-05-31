const router = require('express').Router();
const { authRequired, requireRole } = require('../middlewares/auth');
const { ROLES } = require('../utils/constants');
const { uploadImage } = require('../middlewares/upload');
const { createEvent, updateEvent, myEvents, getMyEvent, getMyEventStats } = require('../controllers/organizer.controller');

router.use(authRequired, requireRole(ROLES.ORGANIZER, ROLES.ADMIN));

router.post('/events', uploadImage.single('poster'), createEvent);
router.put('/events/:id', uploadImage.single('poster'), updateEvent);
router.get('/events', myEvents);
router.get('/events/:id', getMyEvent);
router.get('/events/:id/stats', getMyEventStats);

module.exports = router;
