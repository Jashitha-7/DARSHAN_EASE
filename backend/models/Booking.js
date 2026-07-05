const mongoose = require('mongoose');

const devoteeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true, min: 0 },
    idProofNumber: { type: String, default: '' },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingRef: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    temple: { type: mongoose.Schema.Types.ObjectId, ref: 'Temple', required: true },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', required: true },
    poojaType: { type: String, required: true },
    devotees: { type: [devoteeSchema], required: true, validate: v => v.length > 0 },
    contactPhone: { type: String, required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed'],
      default: 'confirmed',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'paid',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
