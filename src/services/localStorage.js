const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');

const UPLOADS_DIR = path.join(__dirname, '../../uploads');

function ensureDir(folder) {
  const dir = path.join(UPLOADS_DIR, folder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function getExt(mimeType) {
  if (mimeType.includes('png')) return 'png';
  if (mimeType.includes('webp')) return 'webp';
  if (mimeType.includes('gif')) return 'gif';
  if (mimeType.includes('webm')) return 'webm';
  if (mimeType.includes('mp4')) return 'mp4';
  if (mimeType.includes('quicktime')) return 'mov';
  if (mimeType.includes('x-msvideo')) return 'avi';
  return 'jpg';
}

function getBaseUrl() {
  const port = process.env.PORT || 8000;
  return process.env.BASE_URL || `http://localhost:${port}`;
}

async function uploadImageBuffer({ buffer, mimeType, folder }) {
  const dir = ensureDir(folder);
  const ext = getExt(mimeType);
  const filename = `${Date.now()}_${nanoid(10)}.${ext}`;
  const filePath = path.join(dir, filename);
  const storagePath = `${folder}/${filename}`;

  fs.writeFileSync(filePath, buffer);

  const publicUrl = `${getBaseUrl()}/uploads/${storagePath}`;
  return { path: storagePath, publicUrl };
}

async function removeByPath(storagePath) {
  try {
    const filePath = path.join(UPLOADS_DIR, storagePath);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // ignore — file may already be deleted
  }
}

module.exports = { uploadImageBuffer, removeByPath };
