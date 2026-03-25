const mongoose = require('mongoose');

const customizerOptionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['glass', 'grass', 'ground', 'smallPlants', 'largePlants', 'rocks']
  },
  image: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    default: ''
  },
  available: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better query performance
customizerOptionSchema.index({ type: 1, available: 1 });

module.exports = mongoose.model('CustomizerOption', customizerOptionSchema);