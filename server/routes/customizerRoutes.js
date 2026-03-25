const express = require('express');
const router = express.Router();
const customizerService = require('../services/customizerService');
const cartService = require('../services/cartService');
const { requireUser } = require('./middleware/auth');
const { upload } = require('../utils/imageUpload');

// Get all customizer options
router.get('/options', async (req, res) => {
  try {
    console.log('GET /api/customizer/options route hit');

    const categories = await customizerService.getCustomizerOptions();

    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    console.error('Error in GET /api/customizer/options:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Calculate price for custom terrarium configuration
router.post('/calculate-price', async (req, res) => {
  try {
    console.log('POST /api/customizer/calculate-price route hit');
    console.log('Request body:', req.body);

    const { config } = req.body;

    if (!config) {
      return res.status(400).json({
        success: false,
        error: 'Configuration is required'
      });
    }

    const result = await customizerService.calculateCustomPrice(config);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error in POST /api/customizer/calculate-price:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Add custom terrarium to cart
router.post('/add-to-cart', requireUser, async (req, res) => {
  try {
    console.log('POST /api/customizer/add-to-cart route hit');
    console.log('Request body:', req.body);
    console.log('User:', req.user._id);

    const { config, quantity = 1 } = req.body;

    if (!config) {
      return res.status(400).json({
        success: false,
        error: 'Configuration is required'
      });
    }

    // Calculate price
    const priceResult = await customizerService.calculateCustomPrice(config);
    
    // Create custom product
    const customProduct = await customizerService.createCustomTerrarium(
      req.user._id, 
      config, 
      priceResult.totalPrice
    );

    // Add to cart using the custom product ID
    const cart = await cartService.addToCart(req.user._id, customProduct._id, quantity);

    res.json({
      success: true,
      cart: cart,
      customProduct: customProduct,
      message: 'Custom terrarium added to cart successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/customizer/add-to-cart:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Admin routes for managing customizer options
// Get all customizer options for admin management
router.get('/admin/options', requireUser, async (req, res) => {
  try {
    console.log('GET /api/customizer/admin/options route hit');

    const options = await customizerService.getAllOptionsForAdmin();

    res.json({
      success: true,
      data: { options }
    });
  } catch (error) {
    console.error('Error in GET /api/customizer/admin/options:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create new customizer option
router.post('/admin/options', requireUser, upload.single('image'), async (req, res) => {
  try {
    console.log('POST /api/customizer/admin/options route hit');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);

    const optionData = req.body;
    const imageFile = req.file;

    if (!imageFile) {
      return res.status(400).json({
        success: false,
        error: 'Option image is required'
      });
    }

    const option = await customizerService.createCustomizerOption(optionData, imageFile);

    res.status(201).json({
      success: true,
      data: { option },
      message: 'Customizer option created successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/customizer/admin/options:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Update customizer option
router.put('/admin/options/:id', requireUser, upload.single('image'), async (req, res) => {
  try {
    console.log('PUT /api/customizer/admin/options/:id route hit');
    console.log('Option ID:', req.params.id);
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);

    const { id } = req.params;
    const updateData = req.body;
    const imageFile = req.file;

    const option = await customizerService.updateCustomizerOption(id, updateData, imageFile);

    res.json({
      success: true,
      data: { option },
      message: 'Customizer option updated successfully'
    });
  } catch (error) {
    console.error('Error in PUT /api/customizer/admin/options/:id:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Delete customizer option
router.delete('/admin/options/:id', requireUser, async (req, res) => {
  try {
    console.log('DELETE /api/customizer/admin/options/:id route hit');
    console.log('Option ID:', req.params.id);

    const { id } = req.params;
    const result = await customizerService.deleteCustomizerOption(id);

    res.json({
      success: true,
      data: result,
      message: 'Customizer option deleted successfully'
    });
  } catch (error) {
    console.error('Error in DELETE /api/customizer/admin/options/:id:', error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Seed initial data (development endpoint)
router.post('/seed', async (req, res) => {
  try {
    console.log('POST /api/customizer/seed route hit');

    await customizerService.seedInitialData();

    res.json({
      success: true,
      message: 'Customizer options seeded successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/customizer/seed:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;