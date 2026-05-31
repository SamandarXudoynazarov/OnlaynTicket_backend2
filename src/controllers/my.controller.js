const Ticket = require('../models/Ticket');
const Event = require('../models/Event');
const User = require('../models/User');
const { asyncHandler } = require('../utils/asyncHandler');

const myTickets = asyncHandler(async (req, res) => {
  const tickets = await Ticket.find({ userId: req.user.sub }).sort({ createdAt: -1 }).lean();
  res.json({ items: tickets });
});

const myTicketDetail = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findOne({ _id: req.params.ticketId, userId: req.user.sub }).lean();
  if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
  const event = await Event.findById(ticket.eventId).lean();
  res.json({ ticket, event });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone } = req.body || {};
  const user = await User.findById(req.user.sub);
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (firstName && firstName.trim()) user.firstName = firstName.trim();
  if (lastName && lastName.trim()) user.lastName = lastName.trim();
  if (typeof phone !== 'undefined') user.phone = phone.trim();

  await user.save();
  res.json({ user: user.toPublic() });
});

module.exports = { myTickets, myTicketDetail, updateProfile };
