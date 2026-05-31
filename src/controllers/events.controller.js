const Event = require('../models/Event');
const TicketZone = require('../models/TicketZone');
const { asyncHandler } = require('../utils/asyncHandler');
const { EVENT_STATUS } = require('../utils/constants');

const listPublicEvents = asyncHandler(async (req, res) => {
  const {
    category, region, isFree, q,
    page = 1, limit = 12,
  } = req.query;

  const { dateFrom, dateTo } = req.query;
  const filter = { status: EVENT_STATUS.APPROVED };

  if (category) filter.category = category;
  if (region) filter.region = region;
  if (typeof isFree !== 'undefined') filter.isFree = (String(isFree) === 'true');
  if (q) filter.title = { $regex: String(q), $options: 'i' };
  if (dateFrom || dateTo) {
    filter.dateTime = {};
    if (dateFrom) filter.dateTime.$gte = new Date(String(dateFrom));
    if (dateTo) filter.dateTime.$lte = new Date(String(dateTo));
  }

  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

  const [items, total] = await Promise.all([
    Event.find(filter).sort({ dateTime: 1 }).skip((p - 1) * l).limit(l).lean(),
    Event.countDocuments(filter),
  ]);

  res.json({ items, page: p, limit: l, total });
});

const getPublicEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, status: EVENT_STATUS.APPROVED }).lean();
  if (!event) return res.status(404).json({ message: 'Event not found' });

  const zones = await TicketZone.find({ eventId: event._id }).lean();
  res.json({ event, zones });
});

module.exports = { listPublicEvents, getPublicEvent };
