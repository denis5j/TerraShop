const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'productModel',
    required: true
  },
  productModel: {
    type: String,
    required: true,
    enum: ['Product', 'CustomProduct'],
    default: 'Product'
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  }
}, {
  timestamps: true
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  total: {
    type: Number,
    default: 0,
    min: 0
  },
  itemCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Calculate totals before saving
cartSchema.pre('save', async function(next) {
  console.log('Cart pre-save middleware: calculating totals');
  console.log('Items before populate:', this.items.map(item => ({
    productId: item.product,
    productModel: item.productModel,
    quantity: item.quantity,
    hasProduct: !!item.product
  })));

  if (this.items.length === 0) {
    this.total = 0;
    this.itemCount = 0;
    return next();
  }

  try {
    // Populate products manually for better error handling
    for (let item of this.items) {
      if (item.productModel === 'CustomProduct') {
        const CustomProduct = mongoose.model('CustomProduct');
        const product = await CustomProduct.findById(item.product);
        if (product) {
          item.product = product;
          console.log(`Manually populated CustomProduct: ${product.name}, Price: $${product.price}`);
        } else {
          console.error(`CustomProduct not found with ID: ${item.product}`);
        }
      } else {
        const Product = mongoose.model('Product');
        const product = await Product.findById(item.product);
        if (product) {
          item.product = product;
          console.log(`Manually populated Product: ${product.name}, Price: $${product.price}`);
        } else {
          console.error(`Product not found with ID: ${item.product}`);
        }
      }
    }

    console.log('Items after manual populate:', this.items.map(item => ({
      productId: item.product?._id,
      productModel: item.productModel,
      quantity: item.quantity,
      hasProduct: !!item.product,
      price: item.product?.price,
      name: item.product?.name
    })));

    this.total = this.items.reduce((sum, item) => {
      if (!item.product || typeof item.product.price !== 'number') {
        console.error('Cart item has no product or invalid price:', {
          productId: item.product?._id,
          productModel: item.productModel,
          quantity: item.quantity,
          price: item.product?.price
        });
        return sum;
      }
      const itemTotal = item.product.price * item.quantity;
      console.log(`Item total calculation: ${item.product.price} * ${item.quantity} = ${itemTotal}`);
      return sum + itemTotal;
    }, 0);

    this.itemCount = this.items.reduce((sum, item) => {
      return sum + item.quantity;
    }, 0);

    console.log(`Cart totals calculated - Total: $${this.total}, Items: ${this.itemCount}`);
    next();
  } catch (error) {
    console.error('Error in cart pre-save middleware:', error);
    next(error);
  }
});

module.exports = mongoose.model('Cart', cartSchema);