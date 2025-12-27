/**
 * Order Model
 * Handles order information and tracking
 */

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Order must belong to a user'],
    },
    orderItems: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: [1, 'Quantity must be at least 1'],
        },
        price: {
          type: Number,
          required: true,
          min: [0, 'Price cannot be negative'],
        },
        image: {
          type: String,
          required: true,
        },
      },
    ],
    shippingAddress: {
      fullName: {
        type: String,
        required: [true, 'Please provide full name'],
      },
      phone: {
        type: String,
        required: [true, 'Please provide phone number'],
      },
      street: {
        type: String,
        required: [true, 'Please provide street address'],
      },
      city: {
        type: String,
        required: [true, 'Please provide city'],
      },
      state: {
        type: String,
        required: [true, 'Please provide state'],
      },
      zipCode: {
        type: String,
        required: [true, 'Please provide zip code'],
      },
      country: {
        type: String,
        required: [true, 'Please provide country'],
        default: 'India',
      },
    },
    paymentMethod: {
      type: String,
      required: [true, 'Please select payment method'],
      enum: ['stripe', 'razorpay', 'cod', 'paypal'],
    },
    paymentInfo: {
      id: String,
      status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded'],
        default: 'pending',
      },
      paidAt: Date,
    },
    // Pricing breakdown
    itemsPrice: {
      type: Number,
      required: true,
      default: 0.0,
      min: [0, 'Items price cannot be negative'],
    },
    taxPrice: {
      type: Number,
      required: true,
      default: 0.0,
      min: [0, 'Tax price cannot be negative'],
    },
    shippingPrice: {
      type: Number,
      required: true,
      default: 0.0,
      min: [0, 'Shipping price cannot be negative'],
    },
    totalPrice: {
      type: Number,
      required: true,
      default: 0.0,
      min: [0, 'Total price cannot be negative'],
    },
    // Order status
    orderStatus: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    // Delivery tracking
    deliveryInfo: {
      trackingNumber: String,
      carrier: String,
      estimatedDelivery: Date,
      deliveredAt: Date,
    },
    // Order notes
    customerNote: {
      type: String,
      maxlength: [500, 'Customer note cannot exceed 500 characters'],
    },
    adminNote: {
      type: String,
      maxlength: [500, 'Admin note cannot exceed 500 characters'],
    },
    // Cancellation
    cancellation: {
      reason: String,
      cancelledBy: {
        type: String,
        enum: ['user', 'admin', 'system'],
      },
      cancelledAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate total price before saving
orderSchema.pre('save', function (next) {
  if (this.isModified('itemsPrice') || this.isModified('taxPrice') || this.isModified('shippingPrice')) {
    this.totalPrice = this.itemsPrice + this.taxPrice + this.shippingPrice;
  }
  next();
});

// Static method to calculate order totals
orderSchema.statics.calculateTotals = function (orderItems, shippingPrice = 0) {
  const itemsPrice = orderItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  
  const taxPrice = itemsPrice * 0.18; // 18% tax
  const totalPrice = itemsPrice + taxPrice + shippingPrice;
  
  return {
    itemsPrice: parseFloat(itemsPrice.toFixed(2)),
    taxPrice: parseFloat(taxPrice.toFixed(2)),
    shippingPrice: parseFloat(shippingPrice.toFixed(2)),
    totalPrice: parseFloat(totalPrice.toFixed(2)),
  };
};

// Index for better query performance
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ 'paymentInfo.status': 1 });
orderSchema.index({ createdAt: -1 });

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
