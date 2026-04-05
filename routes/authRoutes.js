const express = require('express');
const router = express.Router();
const {
    signup,
    login,
    getProfile,
    updateProfile,
    changePassword,
} = require('../controllers/authController');

// ✅ Make sure protect is imported correctly
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/signup', signup);
router.post('/login', login);

// Private routes
router.get('/me', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;