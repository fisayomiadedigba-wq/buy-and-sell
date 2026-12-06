const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const SubscriptionSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      default: 10000,
    },
    paymentReference: {
      type: String,
      required: true,
      unique: true,
    },
    paymentMethod: {
      type: String,
      enum: ['paystack', 'flutterwave', 'manual'],
      default: 'manual',
    },
    status: {
      type: String,
      default: 'pending',
      enum: ['pending', 'completed', 'failed', 'cancelled'],
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    transactionDetails: {
      type: Schema.Types.Mixed,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('subscription', SubscriptionSchema);
