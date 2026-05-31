const AdBanner = require('../models/AdBanner');
const { asyncHandler } = require('../utils/asyncHandler');
const { uploadImageBuffer, removeByPath } = require('../services/supabaseStorage');

const listPublicAds = asyncHandler(async (req, res) => {
  const now = new Date();
  const items = await AdBanner.find({ deadline: { $gt: now } }).sort({ deadline: 1 }).lean();
  res.json({ items });
});

const listAdminAds = asyncHandler(async (req, res) => {
  const items = await AdBanner.find({}).sort({ createdAt: -1 }).lean();
  res.json({ items });
});

const createAd = asyncHandler(async (req, res) => {
  const { deadline, link = '' } = req.body || {};
  if (!deadline) return res.status(400).json({ message: 'deadline is required' });
  if (!req.file) return res.status(400).json({ message: 'media file is required (field: image)' });

  const isVideo = req.file.mimetype.startsWith('video/');
  const folder = isVideo ? 'ads/videos' : 'ads/banners';

  const uploaded = await uploadImageBuffer({
    buffer: req.file.buffer,
    mimeType: req.file.mimetype,
    folder,
  });

  const ad = await AdBanner.create({
    mediaType: isVideo ? 'video' : 'image',
    imageUrl: uploaded.publicUrl,
    imagePath: uploaded.path,
    link,
    deadline: new Date(deadline),
  });

  res.status(201).json({ ad });
});

const deleteAd = asyncHandler(async (req, res) => {
  const ad = await AdBanner.findById(req.params.id);
  if (!ad) return res.status(404).json({ message: 'Ad not found' });

  if (ad.imagePath) {
    await removeByPath(ad.imagePath).catch(() => {});
  }
  await AdBanner.deleteOne({ _id: ad._id });
  res.json({ ok: true });
});

module.exports = { listPublicAds, listAdminAds, createAd, deleteAd };
