const express = require('express');
const Medicine = require('../models/Medicine');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/medicines?search=para
// "Search medicine" (customer) - hides expired and out-of-stock medicines
router.get('/', protect, async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { expiryDate: { $gt: new Date() }, stock: { $gt: 0 } };
    if (search) filter.name = { $regex: search, $options: 'i' };

    const medicines = await Medicine.find(filter).sort({ name: 1 });
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
