const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  image: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'terrarium'
  },
  size: {
    type: String,
    enum: ['Small', 'Medium', 'Large'],
    required: true
  },
  type: {
    type: String,
    enum: ['Closed', 'Open', 'Desert', 'Tropical'],
    required: true
  },
  plantTypes: [{
    type: String,
    enum: ['Ferns', 'Moss', 'Succulents', 'Cacti', 'Air Plants', 'Orchids']
  }],
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    required: true
  },
  inStock: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviews: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Index for better query performance
productSchema.index({ featured: 1 });
productSchema.index({ category: 1, inStock: 1 });
productSchema.index({ price: 1 });

module.exports = mongoose.model('Product', productSchema);