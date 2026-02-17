const { createClient } = require('@supabase/supabase-js');

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_BUCKET;

  if (!url || !key || !bucket) {
    throw new Error('SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_BUCKET are required');
  }

  const client = createClient(url, key, {
    auth: { persistSession: false },
  });

  return { client, bucket };
}

module.exports = { getSupabase };
