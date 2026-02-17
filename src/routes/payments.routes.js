const router = require('express').Router();
const { authRequired } = require('../middlewares/auth');
const { mockPayment } = require('../controllers/orders.controller');

router.post('/mock', authRequired, mockPayment);

module.exports = router;
