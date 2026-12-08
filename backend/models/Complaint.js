const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    answer: { type: String, default: '' }, // the "Complain answer" from the retailer
    status: { type: String, enum: ['open', 'answered'], default: 'open' },
    answeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Complaint', ComplaintSchema);
