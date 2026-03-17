const http = require('node:http');
const { createApp } = require('./app');
const { connectDb } = require('./db');

async function startServer() {
  const app = createApp();
  const port = Number(process.env.PORT || 5000);

  await connectDb(process.env.MONGODB_URI);

  const server = http.createServer(app);
  server.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`[server] listening on :${port}`);
  });
}

module.exports = { startServer };

