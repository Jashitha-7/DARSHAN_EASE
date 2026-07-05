const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema(
  {
    temple: { type: mongoose.Schema.Types.ObjectId, ref: 'Temple', required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true }, // e.g. "09:00"
    endTime: { type: String, required: true }, // e.g. "10:00"
    capacity: { type: Number, required: true, min: 1 },
    bookedCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

slotSchema.index({ temple: 1, date: 1, startTime: 1 }, { unique: true });

slotSchema.virtual('availableSeats').get(function () {
  return this.capacity - this.bookedCount;
});

slotSchema.set('toJSON', { virtuals: true });
slotSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Slot', slotSchema);
