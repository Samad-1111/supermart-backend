const express = require('express');
const router = express.Router();

const {
  getProducts,
  getProductById,
  getCategories,
  addReview,
} = require('../controllers/productController');

const { protect } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

// Private routes
router.post('/:id/review', protect, addReview);

module.exports = router;