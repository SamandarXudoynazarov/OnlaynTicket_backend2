const { nanoid } = require('nanoid');
const { getSupabase } = require('../config/supabase');

async function uploadImageBuffer({ buffer, mimeType, folder }) {
  const { client, bucket } = getSupabase();
  const ext = mimeType.includes('png') ? 'png' :
              mimeType.includes('webp') ? 'webp' :
              mimeType.includes('gif') ? 'gif' : 'jpg';
  const filename = `${Date.now()}_${nanoid(10)}.${ext}`;
  const path = `${folder}/${filename}`;

  const { error } = await client.storage.from(bucket).upload(path, buffer, {
    contentType: mimeType,
    upsert: true,
  });

  if (error) {
    const err = new Error(`Supabase upload failed: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }

  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return { path, publicUrl: data.publicUrl };
}

async function removeByPath(path) {
  const { client, bucket } = getSupabase();
  const { error } = await client.storage.from(bucket).remove([path]);
  if (error) {
    const err = new Error(`Supabase remove failed: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }
}

module.exports = { uploadImageBuffer, removeByPath };
