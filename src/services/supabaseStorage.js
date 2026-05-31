const local = require('./localStorage');

// Supabase o'rniga local disk storage ishlatiladi (demo uchun)
async function uploadImageBuffer({ buffer, mimeType, folder }) {
  return local.uploadImageBuffer({ buffer, mimeType, folder });
}

async function removeByPath(path) {
  return local.removeByPath(path);
}

module.exports = { uploadImageBuffer, removeByPath };
