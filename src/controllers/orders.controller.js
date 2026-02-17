const Event = require('../models/Event');
const TicketZone = require('../models/TicketZone');
const Order = require('../models/Order');
const Ticket = require('../models/Ticket');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../utils/asyncHandler');
const { EVENT_STATUS, ORDER_STATUS } = require('../utils/constants');
const jwt = require('jsonwebtoken');

function signTicketPayload(payload) {
  // Separate secret could be added; reuse access secret for MVP
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '365d' });
}

const createOrder = asyncHandler(async (req, res) => {
  const { eventId, items } = req.body || {};
  if (!eventId || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'eventId and items[] are required' });
  }

  const event = await Event.findOne({ _id: eventId, status: EVENT_STATUS.APPROVED });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.isFree) return res.status(400).json({ message: 'This event is free' });

  // Load zones
  const zoneIds = items.map(i => i.zoneId);
  const zones = await TicketZone.find({ _id: { $in: zoneIds }, eventId: event._id });
  const zoneMap = new Map(zones.map(z => [z._id.toString(), z]));

  let totalAmount = 0;
  const orderItems = [];

  for (const it of items) {
    const z = zoneMap.get(String(it.zoneId));
    const qty = Math.max(1, Number(it.qty || 1));
    if (!z) return res.status(400).json({ message: 'Invalid zoneId in items' });

    const remaining = Math.max(0, z.quantityTotal - z.quantitySold);
    if (qty > remaining) return res.status(400).json({ message: `Not enough tickets for zone: ${z.name}` });

    totalAmount += (z.price * qty);
    orderItems.push({
      zoneId: z._id,
      zoneName: z.name,
      unitPrice: z.price,
      qty,
    });
  }

  const order = await Order.create({
    userId: req.user.sub,
    eventId: event._id,
    items: orderItems,
    totalAmount,
    status: ORDER_STATUS.PENDING_PAYMENT,
  });

  res.status(201).json({ order });
});

const mockPayment = asyncHandler(async (req, res) => {
  const { orderId, status } = req.body || {};
  if (!orderId || !['paid', 'failed'].includes(String(status))) {
    return res.status(400).json({ message: 'orderId and status (paid|failed) are required' });
  }

  const order = await Order.findOne({ _id: orderId, userId: req.user.sub });
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (order.status === ORDER_STATUS.PAID) {
    return res.json({ message: 'Already paid', orderId: order._id });
  }

  if (status === 'failed') {
    order.status = ORDER_STATUS.FAILED;
    await order.save();
    await Notification.create({
      userId: req.user.sub,
      type: 'purchase_failed',
      title: 'To‘lov amalga oshmadi',
      message: `Buyurtma #${order._id} uchun to‘lov muvaffaqiyatsiz.`,
    });
    return res.json({ order });
  }

  // Mark paid, increment sold, create tickets
  // NOTE: For MVP we do sequential updates. In production use transactions.
  for (const it of order.items) {
    await TicketZone.updateOne({ _id: it.zoneId }, { $inc: { quantitySold: it.qty } });
  }

  const tickets = [];
  for (const it of order.items) {
    for (let i = 0; i < it.qty; i++) {
      const payload = { ticketFor: order.eventId.toString(), orderId: order._id.toString(), zoneId: it.zoneId.toString(), userId: req.user.sub };
      const qrPayload = signTicketPayload(payload);
      tickets.push({
        orderId: order._id,
        eventId: order.eventId,
        userId: req.user.sub,
        zoneId: it.zoneId,
        zoneName: it.zoneName,
        qrPayload,
      });
    }
  }

  await Ticket.insertMany(tickets);

  order.status = ORDER_STATUS.PAID;
  await order.save();

  await Notification.create({
    userId: req.user.sub,
    type: 'purchase_success',
    title: 'Chipta sotib olindi',
    message: `Buyurtma #${order._id} uchun to‘lov muvaffaqiyatli.`,
  });

  res.json({ order, ticketsCount: tickets.length });
});

module.exports = { createOrder, mockPayment };
