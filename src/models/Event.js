const mongoose = require('mongoose');
const { EVENT_STATUS } = require('../utils/constants');

const EventSchema = new mongoose.Schema({
  organizerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ['concert', 'event', 'sport', 'culture'] },
  region: { type: String, required: true, default: 'Toshkent' },

  venueName: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  mapUrl: { type: String, default: '' },

  dateTime: { type: Date, required: true },
  language: { type: String, default: 'uz' },
  ageLimit: { type: Number, default: 0 },

  isFree: { type: Boolean, default: false },
  description: { type: String, default: '' },

  posterUrl: { type: String, default: '' },
  posterPath: { type: String, default: '' }, // supabase storage path

  status: { type: String, enum: Object.values(EVENT_STATUS), default: EVENT_STATUS.PENDING },
  rejectReason: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Event', EventSchema);
