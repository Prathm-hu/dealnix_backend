const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String },
  email: { type: String, required: true },
  businessType: { type: String },
  notes: { type: String },
  tags: [{ type: String, enum: ['Hot Lead', 'Cold Lead', 'Follow-up'] }],
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Client', clientSchema);
