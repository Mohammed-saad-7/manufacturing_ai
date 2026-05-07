const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
  },
  partName: {
    type: String,
    required: true,
    trim: true,
  },
  material: {
    type: String,
    trim: true,
    default: 'Not specified',
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  specs: {
    type: String,
    default: 'Not specified',
  },
  deadline: {
    type: String,
    default: 'Not specified',
  },
  status: {
    type: String,
    enum: ['Received', 'In Review', 'Accepted', 'Rejected'],
    default: 'Received',
  },
  qualityNotes: [{
    note: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    addedBy: { type: String, default: 'Operations' },
  }],
  rawMessage: {
    type: String,
  },
}, { timestamps: true });

// Auto generate orderId
orderSchema.pre('save', async function(next) {
  if (!this.orderId) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderId = `ORD-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);