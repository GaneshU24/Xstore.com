/* eslint-disable no-console */

/**
 * Seed utility for XSTORE dual-database architecture.
 * Run-once script to insert curated dummy catalog items into `xstore_seed_db`.
 */

const mongoose = require('mongoose');

function requireEnv(name) {
  const val = process.env[name];
  if (!val || typeof val !== 'string') {
    throw new Error(`${name} is not set or invalid in environment variables`);
  }
  return val;
}

async function main() {
  // Default to local dev DBs if not provided.
  const mongoUriSeed =
    process.env.MONGO_URI_SEED || 'mongodb://127.0.0.1:27017/xstore_seed_db';

  const conn = mongoose.createConnection(mongoUriSeed, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });

  await new Promise((resolve, reject) => {
    conn.once('open', resolve);
    conn.once('error', reject);
  });

  // Dynamic model registration bound to the seed connection
  const ProductSeedSchema = require('../src/models/ProductSeed');
  const ProductSeed = conn.model('ProductSeed', ProductSeedSchema);

  // Prevent accidental re-seeding by using a stable marker.
  const seededAlready = await ProductSeed.exists({ seedCatalogVersion: 'v1' });

  // Our schema doesn't have a seedCatalogVersion field; use an alternative check.
  // If any product exists, treat as seeded.
  let anyDocs = false;
  try {
    anyDocs = await ProductSeed.estimatedDocumentCount() > 0;
  } catch {
    anyDocs = false;
  }

  if (anyDocs) {
    console.log('[seedCatalog] Seed DB already has catalog items. Skipping seeding.');
    await conn.close();
    return;
  }

  const seedItems = [
    // --- Coke / Juices ---
    {
      name: 'Coca-Cola',
      title: 'Coca-Cola Diet Coke 180 ml',
      brand: 'Coca-Cola',
      price: 30,
      mrp: 35,
      weight: '180 ml',
      inventory: 999,
      deliveryMinutes: 19,
      isPopular: true,
      searchTags: ['coke', 'diet', 'cola', 'coca cola'],
      subCategorySlug: 'cold-drinks-juices',
      pincode: '411001',
      image: 'https://m.media-amazon.com/images/I/51v8nyxSOYL._SL1500_.jpg',
    },
    {
      name: 'Bisleri Packaged Water',
      title: 'Bisleri Packaged Water 10 Ltr',
      brand: 'Bisleri',
      price: 125,
      mrp: 130,
      weight: '10 Ltr',
      inventory: 999,
      deliveryMinutes: 22,
      isPopular: false,
      searchTags: ['water', 'bisleri', 'packaged water', '10 ltr'],
      subCategorySlug: 'cold-drinks-juices',
      pincode: '411001',
      image: 'https://m.media-amazon.com/images/I/51H8zN2Hk2L._SL1500_.jpg',
    },
    {
      name: 'Thums Up',
      title: 'Thums Up Soft Drink 750 ml',
      brand: 'Thums Up',
      price: 39,
      mrp: 40,
      weight: '750 ml',
      inventory: 999,
      deliveryMinutes: 20,
      isPopular: true,
      searchTags: ['thums up', 'soft drink', 'cola'],
      subCategorySlug: 'cold-drinks-juices',
      pincode: '411001',
      image: 'https://m.media-amazon.com/images/I/61M6K5J44vL._SL1500_.jpg',
    },
    {
      name: 'Amul Masti Spiced Buttermilk',
      title: 'Amul Masti Spiced Buttermilk 200 ml',
      brand: 'Amul',
      price: 15,
      mrp: 15,
      weight: '200 ml',
      inventory: 999,
      deliveryMinutes: 18,
      isPopular: false,
      searchTags: ['amul', 'buttermilk', 'spiced'],
      subCategorySlug: 'cold-drinks-juices',
      image: 'https://m.media-amazon.com/images/I/61r5hGq3pJL._SL1500_.jpg',
    },

    // --- Candies & Gums ---
    {
      name: 'Orbit Mixed Fruit Flavour',
      title: 'Orbit Mixed Fruit Flavour 19.8 g',
      brand: 'Orbit',
      price: 45,
      mrp: 50,
      weight: '19.8 g',
      inventory: 999,
      deliveryMinutes: 16,
      isPopular: true,
      searchTags: ['orbit', 'bubble gum', 'mixed fruit', '19.8 g'],
      subCategorySlug: 'candies-gums',
      image: 'https://m.media-amazon.com/images/I/51r2n3y5l2L._SL1500_.jpg',
    },
    {
      name: 'Pulse Kachcha Aam Candy',
      title: 'Pulse Kachcha Aam Candy 202.5 g',
      brand: 'Pulse',
      price: 57,
      mrp: 60,
      weight: '202.5 g',
      inventory: 999,
      deliveryMinutes: 17,
      isPopular: false,
      searchTags: ['pulse', 'kachcha aam', 'aam candy', '202.5 g'],
      subCategorySlug: 'candies-gums',
      image: 'https://m.media-amazon.com/images/I/61n1+N8U7pL._SL1000_.jpg',
    },
    {
      name: 'Chupa Chups Sour Bites',
      title: 'Chupa Chups Sour Bites 61.6 g',
      brand: 'Chupa Chups',
      price: 34,
      mrp: 35,
      weight: '61.6 g',
      inventory: 999,
      deliveryMinutes: 16,
      isPopular: true,
      searchTags: ['chupa chups', 'sour bites', '61.6 g', 'candy'],
      subCategorySlug: 'candies-gums',
      image: 'https://m.media-amazon.com/images/I/61aK3gU3D7L._SL1500_.jpg',
    },
  ];

  // NOTE: Your ProductSeed schema currently does NOT define `image`.
  // To keep script deterministic, we insert only schema fields.
  // If you later add image to ProductSeed schema, these will persist.
  const sanitized = seedItems.map((p) => ({
    name: p.name,
    title: p.title,
    brand: p.brand,
    price: p.price,
    mrp: p.mrp,
    weight: p.weight,
    inventory: p.inventory,
    deliveryMinutes: p.deliveryMinutes,
    isPopular: p.isPopular,
    searchTags: p.searchTags,
    subCategorySlug: p.subCategorySlug,
  }));

  const inserted = await ProductSeed.insertMany(sanitized);

  console.log(`[seedCatalog] Inserted ${inserted.length} catalog items into seed DB.`);

  await conn.close();
}

main()
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('[seedCatalog] Done');
    process.exit(0);
  })
  .catch((err) => {
    console.error('[seedCatalog] Failed:', err?.message || err);
    process.exit(1);
  });

