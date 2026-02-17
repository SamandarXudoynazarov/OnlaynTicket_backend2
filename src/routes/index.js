const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/events', require('./events.routes'));
router.use('/orders', require('./orders.routes'));
router.use('/payments', require('./payments.routes'));
router.use('/my', require('./my.routes'));
router.use('/organizer', require('./organizer.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/ads', require('./ads.routes'));

module.exports = router;
