const mongoose = require('mongoose');

const TicketZoneSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  name: { type: String, required: true, trim: true }, // VIP/Balkon/Old qator...
  price: { type: Number, required: true, min: 0 },
  quantityTotal: { type: Number, required: true, min: 0 },
  quantitySold: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

TicketZoneSchema.virtual('quantityRemaining').get(function () {
  return Math.max(0, this.quantityTotal - this.quantitySold);
});

module.exports = mongoose.model('TicketZone', TicketZoneSchema);
