const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Deal = require('../models/Deal');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get revenue trend (monthly)
// @route   GET /api/stats/revenue
router.get('/revenue', protect, async (req, res) => {
  try {
    // Current year's settled payments
    const stats = await Payment.aggregate([
      {
        $match: {
          owner: req.user._id,
          status: 'Paid'
        }
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          revenue: { $sum: "$amount" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    // Format for Recharts (e.g., { month: 'Jan', revenue: 5000 })
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formatted = stats.map(s => ({
      name: monthNames[s._id - 1],
      revenue: s.revenue
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get deal distribution and conversion
// @route   GET /api/stats/deals
router.get('/deals', protect, async (req, res) => {
  try {
    const deals = await Deal.find({ owner: req.user._id });
    
    // Stage counts
    const distribution = { 'Lead': 0, 'Contacted': 0, 'Proposal': 0, 'Won': 0, 'Lost': 0 };
    deals.forEach(d => {
      if (distribution[d.stage] !== undefined) distribution[d.stage]++;
    });

    const formattedDist = Object.entries(distribution).map(([name, value]) => ({ name, value }));

    // Conversion rate
    const wonCount = distribution['Won'];
    const lostCount = distribution['Lost'];
    const totalClosed = wonCount + lostCount;
    const conversionRate = totalClosed > 0 ? Math.round((wonCount / totalClosed) * 100) : 0;

    res.json({
      distribution: formattedDist,
      conversionRate
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
