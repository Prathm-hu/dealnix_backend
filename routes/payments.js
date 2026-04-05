const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const { protect } = require('../middleware/authMiddleware');
const { logActivity } = require('../utils/activityLogger');

// @desc    Create a payment
// @route   POST /api/payments
router.post('/', protect, async (req, res) => {
  try {
    const { amount, currency, status, dueDate, description, clientId } = req.body;
    const payment = await Payment.create({
      amount,
      currency,
      status,
      dueDate,
      description,
      clientId,
      owner: req.user._id
    });
    res.status(201).json(payment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get all payments for owner
// @route   GET /api/payments
router.get('/', protect, async (req, res) => {
  try {
    const payments = await Payment.find({ owner: req.user._id })
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a payment
// @route   PUT /api/payments/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (payment.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }
    const oldStatus = payment.status;
    const { status } = req.body;

    const updatedPayment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true });

    if (status === 'Paid' && oldStatus !== 'Paid') {
      await logActivity(req.user._id, 'PAYMENT_SETTLED', `Settled payment of ${updatedPayment.amount} for client ID: ${updatedPayment.clientId}`, updatedPayment._id, 'Payment');
    }

    res.json(updatedPayment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete a payment
// @route   DELETE /api/payments/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (payment.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await payment.deleteOne();
    res.json({ message: 'Payment removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
