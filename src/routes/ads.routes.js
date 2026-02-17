const router = require('express').Router();
const { authRequired, requireRole } = require('../middlewares/auth');
const { ROLES } = require('../utils/constants');
const { uploadImage } = require('../middlewares/upload');
const { listPublicAds, listAdminAds, createAd, deleteAd } = require('../controllers/ads.controller');

router.get('/', listPublicAds);

// admin ads
router.get('/admin/list', authRequired, requireRole(ROLES.ADMIN), listAdminAds);
router.post('/admin', authRequired, requireRole(ROLES.ADMIN), uploadImage.single('image'), createAd);
router.delete('/admin/:id', authRequired, requireRole(ROLES.ADMIN), deleteAd);

module.exports = router;
