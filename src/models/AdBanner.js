const mongoose = require('mongoose');

const AdBannerSchema = new mongoose.Schema({
  mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
  imageUrl:  { type: String, default: '' }, // rasm yoki video URL (ikkalasi ham shu fieldda)
  imagePath: { type: String, default: '' }, // local storage path
  link:      { type: String, default: '' },
  deadline:  { type: Date, required: true },
}, { timestamps: true });

AdBannerSchema.virtual('isActive').get(function () {
  return new Date(this.deadline).getTime() > Date.now();
});

module.exports = mongoose.model('AdBanner', AdBannerSchema);
