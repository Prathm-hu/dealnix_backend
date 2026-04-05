const mongoose = require('mongoose');

const followUpSchema = new mongoose.Schema({
  message: { type: String, required: true },
  dueDate: { type: Date, required: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
  dealId: { type: mongoose.Schema.Types.ObjectId, ref: 'Deal' },
  status: { type: String, enum: ['Pending', 'Done'], default: 'Pending' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('FollowUp', followUpSchema);
