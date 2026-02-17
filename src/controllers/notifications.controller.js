const Notification = require('../models/Notification');
const { asyncHandler } = require('../utils/asyncHandler');

const listMyNotifications = asyncHandler(async (req, res) => {
  const items = await Notification.find({ userId: req.user.sub }).sort({ createdAt: -1 }).limit(50).lean();
  res.json({ items });
});

const markRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await Notification.updateOne({ _id: id, userId: req.user.sub }, { $set: { isRead: true } });
  res.json({ ok: true });
});

module.exports = { listMyNotifications, markRead };
