const mongoose = require('../database/database');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    booking_type: { type: String, default: 'mess', enum: ['mess', 'restaurant'] },
    hotel_name: { type: String, default: '' },
    meal_time: { type: String, default: '' },
    meal_type: { type: String, required: true, enum: ['Breakfast', 'Lunch', 'Dinner'] },
    booking_date: { type: String, required: true },
    persons: { type: Number, required: true, min: 1 },
    price: { type: Number, default: 0 },
    instructions: { type: String, default: '' },
    status: {
      type: String,
      default: 'confirmed',
      enum: ['confirmed', 'completed', 'cancelled'],
    },
    items: { type: String, default: '[]' },
    total_amount: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

bookingSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(doc, ret) {
    delete ret._id;
    if (ret.user && typeof ret.user === 'object') {
      ret.customer_name = ret.user.name;
      ret.email = ret.user.email;
      ret.phone = ret.user.phone;
      delete ret.user;
    }
  },
});

module.exports = mongoose.model('Booking', bookingSchema);
