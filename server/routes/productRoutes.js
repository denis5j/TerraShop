const express = require('express');
const router = express.Router();
const productService = require('../services/productService');
const { upload } = require('../utils/imageUpload');
const { requireUser } = require('./middleware/auth');

// Get all products with filtering and sorting
router.get('/', async (req, res) => {
  try {
    const { 
      priceRange, 
      size, 
      type, 
      difficulty, 
      search, 
      plantTypes,
      sort,
      page = 1,
      limit = 12
    } = req.query;

    const filters = {};
    
    if (priceRange) {
      try {
        filters.priceRange = JSON.parse(priceRange);
      } catch (e) {
        console.warn('Invalid priceRange format:', priceRange);
      }
    }
    
    if (size && size !== 'all-sizes') filters.size = size;
    if (type) filters.type = type;
    if (difficulty) filters.difficulty = difficulty;
    if (search) filters.search = search;
    
    if (plantTypes) {
      filters.plantTypes = Array.isArray(plantTypes) ? plantTypes : [plantTypes];
    }

    const result = await productService.getProducts(
      filters, 
      sort, 
      parseInt(page), 
      parseInt(limit)
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error in GET /api/products:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get featured products
router.get('/featured', async (req, res) => {
  try {
    const products = await productService.getFeaturedProducts();
    
    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Error in GET /api/products/featured:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);
    
    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    console.error('Error in GET /api/products/:id:', error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Create new product (requires authentication)
router.post('/', requireUser, upload.single('image'), async (req, res) => {
  console.log('POST /api/products route hit');
  console.log('Request body:', req.body);
  console.log('Request file:', req.file);
  console.log('User from auth middleware:', req.user);

  try {
    const productData = req.body;
    const imageFile = req.file;

    console.log('Parsed productData:', productData);
    console.log('Parsed imageFile:', imageFile);

    if (!imageFile) {
      console.log('No image file received');
      return res.status(400).json({
        success: false,
        error: 'Product image is required'
      });
    }

    console.log('Calling productService.createProduct');
    const product = await productService.createProduct(productData, imageFile);
    console.log('Product created successfully:', product);

    res.status(201).json({
      success: true,
      data: { product },
      message: 'Product created successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/products:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Update product (requires authentication)
router.put('/:id', requireUser, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const imageFile = req.file;
    
    const product = await productService.updateProduct(id, updateData, imageFile);
    
    res.json({
      success: true,
      data: { product },
      message: 'Product updated successfully'
    });
  } catch (error) {
    console.error('Error in PUT /api/products/:id:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Delete product (requires authentication)
router.delete('/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await productService.deleteProduct(id);
    
    res.json({
      success: true,
      data: result,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error in DELETE /api/products/:id:', error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;