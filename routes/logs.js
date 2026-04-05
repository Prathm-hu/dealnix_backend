const express = require('express');
const router = express.Router();
const ActivityLog = require('../models/ActivityLog');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get all activity logs (Admin only)
// @route   GET /api/logs
router.get('/', protect, async (req, res) => {
  try {
    // Check for Admin role
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access only' });
    }

    const logs = await ActivityLog.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(100); // Limit to last 100 for performance
      
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
