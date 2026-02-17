const router = require('express').Router();
const { authRequired } = require('../middlewares/auth');
const { createOrder } = require('../controllers/orders.controller');

router.post('/', authRequired, createOrder);

module.exports = router;
