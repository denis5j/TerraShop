const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const CustomProduct = require('../models/CustomProduct');

class OrderService {
  // Generate unique order number
  generateOrderNumber() {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${timestamp}-${random}`;
  }

  // Calculate tax (8.5% for now - could be configurable)
  calculateTax(subtotal) {
    return Math.round(subtotal * 0.085 * 100) / 100;
  }

  // Calculate shipping cost (free shipping over $75, otherwise $9.99)
  calculateShippingCost(subtotal) {
    return subtotal >= 75 ? 0 : 9.99;
  }

  // Create order from cart
  async createOrder(userId, shippingAddress, notes = '') {
    console.log('OrderService.createOrder called for user:', userId);
    console.log('Shipping address:', shippingAddress);

    try {
      // Get user's cart
      const cart = await Cart.findOne({ user: userId });
      if (!cart || cart.items.length === 0) {
        throw new Error('Cart is empty');
      }

      console.log(`Creating order from cart with ${cart.items.length} items`);

      // Populate cart items to get current product data
      const orderItems = [];
      for (let cartItem of cart.items) {
        let product;
        if (cartItem.productModel === 'CustomProduct') {
          product = await CustomProduct.findById(cartItem.product);
        } else {
          product = await Product.findById(cartItem.product);
          // Check stock for regular products
          if (!product.inStock) {
            throw new Error(`Product "${product.name}" is out of stock`);
          }
        }

        if (!product) {
          throw new Error(`Product not found: ${cartItem.product}`);
        }

        // Create order item with snapshot of product data
        orderItems.push({
          product: product._id,
          productModel: cartItem.productModel,
          quantity: cartItem.quantity,
          price: product.price,
          name: product.name,
          image: product.image || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop'
        });

        console.log(`Added item to order: ${product.name} x${cartItem.quantity} @ $${product.price}`);
      }

      // Calculate totals
      const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const shippingCost = this.calculateShippingCost(subtotal);
      const tax = this.calculateTax(subtotal);
      const total = subtotal + shippingCost + tax;

      console.log(`Order totals - Subtotal: $${subtotal}, Shipping: $${shippingCost}, Tax: $${tax}, Total: $${total}`);

      // Create order
      const order = new Order({
        user: userId,
        orderNumber: this.generateOrderNumber(),
        items: orderItems,
        shippingAddress,
        subtotal: Math.round(subtotal * 100) / 100,
        shippingCost: Math.round(shippingCost * 100) / 100,
        tax: Math.round(tax * 100) / 100,
        total: Math.round(total * 100) / 100,
        notes: notes || ''
      });

      const savedOrder = await order.save();
      console.log(`Order created successfully: ${savedOrder.orderNumber}`);

      // Clear the cart after successful order creation
      cart.items = [];
      await cart.save();
      console.log('Cart cleared after order creation');

      return savedOrder;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  // Get user's orders
  async getUserOrders(userId, page = 1, limit = 10) {
    console.log(`OrderService.getUserOrders called for user: ${userId}, page: ${page}, limit: ${limit}`);

    try {
      const skip = (page - 1) * limit;

      const [orders, total] = await Promise.all([
        Order.find({ user: userId })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Order.countDocuments({ user: userId })
      ]);

      console.log(`Found ${orders.length} orders out of ${total} total for user`);

      return {
        orders,
        total,
        page,
        totalPages: Math.ceil(total / limit)
      };
    } catch (error) {
      console.error('Error getting user orders:', error);
      throw error;
    }
  }

  // Get order by ID
  async getOrderById(orderId, userId) {
    console.log(`OrderService.getOrderById called - Order: ${orderId}, User: ${userId}`);

    try {
      const order = await Order.findOne({ _id: orderId, user: userId });

      if (!order) {
        throw new Error('Order not found');
      }

      console.log(`Order found: ${order.orderNumber} with ${order.items.length} items`);

      return order;
    } catch (error) {
      console.error('Error getting order by ID:', error);
      throw error;
    }
  }

  // Get order by order number
  async getOrderByNumber(orderNumber, userId) {
    console.log(`OrderService.getOrderByNumber called - Order: ${orderNumber}, User: ${userId}`);

    try {
      const order = await Order.findOne({ orderNumber, user: userId });

      if (!order) {
        throw new Error('Order not found');
      }

      console.log(`Order found: ${order.orderNumber}`);

      return order;
    } catch (error) {
      console.error('Error getting order by number:', error);
      throw error;
    }
  }

  // Update order status (for admin use later)
  async updateOrderStatus(orderId, status) {
    console.log(`OrderService.updateOrderStatus called - Order: ${orderId}, Status: ${status}`);

    try {
      const order = await Order.findByIdAndUpdate(
        orderId,
        { status },
        { new: true }
      );

      if (!order) {
        throw new Error('Order not found');
      }

      console.log(`Order status updated: ${order.orderNumber} -> ${status}`);

      return order;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }
}

module.exports = new OrderService();