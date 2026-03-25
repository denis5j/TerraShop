const express = require('express');
const router = express.Router();
const cartService = require('../services/cartService');
const { requireUser } = require('./middleware/auth');

// All cart routes require authentication
router.use(requireUser);

// Get user's cart
router.get('/', async (req, res) => {
  console.log('GET /api/cart route hit for user:', req.user._id);
  
  try {
    const cart = await cartService.getCart(req.user._id);
    
    res.json({
      success: true,
      cart: cart
    });
  } catch (error) {
    console.error('Error in GET /api/cart:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Add item to cart
router.post('/add', async (req, res) => {
  console.log('POST /api/cart/add route hit');
  console.log('Request body:', req.body);
  console.log('User:', req.user._id);
  
  try {
    const { productId, quantity } = req.body;
    
    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        error: 'Product ID and quantity are required'
      });
    }

    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Quantity must be greater than 0'
      });
    }

    const cart = await cartService.addToCart(req.user._id, productId, parseInt(quantity));
    
    res.json({
      success: true,
      cart: cart,
      message: 'Item added to cart successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/cart/add:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Update cart item quantity
router.put('/update', async (req, res) => {
  console.log('PUT /api/cart/update route hit');
  console.log('Request body:', req.body);
  console.log('User:', req.user._id);
  
  try {
    const { itemId, quantity } = req.body;
    
    if (!itemId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Item ID and quantity are required'
      });
    }

    const cart = await cartService.updateCartItem(req.user._id, itemId, parseInt(quantity));
    
    res.json({
      success: true,
      cart: cart,
      message: 'Cart updated successfully'
    });
  } catch (error) {
    console.error('Error in PUT /api/cart/update:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Remove item from cart
router.delete('/remove/:itemId', async (req, res) => {
  console.log('DELETE /api/cart/remove/:itemId route hit');
  console.log('Item ID:', req.params.itemId);
  console.log('User:', req.user._id);
  
  try {
    const { itemId } = req.params;
    
    if (!itemId) {
      return res.status(400).json({
        success: false,
        error: 'Item ID is required'
      });
    }

    const cart = await cartService.removeFromCart(req.user._id, itemId);
    
    res.json({
      success: true,
      cart: cart,
      message: 'Item removed from cart'
    });
  } catch (error) {
    console.error('Error in DELETE /api/cart/remove:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;