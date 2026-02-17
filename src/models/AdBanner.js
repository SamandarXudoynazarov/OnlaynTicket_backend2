const mongoose = require('mongoose');

const AdBannerSchema = new mongoose.Schema({
  imageUrl: { type: String, required: true },
  imagePath: { type: String, default: '' }, // supabase path
  link: { type: String, default: '' },
  deadline: { type: Date, required: true },
}, { timestamps: true });

AdBannerSchema.virtual('isActive').get(function () {
  return new Date(this.deadline).getTime() > Date.now();
});

module.exports = mongoose.model('AdBanner', AdBannerSchema);
