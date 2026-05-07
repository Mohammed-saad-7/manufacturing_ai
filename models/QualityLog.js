const mongoose = require('mongoose');

const qualityLogSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
  },
  note: {
    type: String,
    required: true,
  },
  checkpoint: {
    type: String,
    default: 'General',
  },
  result: {
    type: String,
    enum: ['Passed', 'Failed', 'Pending'],
    default: 'Pending',
  },
  addedBy: {
    type: String,
    default: 'Operations',
  },
}, { timestamps: true });

module.exports = mongoose.model('QualityLog', qualityLogSchema);