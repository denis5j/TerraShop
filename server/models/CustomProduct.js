const mongoose = require('mongoose');

const customProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    default: 'Custom Terrarium'
  },
  description: {
    type: String,
    default: 'Custom designed terrarium'
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  image: {
    type: String,
    default: '/images/custom-terrarium-placeholder.jpg'
  },
  category: {
    type: String,
    default: 'custom-terrarium'
  },
  configuration: {
    glass: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomizerOption' },
    grass: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomizerOption' },
    ground: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomizerOption' },
    smallPlant1: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomizerOption' },
    smallPlant2: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomizerOption' },
    smallPlant3: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomizerOption' },
    largePlant: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomizerOption' },
    rocks: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomizerOption' }
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isCustom: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CustomProduct', customProductSchema);