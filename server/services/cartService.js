const Cart = require('../models/Cart');
const Product = require('../models/Product');
const CustomProduct = require('../models/CustomProduct');

class CartService {
  // Get user's cart
  async getCart(userId) {
    console.log('CartService.getCart called for user:', userId);

    try {
      let cart = await Cart.findOne({ user: userId });

      // Manually populate items for better control
      if (cart && cart.items.length > 0) {
        for (let item of cart.items) {
          if (item.productModel === 'CustomProduct') {
            const product = await CustomProduct.findById(item.product);
            if (product) {
              item.product = product;
            } else {
              console.error(`CustomProduct not found: ${item.product}`);
            }
          } else {
            const product = await Product.findById(item.product);
            if (product) {
              item.product = product;
            } else {
              console.error(`Product not found: ${item.product}`);
            }
          }
        }
      }

      if (!cart) {
        console.log('No cart found for user, creating new cart');
        cart = new Cart({ user: userId, items: [], total: 0, itemCount: 0 });
        await cart.save();
      }

      console.log(`Cart retrieved - ${cart.items.length} items, total: $${cart.total}`);
      console.log('Cart items details:', cart.items.map(item => ({
        id: item._id,
        productId: item.product?._id,
        productModel: item.productModel,
        productName: item.product?.name,
        price: item.product?.price,
        quantity: item.quantity
      })));

      return cart;
    } catch (error) {
      console.error('Error getting cart:', error);
      throw error;
    }
  }

  // Add item to cart
  async addToCart(userId, productId, quantity) {
    console.log(`CartService.addToCart called - User: ${userId}, Product: ${productId}, Quantity: ${quantity}`);

    try {
      // Check if it's a regular product or custom product
      let product = await Product.findById(productId);
      let isCustomProduct = false;
      let productModel = 'Product';

      if (!product) {
        // Try to find in custom products
        product = await CustomProduct.findById(productId);
        isCustomProduct = true;
        productModel = 'CustomProduct';
        console.log('Found custom product:', product ? product.name : 'not found');
      }

      if (!product) {
        throw new Error('Product not found');
      }

      console.log(`Product found: ${product.name}, Price: $${product.price}, Model: ${productModel}`);

      // For regular products, check stock
      if (!isCustomProduct && !product.inStock) {
        throw new Error('Product is out of stock');
      }

      // Get or create cart
      let cart = await this.getCart(userId);

      // Check if item already exists in cart
      const existingItemIndex = cart.items.findIndex(item =>
        item.product && item.product._id.toString() === productId
      );

      if (existingItemIndex >= 0) {
        console.log('Item already in cart, updating quantity');
        cart.items[existingItemIndex].quantity += quantity;
      } else {
        console.log('Adding new item to cart');
        cart.items.push({
          product: productId,
          productModel: productModel,
          quantity: quantity
        });
      }

      console.log('Cart items before save:', cart.items.map(item => ({
        productId: item.product,
        productModel: item.productModel,
        quantity: item.quantity
      })));

      await cart.save();

      // Manually populate for response
      for (let item of cart.items) {
        if (item.productModel === 'CustomProduct') {
          const prod = await CustomProduct.findById(item.product);
          if (prod) item.product = prod;
        } else {
          const prod = await Product.findById(item.product);
          if (prod) item.product = prod;
        }
      }

      console.log('Item added to cart successfully');
      console.log('Final cart state:', {
        itemCount: cart.itemCount,
        total: cart.total,
        items: cart.items.map(item => ({
          id: item._id,
          productName: item.product?.name,
          price: item.product?.price,
          quantity: item.quantity
        }))
      });

      return cart;
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  }

  // Update cart item quantity
  async updateCartItem(userId, itemId, quantity) {
    console.log(`CartService.updateCartItem called - User: ${userId}, Item: ${itemId}, Quantity: ${quantity}`);

    try {
      const cart = await Cart.findOne({ user: userId });
      if (!cart) {
        throw new Error('Cart not found');
      }

      const itemIndex = cart.items.findIndex(item => item._id.toString() === itemId);
      if (itemIndex === -1) {
        throw new Error('Item not found in cart');
      }

      if (quantity <= 0) {
        console.log('Quantity is 0 or negative, removing item from cart');
        cart.items.splice(itemIndex, 1);
      } else {
        console.log(`Updating item quantity to ${quantity}`);
        cart.items[itemIndex].quantity = quantity;
      }

      await cart.save();

      // Manually populate for response
      for (let item of cart.items) {
        if (item.productModel === 'CustomProduct') {
          const prod = await CustomProduct.findById(item.product);
          if (prod) item.product = prod;
        } else {
          const prod = await Product.findById(item.product);
          if (prod) item.product = prod;
        }
      }

      console.log('Cart item updated successfully');
      return cart;
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  }

  // Remove item from cart
  async removeFromCart(userId, itemId) {
    console.log(`CartService.removeFromCart called - User: ${userId}, Item: ${itemId}`);

    try {
      const cart = await Cart.findOne({ user: userId });
      if (!cart) {
        throw new Error('Cart not found');
      }

      const itemIndex = cart.items.findIndex(item => item._id.toString() === itemId);
      if (itemIndex === -1) {
        throw new Error('Item not found in cart');
      }

      console.log('Removing item from cart');
      cart.items.splice(itemIndex, 1);

      await cart.save();

      // Manually populate for response
      for (let item of cart.items) {
        if (item.productModel === 'CustomProduct') {
          const prod = await CustomProduct.findById(item.product);
          if (prod) item.product = prod;
        } else {
          const prod = await Product.findById(item.product);
          if (prod) item.product = prod;
        }
      }

      console.log('Item removed from cart successfully');
      return cart;
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  }

  // Clear cart (utility method)
  async clearCart(userId) {
    console.log(`CartService.clearCart called for user: ${userId}`);

    try {
      const cart = await Cart.findOne({ user: userId });
      if (!cart) {
        throw new Error('Cart not found');
      }

      cart.items = [];
      await cart.save();

      console.log('Cart cleared successfully');
      return cart;
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  }
}

module.exports = new CartService();