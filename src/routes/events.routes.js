const router = require('express').Router();
const { listPublicEvents, getPublicEvent } = require('../controllers/events.controller');

router.get('/', listPublicEvents);
router.get('/:id', getPublicEvent);

module.exports = router;
