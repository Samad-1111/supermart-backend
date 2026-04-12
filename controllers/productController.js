const Product = require('../models/Product');

// @route   GET /api/products
const getProducts = async (req, res) => {
  try {
    const {
      category,
      search,
      sort,
      page = 1,
      limit = 12,
      minPrice,
      maxPrice,
    } = req.query;

    let filter = {};

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    let sortOption = {};
    switch (sort) {
      case 'price_asc':
      case 'price-low':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
      case 'price-high':
        sortOption = { price: -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'rating':
        sortOption = { rating: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [products, totalCount] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limitNum),
      currentPage: pageNum,
      products,
    });
  } catch (error) {
    console.error('GET PRODUCTS ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @route   GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('GET PRODUCT BY ID ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @route   GET /api/products/categories
const getCategories = async (req, res) => {
  try {
    const categories = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error('GET CATEGORIES ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @route   POST /api/products/:id/review
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user.id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: 'You already reviewed this product',
      });
    }

    const review = {
      user: req.user.id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;

    product.rating =
      product.reviews.reduce((acc, item) => acc + item.rating, 0) /
      product.reviews.length;

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
    });
  } catch (error) {
    console.error('ADD REVIEW ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @route   POST /api/admin/products
const createProduct = async (req, res) => {
  try {
    console.log('FILE:', req.file); // 🔍 DEBUG

    const { name, description, price, stock, category } = req.body;

    if (!name || !price || !stock || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields',
      });
    }

    const productData = {
      name,
      description,
      price: Number(price),
      stock: Number(stock),
      category,
      image: req.file?.path || '', // ✅ Cloudinary URL
    };

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    console.error('CREATE PRODUCT ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @route   PUT /api/admin/products/:id
const updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    if (req.file) {
      req.body.image = req.file.path; // ✅ Cloudinary URL
    }

    if (req.body.price) req.body.price = Number(req.body.price);
    if (req.body.stock) req.body.stock = Number(req.body.stock);

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    console.error('UPDATE PRODUCT ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @route   DELETE /api/admin/products/:id
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('DELETE PRODUCT ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  getCategories,
  addReview,
  createProduct,
  updateProduct,
  deleteProduct,
};