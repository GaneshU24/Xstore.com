const express = require('express');
const Product = require('../models/Product');
const { protect, authorize } = require('../middlewares/authMiddleware');
const {
  createProduct,
  getSellerProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  searchProducts,
  getProductsByCategory,
  getPopularProducts,
  getNearbyProducts,
  getAllProducts,
} = require('../controllers/productController');

const router = express.Router();

// Product discovery and search APIs used by the marketplace UI.
router.get('/search', searchProducts);
router.get('/', getAllProducts);
router.get('/popular', getPopularProducts);
router.get('/category/:slug', getProductsByCategory);
router.get('/nearby', getNearbyProducts);
router.post('/', protect, authorize('seller', 'admin'), createProduct);
router.get('/seller/mine', protect, authorize('seller', 'admin'), getSellerProducts);
router.get('/:id', getProductById);
router.put('/:id', protect, authorize('seller', 'admin'), updateProduct);
router.delete('/:id', protect, authorize('seller', 'admin'), deleteProduct);

// Seed Initial Products Data (Demo Products with Images & Pricing)
router.post('/seed', async (req, res) => {
  try {
    await Product.deleteMany({});
    const sampleProducts = [
      {
        name: 'Fresh Organic Whole Milk',
        description: 'Farm fresh double toned milk delivered in 10 mins.',
        brand: 'Amul',
        category: 'Dairy',
        price: 32,
        discountPrice: 30,
        discountPercentage: 6,
        unit: '500 ml',
        stock: 50,
        images: ['https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80'],
        rating: 4.8,
        numReviews: 120,
        sellerLocation: { type: 'Point', coordinates: [73.8567, 18.5204] },
        pincode: '411016',
        deliveryMinutes: 12,
        sku: 'MILK-001',
      },
      {
        name: 'Fortune Sunlite Refined Oil',
        description: 'Healthy refined sunflower oil for daily home cooking.',
        brand: 'Fortune',
        category: 'Grocery',
        price: 165,
        discountPrice: 142,
        discountPercentage: 14,
        unit: '1 Ltr',
        stock: 30,
        images: ['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80'],
        rating: 4.6,
        numReviews: 85,
        sellerLocation: { type: 'Point', coordinates: [73.8567, 18.5204] },
        pincode: '411016',
        deliveryMinutes: 15,
        sku: 'OIL-002',
      },
    ];

    const created = await Product.insertMany(sampleProducts);
    res.status(201).json({ success: true, message: 'Sample Products Seeded Successfully', data: created });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;