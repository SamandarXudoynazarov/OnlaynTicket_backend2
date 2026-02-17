const mongoose = require('mongoose');
const { ORDER_STATUS } = require('../utils/constants');

const OrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },

  items: [{
    zoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'TicketZone', required: true },
    zoneName: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
  }],

  totalAmount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: Object.values(ORDER_STATUS), default: ORDER_STATUS.PENDING_PAYMENT },
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);
