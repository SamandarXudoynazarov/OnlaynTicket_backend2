const mongoose = require('mongoose');
const { TICKET_STATUS } = require('../utils/constants');

const TicketSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  zoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'TicketZone', required: true },
  zoneName: { type: String, required: true },

  qrPayload: { type: String, required: true }, // signed token
  status: { type: String, enum: Object.values(TICKET_STATUS), default: TICKET_STATUS.VALID },
  usedAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Ticket', TicketSchema);
