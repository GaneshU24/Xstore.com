const mongoose = require('mongoose');

function requireEnv(name, fallback) {
  const val = process.env[name];
  if (val && typeof val === 'string' && val.trim()) {
    return val;
  }
  if (fallback) {
    process.env[name] = fallback;
    return fallback;
  }
  throw new Error(`${name} is not set or invalid in environment variables`);
}

/**
 * Creates two separate connection handles using mongoose.createConnection().
 * - SEED: used for curated default catalog
 * - LIVE: used for runtime user/vendor transactions
 */
async function connectDualDB() {
  const mongoUriSeed = requireEnv('MONGO_URI_SEED', 'mongodb://127.0.0.1:27017/xstore_seed_db');
  const mongoUriLive = requireEnv('MONGO_URI_LIVE', 'mongodb://127.0.0.1:27017/xstore_live_db');

  const seedConn = mongoose.createConnection(mongoUriSeed, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });

  const liveConn = mongoose.connection;
  const liveConnect = mongoose.connect(mongoUriLive, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });

  await Promise.all([
    new Promise((resolve, reject) => {
      seedConn.once('open', resolve);
      seedConn.once('error', reject);
    }),
    liveConnect,
  ]);

  // eslint-disable-next-line no-console
  console.log(`[dbDual] Connected seed database: ${seedConn.host}`);
  // eslint-disable-next-line no-console
  console.log(`[dbDual] Connected live database: ${liveConn.host}`);

  return { seedConn, liveConn };
}

module.exports = { connectDualDB };

