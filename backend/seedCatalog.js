const mongoose = require('mongoose');

const Product = require('./src/models/Product');
const { meatProductsRaw } = require('./seedMeats');

function chunkArray(arr, chunkSize) {
  const out = [];
  for (let i = 0; i < arr.length; i += chunkSize) out.push(arr.slice(i, i + chunkSize));
  return out;
}

function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const price = raw.price != null ? Number(raw.price) : 0;
  const mrp = raw.mrp != null ? Number(raw.mrp) : undefined;
  const stock = raw.stock != null ? Number(raw.stock) : raw.inventory != null ? Number(raw.inventory) : undefined;

  const deliveryMinutes = raw.deliveryMinutes != null ? Number(raw.deliveryMinutes) : 19;

  return {
    title: raw.title != null ? String(raw.title) : raw.name != null ? String(raw.name) : undefined,
    brand: raw.brand != null ? String(raw.brand) : undefined,
    category: raw.category,
    subCategory: raw.subCategory,
    price: Number.isFinite(price) ? price : 0,
    mrp: Number.isFinite(mrp) ? mrp : undefined,
    stock: Number.isFinite(Number(stock)) ? Number(stock) : undefined,
    deliveryMinutes: Number.isFinite(Number(deliveryMinutes)) ? Number(deliveryMinutes) : 19,
    image: raw.image != null ? String(raw.image) : undefined,
    seller: raw.seller,
    searchTags: Array.isArray(raw.searchTags) ? raw.searchTags : undefined,
    inStock: stock != null ? Number(stock) > 0 : undefined,
    salesCount: raw.salesCount,
    rating: raw.rating,
    isPopular: raw.isPopular,
    isSponsored: raw.isSponsored,
    weight: raw.weight,
  };
}

async function seed() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27016/xstore';
  if (!mongoUri) throw new Error('Missing MONGO_URI');

  console.log('⚡ Connecting to MongoDB for product catalog seeding...');

  await mongoose.connect(mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });

  console.log('🚀 MongoDB connected.');

  console.log("🧼 Clearing existing products collection...");
  await Product.deleteMany({});

  const masterProductsRaw = Array.isArray(meatProductsRaw) ? meatProductsRaw : [];

  if (!Array.isArray(masterProductsRaw) || masterProductsRaw.length === 0) {
    console.log('⚠️ masterProductsRaw is empty. Nothing to seed.');
    return;
  }

  // Normalize + filter invalid
  const normalized = masterProductsRaw
    .map((r) => normalizeProduct(r))
    .filter((p) => p && p.title && p.seller);

  console.log(`🧩 Normalized products: ${normalized.length} / ${masterProductsRaw.length}`);

  // Insert in chunks for memory safety.
  const chunks = chunkArray(normalized, 250);
  console.log(`📦 Inserting in ${chunks.length} chunks (ordered:false)...`);

  let totalAttempted = 0;
  let totalInserted = 0;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    totalAttempted += chunk.length;

    try {
      const inserted = await Product.insertMany(chunk, { ordered: false });
      totalInserted += Array.isArray(inserted) ? inserted.length : 0;
      console.log(`✅ Chunk ${i + 1}/${chunks.length}: inserted ${Array.isArray(inserted) ? inserted.length : 0}`);
    } catch (err) {
      // With ordered:false, Mongo may still insert valid docs.
      const msg = err?.message || String(err);
      console.error(`⚠️ Chunk ${i + 1}/${chunks.length} had insert errors: ${msg}`);

      // Attempt to count inserted docs if available.
      if (Array.isArray(err?.insertedDocs)) {
        totalInserted += err.insertedDocs.length;
      }

      // Continue seeding remaining chunks.
    }
  }

  console.log(`🎯 Seed complete. Attempted: ${totalAttempted}, Inserted: ${totalInserted}`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Seeding process break ho gayi:', err);
    process.exit(1);
  });

