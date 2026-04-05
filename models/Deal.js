const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  title: { type: String, required: true },
  value: { type: Number, default: 0 },
  stage: { 
    type: String, 
    enum: ['Lead', 'Contacted', 'Proposal', 'Won', 'Lost'], 
    default: 'Lead' 
  },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Deal', dealSchema);
