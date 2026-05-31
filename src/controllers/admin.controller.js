const User = require('../models/User');
const Event = require('../models/Event');
const TicketZone = require('../models/TicketZone');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../utils/asyncHandler');
const { ROLES, EVENT_STATUS } = require('../utils/constants');

const pendingEvents = asyncHandler(async (req, res) => {
  const items = await Event.find({ status: EVENT_STATUS.PENDING }).sort({ createdAt: -1 }).lean();
  res.json({ items });
});

const approveEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });

  event.status = EVENT_STATUS.APPROVED;
  event.rejectReason = '';
  await event.save();

  await Notification.create({
    userId: event.organizerId,
    type: 'event_approved',
    title: 'Event tasdiqlandi',
    message: `"${event.title}" publicga chiqarildi.`,
  });

  res.json({ event });
});

const rejectEvent = asyncHandler(async (req, res) => {
  const { reason } = req.body || {};
  if (!reason) return res.status(400).json({ message: 'reason is required' });

  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });

  event.status = EVENT_STATUS.REJECTED;
  event.rejectReason = String(reason);
  await event.save();

  await Notification.create({
    userId: event.organizerId,
    type: 'event_rejected',
    title: 'Event rad etildi',
    message: `"${event.title}" rad etildi. Sabab: ${reason}`,
  });

  res.json({ event });
});

const makeOrganizer = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.role = ROLES.ORGANIZER;
  await user.save();

  res.json({ user: user.toPublic() });
});

const stats = asyncHandler(async (req, res) => {
  const [pendingCount, approvedCount, usersCount] = await Promise.all([
    Event.countDocuments({ status: EVENT_STATUS.PENDING }),
    Event.countDocuments({ status: EVENT_STATUS.APPROVED }),
    User.countDocuments({}),
  ]);

  const paidOrders = await Order.find({ status: 'paid' }).lean();
  const revenue = paidOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);

  res.json({ pendingCount, approvedCount, usersCount, revenue });
});

const approvedEventsReport = asyncHandler(async (req, res) => {
  const events = await Event.find({ status: EVENT_STATUS.APPROVED }).lean();
  const eventIds = events.map(e => e._id);

  const zones = await TicketZone.find({ eventId: { $in: eventIds } }).lean();
  const zonesByEvent = new Map();
  for (const z of zones) {
    const key = z.eventId.toString();
    if (!zonesByEvent.has(key)) zonesByEvent.set(key, []);
    zonesByEvent.get(key).push(z);
  }

  const orders = await Order.find({ eventId: { $in: eventIds }, status: 'paid' }).lean();
  const revenueByEvent = new Map();
  for (const o of orders) {
    const key = o.eventId.toString();
    revenueByEvent.set(key, (revenueByEvent.get(key) || 0) + (o.totalAmount || 0));
  }

  const report = events.map(e => {
    const zs = zonesByEvent.get(e._id.toString()) || [];
    const totalTickets = zs.reduce((s, z) => s + (z.quantityTotal || 0), 0);
    const soldTickets = zs.reduce((s, z) => s + (z.quantitySold || 0), 0);
    const remainingTickets = Math.max(0, totalTickets - soldTickets);
    const revenue = revenueByEvent.get(e._id.toString()) || 0;
    return { eventId: e._id, title: e.title, organizerId: e.organizerId, totalTickets, soldTickets, remainingTickets, revenue };
  });

  res.json({ items: report });
});

const listUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, q } = req.query;
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));

  const filter = {};
  if (role) filter.role = role;
  if (q) filter.$or = [
    { firstName: { $regex: String(q), $options: 'i' } },
    { lastName:  { $regex: String(q), $options: 'i' } },
    { email:     { $regex: String(q), $options: 'i' } },
  ];

  const [items, total] = await Promise.all([
    User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
    User.countDocuments(filter),
  ]);

  res.json({ items, total, page: p, limit: l });
});

module.exports = { pendingEvents, approveEvent, rejectEvent, makeOrganizer, stats, approvedEventsReport, listUsers };
