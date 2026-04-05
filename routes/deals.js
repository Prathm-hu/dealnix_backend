const express = require('express');
const router = express.Router();
const Deal = require('../models/Deal');
const { protect } = require('../middleware/authMiddleware');
const { logActivity } = require('../utils/activityLogger');

router.post('/', protect, async (req, res) => {
  try {
    const { title, value, stage, clientId } = req.body;
    const deal = await Deal.create({
      title,
      value: value || 0,
      stage: stage || 'Lead',
      clientId,
      owner: req.user._id
    });
    res.status(201).json(deal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const deals = await Deal.find({ owner: req.user._id }).populate('clientId', 'name email');
    res.json(deals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { title, value, stage, clientId } = req.body;
    let deal = await Deal.findById(req.params.id);

    if (!deal) return res.status(404).json({ message: 'Deal not found' });
    if (deal.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const oldStage = deal.stage;
    deal.title = title || deal.title;
    deal.value = value !== undefined ? value : deal.value;
    deal.stage = stage || deal.stage;
    deal.clientId = clientId || deal.clientId;
    
    if (stage && stage !== oldStage) {
      await logActivity(req.user._id, 'DEAL_MOVED', `Moved deal "${deal.title}" from ${oldStage} to ${stage}`, deal._id, 'Deal');
    }
    
    const updatedDeal = await deal.save();
    res.json(updatedDeal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);

    if (!deal) return res.status(404).json({ message: 'Deal not found' });
    if (deal.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await deal.deleteOne();
    res.json({ message: 'Deal removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
