const express = require('express');
const router = express.Router();
const orderService = require('../services/orderService');
const { requireUser } = require('./middleware/auth');

// All order routes require authentication
router.use(requireUser);

// Create new order from cart
router.post('/', async (req, res) => {
  console.log('POST /api/orders route hit');
  console.log('Request body:', req.body);
  console.log('User:', req.user._id);

  try {
    const { shippingAddress, notes } = req.body;

    // Validate shipping address
    if (!shippingAddress) {
      return res.status(400).json({
        success: false,
        error: 'Shipping address is required'
      });
    }

    const requiredFields = ['fullName', 'addressLine1', 'city', 'state', 'zipCode'];
    for (let field of requiredFields) {
      if (!shippingAddress[field] || !shippingAddress[field].trim()) {
        return res.status(400).json({
          success: false,
          error: `${field} is required in shipping address`
        });
      }
    }

    const order = await orderService.createOrder(req.user._id, shippingAddress, notes);

    res.status(201).json({
      success: true,
      data: { order },
      message: 'Order created successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/orders:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Get user's orders
router.get('/', async (req, res) => {
  console.log('GET /api/orders route hit for user:', req.user._id);

  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await orderService.getUserOrders(
      req.user._id,
      parseInt(page),
      parseInt(limit)
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error in GET /api/orders:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get specific order by ID
router.get('/:orderId', async (req, res) => {
  console.log('GET /api/orders/:orderId route hit');
  console.log('Order ID:', req.params.orderId);
  console.log('User:', req.user._id);

  try {
    const { orderId } = req.params;

    const order = await orderService.getOrderById(orderId, req.user._id);

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    console.error('Error in GET /api/orders/:orderId:', error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;