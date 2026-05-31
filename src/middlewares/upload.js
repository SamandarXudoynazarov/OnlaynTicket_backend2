const multer = require('multer');

const storage = multer.memoryStorage();

function imageFileFilter(req, file, cb) {
  const ok = /^image\/(png|jpe?g|webp|gif)$/i.test(file.mimetype);
  if (!ok) return cb(new Error('Only image files are allowed (png/jpg/webp/gif)'));
  cb(null, true);
}

function mediaFileFilter(req, file, cb) {
  const ok = /^(image\/(png|jpe?g|webp|gif)|video\/(mp4|webm|quicktime|x-msvideo))$/i.test(file.mimetype);
  if (!ok) return cb(new Error('Only image or video files are allowed'));
  cb(null, true);
}

const uploadImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const uploadMedia = multer({
  storage,
  fileFilter: mediaFileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB (video uchun)
});

module.exports = { uploadImage, uploadMedia };
