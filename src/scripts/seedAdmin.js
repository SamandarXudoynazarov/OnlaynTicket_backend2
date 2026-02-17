require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectMongo } = require('../config/db');
const User = require('../models/User');
const { ROLES } = require('../utils/constants');

const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

async function run() {
  await connectMongo();

  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin12345!';
  const firstName = process.env.SEED_ADMIN_FIRSTNAME || 'Admin';
  const lastName = process.env.SEED_ADMIN_LASTNAME || 'User';

  const exists = await User.findOne({ email });
  if (exists) {
    console.log('ℹ️ Admin already exists:', email);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ firstName, lastName, email, passwordHash, role: ROLES.ADMIN });

  console.log('✅ Admin created:', email);
  process.exit(0);
}

run().catch((e) => {
  console.error('❌ Seed failed:', e);
  process.exit(1);
});
