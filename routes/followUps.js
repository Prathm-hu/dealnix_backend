const express = require('express');
const router = express.Router();
const FollowUp = require('../models/FollowUp');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, async (req, res) => {
  try {
    const { message, dueDate, clientId, dealId } = req.body;
    const followUp = await FollowUp.create({
      message,
      dueDate,
      clientId: clientId || undefined,
      dealId: dealId || undefined,
      owner: req.user._id
    });
    res.status(201).json(followUp);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const followUps = await FollowUp.find({ owner: req.user._id })
      .populate('clientId', 'name phone email')
      .populate('dealId', 'title')
      .sort({ dueDate: 1 });
    res.json(followUps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { message, dueDate, status } = req.body;
    const followUp = await FollowUp.findById(req.params.id);

    if (!followUp) return res.status(404).json({ message: 'Follow-up not found' });
    if (followUp.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (message !== undefined) followUp.message = message;
    if (dueDate !== undefined) followUp.dueDate = dueDate;
    if (status !== undefined) followUp.status = status;

    const updated = await followUp.save();
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const followUp = await FollowUp.findById(req.params.id);

    if (!followUp) return res.status(404).json({ message: 'Follow-up not found' });
    if (followUp.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await followUp.deleteOne();
    res.json({ message: 'Follow-up removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
