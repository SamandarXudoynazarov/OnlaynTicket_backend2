const Event = require('../models/Event');
const TicketZone = require('../models/TicketZone');
const Order = require('../models/Order');
const { asyncHandler } = require('../utils/asyncHandler');
const { EVENT_STATUS } = require('../utils/constants');
const { uploadImageBuffer, removeByPath } = require('../services/supabaseStorage');

function parseZones(raw) {
  // raw can be JSON string or array
  const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!Array.isArray(data)) throw new Error('zones must be an array');
  return data.map(z => ({
    name: String(z.name || '').trim(),
    price: Number(z.price || 0),
    quantityTotal: Number(z.quantityTotal || 0),
  })).filter(z => z.name && z.quantityTotal >= 0 && z.price >= 0);
}

const createEvent = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const {
    title, category, region = 'Toshkent',
    venueName, address, lat, lng, mapUrl = '',
    dateTime, language = 'uz', ageLimit = 0,
    isFree = false, description = '',
    zones,
  } = body;

  if (!title || !category || !venueName || !address || !dateTime) {
    return res.status(400).json({ message: 'title, category, venueName, address, dateTime are required' });
  }

  let posterUrl = '';
  let posterPath = '';

  if (req.file) {
    const uploaded = await uploadImageBuffer({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      folder: 'events/posters',
    });
    posterUrl = uploaded.publicUrl;
    posterPath = uploaded.path;
  }

  const event = await Event.create({
    organizerId: req.user.sub,
    title, category, region,
    venueName, address,
    lat: lat !== undefined ? Number(lat) : null,
    lng: lng !== undefined ? Number(lng) : null,
    mapUrl,
    dateTime: new Date(dateTime),
    language,
    ageLimit: Number(ageLimit) || 0,
    isFree: String(isFree) === 'true' || isFree === true,
    description,
    posterUrl,
    posterPath,
    status: EVENT_STATUS.PENDING,
  });

  let createdZones = [];
  if (!event.isFree) {
    const parsed = parseZones(zones || '[]');
    if (parsed.length === 0) {
      // cleanup poster on invalid zones
      if (posterPath) await removeByPath(posterPath);
      await Event.deleteOne({ _id: event._id });
      return res.status(400).json({ message: 'Paid event requires zones (name, price, quantityTotal)' });
    }
    createdZones = await TicketZone.insertMany(parsed.map(z => ({ ...z, eventId: event._id })));
  }

  res.status(201).json({ event, zones: createdZones });
});

const myEvents = asyncHandler(async (req, res) => {
  const items = await Event.find({ organizerId: req.user.sub }).sort({ createdAt: -1 });
  res.json({ items });
});

const getMyEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, organizerId: req.user.sub });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  const zones = await TicketZone.find({ eventId: event._id });
  res.json({ event, zones });
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, organizerId: req.user.sub });
  if (!event) return res.status(404).json({ message: 'Event not found' });

  // Faqat pending yoki rejected eventlarni tahrirlash mumkin
  if (![EVENT_STATUS.PENDING, EVENT_STATUS.REJECTED].includes(event.status)) {
    return res.status(400).json({ message: 'Faqat kutilayotgan yoki rad etilgan eventlarni tahrirlash mumkin' });
  }

  const body = req.body || {};
  const fields = ['title', 'category', 'region', 'venueName', 'address', 'mapUrl', 'dateTime', 'language', 'ageLimit', 'isFree', 'description'];
  for (const f of fields) {
    if (body[f] !== undefined) {
      if (f === 'isFree') event.isFree = String(body[f]) === 'true' || body[f] === true;
      else if (f === 'ageLimit') event.ageLimit = Number(body[f]) || 0;
      else event[f] = body[f];
    }
  }
  if (body.lat !== undefined) event.lat = body.lat ? Number(body.lat) : null;
  if (body.lng !== undefined) event.lng = body.lng ? Number(body.lng) : null;

  // Yangi poster yuklangan bo'lsa
  if (req.file) {
    if (event.posterPath) await removeByPath(event.posterPath).catch(() => {});
    const uploaded = await uploadImageBuffer({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      folder: 'events/posters',
    });
    event.posterUrl = uploaded.publicUrl;
    event.posterPath = uploaded.path;
  }

  // Tahrirlangan event qayta admin ko'ruviga yuboriladi
  event.status = EVENT_STATUS.PENDING;
  event.rejectReason = '';
  await event.save();

  // Zonalarni yangilash (ixtiyoriy)
  if (body.zones) {
    const parsed = parseZones(body.zones);
    if (parsed.length > 0) {
      await TicketZone.deleteMany({ eventId: event._id });
      await TicketZone.insertMany(parsed.map(z => ({ ...z, eventId: event._id })));
    }
  }

  res.json({ event });
});

const getMyEventStats = asyncHandler(async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, organizerId: req.user.sub });
  if (!event) return res.status(404).json({ message: 'Event not found' });

  const zones = await TicketZone.find({ eventId: event._id }).lean();
  const sold = zones.reduce((s, z) => s + (z.quantitySold || 0), 0);
  const total = zones.reduce((s, z) => s + (z.quantityTotal || 0), 0);

  const paidOrders = await Order.find({ eventId: event._id, status: 'paid' }).lean();
  const revenue = paidOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);

  res.json({ eventId: event._id, totalTickets: total, soldTickets: sold, remainingTickets: Math.max(0, total - sold), revenue });
});

module.exports = { createEvent, updateEvent, myEvents, getMyEvent, getMyEventStats };
