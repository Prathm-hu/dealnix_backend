const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const { protect } = require('../middleware/authMiddleware');
const { logActivity } = require('../utils/activityLogger');

router.post('/', protect, async (req, res) => {
  try {
    const { name, phone, email, businessType, notes, tags } = req.body;

    // SaaS Limit Check
    if (req.user.plan === 'Free') {
      const clientCount = await Client.countDocuments({ owner: req.user._id });
      if (clientCount >= 10) {
        return res.status(403).json({ 
          message: 'Free tier limit reached (10 clients). Please upgrade to Pro for unlimited clients.',
          limitReached: true 
        });
      }
    }

    const client = await Client.create({
      name,
      phone,
      email,
      businessType,
      notes,
      tags,
      owner: req.user._id
    });

    await logActivity(req.user._id, 'CLIENT_CREATED', `Added new client: ${client.name}`, client._id, 'Client');

    res.status(201).json(client);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const clients = await Client.find({ owner: req.user._id });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { name, phone, email, businessType, notes, tags } = req.body;
    let client = await Client.findById(req.params.id);

    if (!client) return res.status(404).json({ message: 'Client not found' });
    if (client.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized to update this client' });
    }

    client.name = name || client.name;
    client.phone = phone || client.phone;
    client.email = email || client.email;
    client.businessType = businessType || client.businessType;
    client.notes = notes || client.notes;
    client.tags = tags || client.tags;
    
    const updatedClient = await client.save();
    res.json(updatedClient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) return res.status(404).json({ message: 'Client not found' });
    if (client.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized to delete this client' });
    }

    await client.deleteOne();
    
    await logActivity(req.user._id, 'CLIENT_DELETED', `Deleted client: ${client.name}`, client._id, 'Client');

    res.json({ message: 'Client removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
