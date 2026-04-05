const express = require('express');
const router = express.Router();

const {
    createProduct,
    updateProduct,
    deleteProduct,
} = require('../controllers/productController');

const {
    getAllOrders,
    updateOrderStatus,
    getDashboardStats,
} = require('../controllers/orderController');

const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect, adminOnly);

// Dashboard
router.get('/dashboard', getDashboardStats);

// Products
router.post('/products', upload.single('image'), createProduct);
router.put('/products/:id', upload.single('image'), updateProduct);
router.delete('/products/:id', deleteProduct);

// ✅ Orders - BOTH routes
router.get('/orders', getAllOrders);
router.put('/orders/:id', updateOrderStatus);        // ← must exist
router.put('/orders/:id/status', updateOrderStatus); // ← backup

module.exports = router;