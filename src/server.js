require('dotenv').config();
const http = require('http');
const { app } = require('./app');
const { connectMongo } = require('./config/db');

const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);


const PORT = process.env.PORT || 8000;

async function bootstrap() {
  await connectMongo();
  const server = http.createServer(app);
  server.listen(PORT, () => {
    console.log(`🚀 API running: http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('❌ Bootstrap error:', err);
  process.exit(1);
});
