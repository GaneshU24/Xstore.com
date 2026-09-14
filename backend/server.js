/* Xstore Project - Developed by I'M CODEX | Founder: Ganesh */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

if (!process.env.MONGO_URI_SEED) {
  process.env.MONGO_URI_SEED = 'mongodb://127.0.0.1:27017/xstore_seed_db';
}
if (!process.env.MONGO_URI_LIVE) {
  process.env.MONGO_URI_LIVE = 'mongodb://127.0.0.1:27017/xstore_live_db';
}
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'xstore-dev-secret';
}

const { connectDualDB } = require('./src/config/dbDual');
const rootRouter = require('./src/routes');

async function startServer() {
  const app = express();

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (req, res) => {
    res.json({
      status: 'success',
      message: 'XSTORE API Live - Founded by Ganesh Tatyabhu Ushire',
      api: '/api',
      health: '/api/health',
    });
  });

  app.get('/api/health', (req, res) => {
    const mongoReady = Boolean(req.app.locals?.liveConn || req.app.locals?.seedConn);
    res.json({
      status: mongoReady ? 'ok' : 'degraded',
      database: mongoReady ? 'connected' : 'offline',
      message: 'XSTORE API health check',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', rootRouter);

  let seedConn = null;
  let liveConn = null;
  try {
    const conns = await connectDualDB();
    seedConn = conns?.seedConn ?? null;
    liveConn = conns?.liveConn ?? null;
  } catch (err) {
    console.error('[server] Mongo connection failed. Continuing without DB:', err?.message || err);
  }

  app.locals.seedConn = seedConn;
  app.locals.liveConn = liveConn;

  const requestedPort = Number(process.env.PORT) || 5001;
  const server = app.listen(requestedPort, () => {
    console.log(`[server] XSTORE API listening on port ${requestedPort}`);
  });

  server.on('error', (err) => {
    console.error(`[server] Failed to bind configured port ${requestedPort}:`, err?.message || err);
    process.exit(1);
  });
}

startServer().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[server] Failed to start:', err?.message || err);
  process.exit(1);
});




