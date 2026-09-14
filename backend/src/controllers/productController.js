/* Xstore Project - Developed by I'M CODEX | Founder: Ganesh */

const Product = require('../models/Product');
const ProductSeedSchema = require('../models/ProductSeed');
const ProductLiveSchema = require('../models/ProductLive');
const User = require('../models/User');
const DEVELOPMENT_IMAGE = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"%3E%3Crect width="640" height="480" fill="%230f172a"/%3E%3Cpath d="M160 360l110-130 80 90 65-70 125 110H160z" fill="%2334d399"/%3E%3Ccircle cx="430" cy="155" r="42" fill="%23fbbf24"/%3E%3Ctext x="320" y="425" text-anchor="middle" fill="white" font-family="sans-serif" font-size="28"%3EXstore product%3C/text%3E%3C/svg%3E';

function getModelFromConn(conn, modelName, schema) {
  if (!conn) return null;
  try {
    if (conn.models?.[modelName]) return conn.models[modelName];
  } catch (e) {
    // ignore
  }

  // eslint-disable-next-line no-underscore-dangle
  return conn.model(modelName, schema);
}

async function getProductsModel({ mode, req }) {
  if (mode === 'seed') {
    const seedConn = req?.app?.locals?.seedConn;
    return getModelFromConn(seedConn, 'ProductSeed', ProductSeedSchema);
  }
  const liveConn = req?.app?.locals?.liveConn;
  return getModelFromConn(liveConn, 'ProductLive', ProductLiveSchema);
}

function currentUserId(req) {
  return req.user?.userId || req.user?.id || req.user?._id;
}

function productImage(product) {
  const values = Array.isArray(product?.images) && product.images.length
    ? product.images
    : typeof product?.image === 'string' && product.image.trim()
      ? [product.image.trim()]
      : [];
  const usable = values.filter((value) => typeof value === 'string' && value.trim() && !value.includes('via.placeholder.com'));
  return usable.length ? usable : [DEVELOPMENT_IMAGE];
}

function serializeProduct(product) {
  const value = typeof product?.toObject === 'function' ? product.toObject() : { ...product };
  const images = productImage(value);
  const price = Number(value.price ?? value.discountPrice ?? 0);
  const mrp = Number(value.mrp ?? value.originalPrice ?? price);
  return {
    ...value,
    id: value._id,
    name: value.name || value.title || 'Product',
    title: value.title || value.name || 'Product',
    price,
    mrp,
    images,
    image: images[0] || '',
    stock: Number(value.stock ?? value.inventory ?? 10),
    discountPct: Number(value.discountPct ?? value.discountPercentage ?? (mrp ? ((mrp - price) / mrp) * 100 : 0)),
    reviewsCount: Number(value.reviewsCount ?? value.numReviews ?? 0),
    status: value.status || 'published',
  };
}

function serializeProducts(products) {
  return (Array.isArray(products) ? products : []).map(serializeProduct);
}

function canQueryPrimaryProducts() {
  return Product.db?.readyState === 1;
}

function fallbackForQuery(query = '') {
  const text = String(query).trim().toLowerCase();
  return serializeProducts(fallbackProducts.filter((item) => {
    if (!text) return true;
    return `${item.name || ''} ${item.category || ''} ${item.title || ''} ${item.brand || ''}`.toLowerCase().includes(text);
  }));
}

async function getAllProducts(req, res) {
  try {
    if (!canQueryPrimaryProducts()) {
      return res.json({ success: true, source: 'development-fallback', items: fallbackForQuery() });
    }
    const products = await Product.find({ isActive: true, status: { $ne: 'disabled' } }).sort({ isPopular: -1, createdAt: -1 }).limit(100);
    return res.json({ success: true, source: 'mongodb', items: serializeProducts(products.length ? products : fallbackProducts) });
  } catch (error) {
    return res.json({ success: true, source: 'development-fallback', items: fallbackForQuery() });
  }
}

function normalizeProductPayload(body = {}) {
  const price = Number(body.price);
  const mrp = Number(body.mrp ?? body.price);
  const stock = Number(body.stock);
  const images = Array.isArray(body.images)
    ? body.images.filter((item) => typeof item === 'string' && item.trim())
    : typeof body.image === 'string' && body.image.trim()
      ? [body.image.trim()]
      : [];

  if (!body.name?.trim() || !body.description?.trim() || !body.category?.trim()) {
    throw new Error('name, description, and category are required');
  }
  if (!Number.isFinite(price) || price < 0 || !Number.isFinite(mrp) || mrp < price) {
    throw new Error('price and mrp must be valid, with mrp greater than or equal to price');
  }
  if (!Number.isInteger(stock) || stock < 0) throw new Error('stock must be a non-negative integer');
  if (!images.length) throw new Error('at least one product image is required');

  return {
    name: body.name.trim(),
    title: body.name.trim(),
    description: body.description.trim(),
    category: body.category.trim(),
    subCategory: body.subCategory?.trim() || '',
    subCategorySlug: body.subCategorySlug?.trim() || body.subCategory?.trim().toLowerCase().replace(/\s+/g, '-'),
    brand: body.brand?.trim() || 'Generic',
    price,
    mrp,
    discountPrice: price,
    discountPercentage: mrp ? Math.round(((mrp - price) / mrp) * 100) : 0,
    unit: body.unit?.trim() || '1 pc',
    stock,
    images,
    image: images[0],
    pincode: body.pincode?.trim() || '411016',
    sellerLocation: body.sellerLocation || { type: 'Point', coordinates: [73.8567, 18.5204] },
    deliveryMinutes: Number(body.deliveryMinutes) || 15,
    deliveryAvailable: body.deliveryAvailable !== false,
    returnPolicy: body.returnPolicy?.trim() || 'Returns accepted within 7 days',
    status: ['draft', 'published', 'disabled'].includes(body.status) ? body.status : 'published',
    isActive: body.status !== 'disabled',
    sku: body.sku?.trim() || `SKU-${Date.now()}`,
  };
}

async function createProduct(req, res) {
  try {
    const seller = await User.findById(currentUserId(req)).select('role isApproved shopDetails');
    if (!seller || !['seller', 'admin'].includes(seller.role)) {
      return res.status(403).json({ success: false, message: 'Only sellers can create products' });
    }

    const payload = normalizeProductPayload(req.body);
    const product = await Product.create({
      ...payload,
      seller: seller._id,
      shop: seller.shopDetails ? {
        name: seller.shopDetails.shopName,
        address: seller.shopDetails.address,
      } : undefined,
    });
    return res.status(201).json({ success: true, product });
  } catch (error) {
    const status = error?.code === 11000 ? 409 : 400;
    return res.status(status).json({ success: false, message: error.message });
  }
}

async function getSellerProducts(req, res) {
  try {
    const sellerId = req.user.role === 'admin' && req.query.sellerId ? req.query.sellerId : currentUserId(req);
    const products = await Product.find({ seller: sellerId }).sort({ createdAt: -1 });
    return res.json({ success: true, items: products });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function getProductById(req, res) {
  try {
    if (canQueryPrimaryProducts()) {
      const product = await Product.findOne({ _id: req.params.id, status: { $ne: 'disabled' }, isActive: true })
        .populate('seller', 'name shopDetails');
      if (product) return res.json({ success: true, source: 'mongodb', product: serializeProduct(product) });
    }
    const fallback = fallbackProducts.find((item) => String(item._id || item.id) === String(req.params.id));
    if (!fallback) return res.status(404).json({ success: false, message: 'Product not found' });
    return res.json({ success: true, source: 'development-fallback', product: serializeProduct(fallback) });
  } catch (error) {
    const fallback = fallbackProducts.find((item) => String(item._id || item.id) === String(req.params.id));
    if (fallback) return res.json({ success: true, source: 'development-fallback', product: serializeProduct(fallback) });
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
}

async function updateProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (req.user.role !== 'admin' && String(product.seller) !== String(currentUserId(req))) {
      return res.status(403).json({ success: false, message: 'You cannot edit this product' });
    }
    const payload = normalizeProductPayload({ ...product.toObject(), ...req.body });
    Object.assign(product, payload);
    await product.save();
    return res.json({ success: true, product });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
}

async function deleteProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (req.user.role !== 'admin' && String(product.seller) !== String(currentUserId(req))) {
      return res.status(403).json({ success: false, message: 'You cannot delete this product' });
    }
    product.status = 'disabled';
    product.isActive = false;
    await product.save();
    return res.json({ success: true, message: 'Product disabled' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Mock products to return when database returns empty.
// Ensures frontend renders the 4 premium tiers immediately.
const fallbackProducts = [
  {
    _id: 'mock1',
    id: 'mock1',
    name: 'Chandan Saunf Elaichi Mouth Freshener',
    title: 'Chandan Saunf Elaichi Mouth Freshener',
    category: 'Mouth fresheners',
    subCategorySlug: 'mouth-fresheners',
    price: 45,
    originalPrice: 50,
    mrp: 50,
    discountPct: 10,
    quantity: '100 g',
    rating: 4.2,
    reviewsCount: 28,
    image: 'https://via.placeholder.com/150',
    imageUrl: 'https://via.placeholder.com/150',
    isPopular: true,
    isFavorited: true,
    pincodeTags: ['411089'],
    geoTrendScore: 95,
    features: { show: true, label: 'Best Seller' },
    qualityScore: 92,
    ratingScore: 4.2,
    discountPctScore: 10,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: 'mock2',
    id: 'mock2',
    name: 'Coca-Cola Diet Coke Can',
    title: 'Coca-Cola Diet Coke Can',
    category: 'Cold Drinks & Juices',
    subCategorySlug: 'cold-drinks',
    price: 30,
    originalPrice: 30,
    mrp: 30,
    discountPct: 0,
    quantity: '180 ml',
    rating: 4.5,
    reviewsCount: 110,
    image: 'https://via.placeholder.com/150',
    imageUrl: 'https://via.placeholder.com/150',
    isPopular: false,
    isFavorited: false,
    pincodeTags: ['411089'],
    geoTrendScore: 88,
    features: { show: false, label: '' },
    qualityScore: 75,
    ratingScore: 4.5,
    discountPctScore: 0,
    createdAt: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: 'mock3',
    id: 'mock3',
    name: 'HP 14 Smartchoice Laptop Core Ultra 5',
    title: 'HP 14 Smartchoice Laptop Core Ultra 5',
    category: 'Electronics',
    subCategorySlug: 'electronics',
    price: 83490,
    originalPrice: 104500,
    mrp: 104500,
    discountPct: 20,
    quantity: '1.4kg, Silver',
    rating: 3.6,
    reviewsCount: 19,
    image: 'https://via.placeholder.com/150',
    imageUrl: 'https://via.placeholder.com/150',
    isPopular: true,
    isFavorited: true,
    pincodeTags: ['411089'],
    geoTrendScore: 99,
    features: { show: true, label: 'AI-Powered' },
    qualityScore: 88,
    ratingScore: 3.6,
    discountPctScore: 20,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },

  // Additional 5 mock items for tier diversity
  {
    _id: 'mock4',
    id: 'mock4',
    name: 'Minty Breeze Herbal Mouth Freshener',
    title: 'Minty Breeze Herbal Mouth Freshener',
    category: 'Mouth fresheners',
    subCategorySlug: 'mouth-fresheners',
    price: 55,
    originalPrice: 65,
    mrp: 65,
    discountPct: 15,
    quantity: '60 g',
    rating: 4.1,
    reviewsCount: 51,
    image: 'https://via.placeholder.com/150',
    imageUrl: 'https://via.placeholder.com/150',
    isPopular: true,
    isFavorited: false,
    pincodeTags: ['411089'],
    geoTrendScore: 82,
    features: { show: true, label: 'Limited Offer' },
    qualityScore: 80,
    ratingScore: 4.1,
    discountPctScore: 15,
    createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: 'mock5',
    id: 'mock5',
    name: 'Minute Maid Orange Juice',
    title: 'Minute Maid Orange Juice',
    category: 'Cold Drinks & Juices',
    subCategorySlug: 'cold-drinks',
    price: 60,
    originalPrice: 75,
    mrp: 75,
    discountPct: 20,
    quantity: '250 ml',
    rating: 4.0,
    reviewsCount: 77,
    image: 'https://via.placeholder.com/150',
    imageUrl: 'https://via.placeholder.com/150',
    isPopular: true,
    isFavorited: true,
    pincodeTags: ['411089'],
    geoTrendScore: 90,
    features: { show: true, label: 'Try Now' },
    qualityScore: 84,
    ratingScore: 4.0,
    discountPctScore: 20,
    createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: 'mock6',
    id: 'mock6',
    name: 'Crisp & Clean Detergent (Powder)',
    title: 'Crisp & Clean Detergent (Powder)',
    category: 'Home Care',
    subCategorySlug: 'home-care',
    price: 120,
    originalPrice: 150,
    mrp: 150,
    discountPct: 20,
    quantity: '2 kg',
    rating: 4.4,
    reviewsCount: 64,
    image: 'https://via.placeholder.com/150',
    imageUrl: 'https://via.placeholder.com/150',
    isPopular: false,
    isFavorited: false,
    pincodeTags: ['411089'],
    geoTrendScore: 76,
    features: { show: false, label: '' },
    qualityScore: 78,
    ratingScore: 4.4,
    discountPctScore: 20,
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: 'mock7',
    id: 'mock7',
    name: 'Aloe Vera Skin Care Gel',
    title: 'Aloe Vera Skin Care Gel',
    category: 'Personal Care',
    subCategorySlug: 'personal-care',
    price: 99,
    originalPrice: 119,
    mrp: 119,
    discountPct: 17,
    quantity: '120 g',
    rating: 3.9,
    reviewsCount: 33,
    image: 'https://via.placeholder.com/150',
    imageUrl: 'https://via.placeholder.com/150',
    isPopular: true,
    isFavorited: true,
    pincodeTags: ['411089'],
    geoTrendScore: 85,
    features: { show: true, label: 'Hydration' },
    qualityScore: 81,
    ratingScore: 3.9,
    discountPctScore: 17,
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: 'mock8',
    id: 'mock8',
    name: 'Sparkling Mineral Water',
    title: 'Sparkling Mineral Water',
    category: 'Cold Drinks & Juices',
    subCategorySlug: 'cold-drinks',
    price: 25,
    originalPrice: 30,
    mrp: 30,
    discountPct: 8,
    quantity: '500 ml',
    rating: 4.6,
    reviewsCount: 142,
    image: 'https://via.placeholder.com/150',
    imageUrl: 'https://via.placeholder.com/150',
    isPopular: true,
    isFavorited: false,
    pincodeTags: ['411089'],
    geoTrendScore: 98,
    features: { show: true, label: 'Top Rated' },
    qualityScore: 90,
    ratingScore: 4.6,
    discountPctScore: 8,
    createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: 'mock9',
    id: 'mock9',
    name: 'Fresh Organic Whole Milk',
    title: 'Fresh Organic Whole Milk',
    description: 'Farm fresh milk for everyday delivery.',
    category: 'Dairy',
    subCategorySlug: 'dairy',
    brand: 'Amul',
    price: 30,
    originalPrice: 32,
    mrp: 32,
    discountPct: 6,
    quantity: '500 ml',
    rating: 4.8,
    reviewsCount: 120,
    stock: 50,
    image: '',
    isPopular: true,
    pincodeTags: ['411016', '411089'],
    geoTrendScore: 97,
    createdAt: new Date().toISOString(),
  },
];

async function findNearbyWithFallback({ req }) {
  const { pincode, search } = req.query;

  // Try LIVE first.
  const liveModel = await getProductsModel({ mode: 'live', req });
  const seedModel = await getProductsModel({ mode: 'seed', req });

  if (!liveModel || !seedModel) {
    return { items: fallbackProducts.slice() };
  }

  // If LIVE returns empty, fallback to SEED.
  // If both are empty, fallback to in-memory mock injector.
  if (search) {
    const liveItems = await liveModel
      .find(
        { $text: { $search: search } },
        { score: { $meta: 'textScore' } }
      )
      .sort({ score: { $meta: 'textScore' } })
      .limit(20);

    if (Array.isArray(liveItems) && liveItems.length > 0) {
      return { items: liveItems };
    }

    const seedItems = await seedModel
      .find(
        { $text: { $search: search } },
        { score: { $meta: 'textScore' } }
      )
      .sort({ score: { $meta: 'textScore' } })
      .limit(20);

    if (Array.isArray(seedItems) && seedItems.length > 0) {
      return { items: seedItems };
    }

    // In-memory mock injector when both LIVE+SEED are empty
    return { items: fallbackProducts.slice() };
  }

  if (pincode) {
    const liveItems = await liveModel.find({ pincode }).limit(50);

    if (Array.isArray(liveItems) && liveItems.length > 0) {
      return { items: liveItems };
    }

    const seedItems = await seedModel
      .find({ subCategorySlug: { $exists: true } })
      .limit(50);

    if (Array.isArray(seedItems) && seedItems.length > 0) {
      return { items: seedItems };
    }

    // In-memory mock injector when both LIVE+SEED are empty
    return { items: fallbackProducts.slice() };
  }

  // No valid query => return mocks so UI doesn't show empty state.
  return { items: fallbackProducts.slice() };
}

// 1. Search Function
const searchProducts = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || !String(query).trim()) {
      return res.status(400).json({ success: false, message: 'Query parameter is required' });
    }

    const searchText = String(query).trim();

    if (canQueryPrimaryProducts()) try {
      const items = await Product.find(
        { $text: { $search: searchText } },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .limit(20);

      if (Array.isArray(items) && items.length > 0) {
        return res.json({ success: true, source: 'mongodb', items: serializeProducts(items) });
      }
    } catch (dbErr) {
      // ignore DB-layer failure, so the UI still gets a safe fallback payload
    }

    return res.json({ success: true, source: 'development-fallback', items: fallbackForQuery(searchText).slice(0, 20) });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Search failed', error: error.message });
  }
};

// 2. Category Filter Function
const getProductsByCategory = async (req, res) => {
  try {
    const { slug } = req.params;
    const { page = 1, limit = 30 } = req.query;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 30);
    const normalizedSlug = slug ? String(slug).trim() : '';

    if (canQueryPrimaryProducts()) try {
      const items = await Product.find({ subCategorySlug: normalizedSlug })
        .sort({ inventory: -1, isPopular: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum);

      const total = await Product.countDocuments({ subCategorySlug: normalizedSlug });

      if (Array.isArray(items)) {
        return res.json({ success: true, source: 'mongodb', items: serializeProducts(items), total, page: pageNum });
      }
    } catch (dbErr) {
      // ignore DB-layer failure and use safe fallback
    }

    const filtered = fallbackProducts.filter((item) => {
      const comparable = item.subCategorySlug || item.category || '';
      return comparable.toLowerCase() === normalizedSlug.toLowerCase();
    });

    return res.json({ success: true, source: 'development-fallback', items: serializeProducts(filtered.slice(0, limitNum)), total: filtered.length, page: pageNum });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

// 3. Popular Products Function
const getPopularProducts = async (req, res) => {
  try {
    if (canQueryPrimaryProducts()) try {
      const items = await Product.find({ isPopular: true }).limit(15);
      if (Array.isArray(items) && items.length > 0) {
        return res.json({ success: true, source: 'mongodb', items: serializeProducts(items) });
      }
    } catch (dbErr) {
      // ignore DB-layer failure and use safe fallback
    }

    return res.json({ success: true, source: 'development-fallback', items: serializeProducts(fallbackProducts.filter((item) => item.isPopular).slice(0, 15)) });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

// 🔥 Yahan exports bilkul sahi hone chahiye
// 4. Nearby/Hyperlocal Products Function
// Accepts either:
// - pincode (location-based)
// - search (text search; used by Navbar handleInputChange)
//
// Dual-DB behavior:
// - Try LIVE DB first
// - If empty, fallback to SEED DB
const getNearbyProducts = async (req, res) => {
  try {
    const { pincode, search } = req.query;

    // No valid query => empty items (prevents frontend crashes)
    if (!pincode && !search) {
      return res.json({ success: true, items: [] });
    }

    const { items } = await findNearbyWithFallback({ req });

    return res.json({
      success: true,
      source: 'development-fallback',
      items: serializeProducts(items),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Nearby fetch failed',
      error: error?.message || error,
    });
  }
};

module.exports = {
  getAllProducts,
  createProduct,
  getSellerProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  searchProducts,
  getProductsByCategory,
  getPopularProducts,
  getNearbyProducts,
};

