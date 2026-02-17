const Ticket = require('../models/Ticket');
const Event = require('../models/Event');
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

module.exports = { myTickets, myTicketDetail };
