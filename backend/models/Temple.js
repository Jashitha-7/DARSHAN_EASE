const mongoose = require('mongoose');

const poojaTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

const templeSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Temple name is required'], trim: true },
    deity: { type: String, required: [true, 'Presiding deity is required'], trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    address: { type: String, required: true },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    timings: { type: String, default: '6:00 AM - 8:00 PM' },
    poojaTypes: [poojaTypeSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

templeSchema.index({ name: 'text', city: 'text', deity: 'text' });

module.exports = mongoose.model('Temple', templeSchema);
