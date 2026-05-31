const router = require('express').Router();
const { authRequired, requireRole } = require('../middlewares/auth');
const { ROLES } = require('../utils/constants');
const { pendingEvents, approveEvent, rejectEvent, makeOrganizer, stats, approvedEventsReport, listUsers } = require('../controllers/admin.controller');

router.use(authRequired, requireRole(ROLES.ADMIN));

router.get('/stats', stats);

router.get('/events/pending', pendingEvents);
router.post('/events/:id/approve', approveEvent);
router.post('/events/:id/reject', rejectEvent);

router.get('/events/approved-report', approvedEventsReport);

router.post('/users/:userId/make-organizer', makeOrganizer);
router.get('/users', listUsers);

module.exports = router;
