const router = require('express').Router();
const { authRequired } = require('../middlewares/auth');
const { myTickets, myTicketDetail } = require('../controllers/my.controller');
const { listMyNotifications, markRead } = require('../controllers/notifications.controller');

router.get('/tickets', authRequired, myTickets);
router.get('/tickets/:ticketId', authRequired, myTicketDetail);

router.get('/notifications', authRequired, listMyNotifications);
router.post('/notifications/:id/read', authRequired, markRead);

module.exports = router;
