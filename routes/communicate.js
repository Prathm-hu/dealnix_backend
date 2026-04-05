const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { logActivity } = require('../utils/activityLogger');
const Client = require('../models/Client');

// @desc    Send communication (Email/SMS simulation)
// @route   POST /api/communicate
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { clientId, type, message, subject } = req.body;

    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    // SIMULATION: In a real app, integrate with Nodemailer/SendGrid or Twilio/AWS SNS here.
    console.log(`[COMMUNICATION SENT] To: ${client.email}, Type: ${type}, Msg: ${message}`);

    // Log the activity to the audit trail
    await logActivity(
      req.user._id, 
      type === 'Email' ? 'EMAIL_SENT' : 'SMS_SENT', 
      `Sent ${type} to ${client.name}: ${subject || message.substring(0, 50)}...`, 
      client._id, 
      'Client'
    );

    res.json({ 
      success: true, 
      message: `${type} sent successfully to ${client.name}`,
      timestamp: new Date()
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
