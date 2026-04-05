// This is the entry point of our backend application
// It sets up Express server, connects to database, and registers all routes

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB database
connectDB();

// Initialize Express app
const app = express();

// ==================== MIDDLEWARE ====================

// Enable CORS - allows frontend (different port) to communicate with backend
app.use(
    cors({
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true,
    })
);

// Parse JSON bodies (so we can read req.body)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded images as static files
// Example: http://localhost:5000/uploads/products/product-123456.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==================== ROUTES ====================

// Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'SuperMart API is running! 🚀',
        timestamp: new Date().toISOString(),
    });
});

// Register all route files
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// ==================== ERROR HANDLING ====================

// Handle routes that don't exist
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.message);

    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Something went wrong on the server',
    });
});

// ==================== START SERVER ====================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`\n🚀 SuperMart Server running!`);
    console.log(`📡 API URL: http://localhost:${PORT}/api`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    console.log(`\nAvailable Routes:`);
    console.log(`  GET  /api/health`);
    console.log(`  POST /api/auth/signup`);
    console.log(`  POST /api/auth/login`);
    console.log(`  GET  /api/products`);
    console.log(`  POST /api/orders`);
    console.log(`  GET  /api/admin/dashboard`);
    console.log(`\nPress CTRL+C to stop\n`);
});