const express = require('express');
const Medicine = require('../models/Medicine');
const Order = require('../models/Order');
const Complaint = require('../models/Complaint');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('retailer'));

// POST /api/retailer/add-medicine  -> "Medicine add"
router.post('/add-medicine', async (req, res) => {
  try {
    const { name, price, expiryDate, stock } = req.body;

    if (!name || price === undefined || !expiryDate || stock === undefined) {
      return res.status(400).json({ message: 'Name, price, expiry date and stock are required' });
    }
    if (Number(price) < 0 || Number(stock) < 0) {
      return res.status(400).json({ message: 'Price and stock cannot be negative' });
    }

    const medicine = await Medicine.create({
      name,
      price: Number(price),
      expiryDate: new Date(expiryDate),
      stock: Number(stock),
      addedBy: req.user._id,
    });

    res.status(201).json(medicine);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/retailer/medicines  -> all my medicines (inventory)
router.get('/medicines', async (req, res) => {
  try {
    const medicines = await Medicine.find({ addedBy: req.user._id }).sort({ expiryDate: 1 });
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/retailer/medicines/:id  -> update price / stock / expiry
router.put('/medicines/:id', async (req, res) => {
  try {
    const medicine = await Medicine.findOne({ _id: req.params.id, addedBy: req.user._id });
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });

    const { name, price, expiryDate, stock } = req.body;
    if (name !== undefined) medicine.name = name;
    if (price !== undefined) medicine.price = Number(price);
    if (expiryDate !== undefined) medicine.expiryDate = new Date(expiryDate);
    if (stock !== undefined) medicine.stock = Number(stock);

    await medicine.save();
    res.json(medicine);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/retailer/medicines/:id  -> "Expiry handle": remove a medicine
router.delete('/medicines/:id', async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({ _id: req.params.id, addedBy: req.user._id });
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    res.json({ message: 'Medicine removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/retailer/expiry  -> "Expiry handle": expired + expiring within 30 days
router.get('/expiry', async (req, res) => {
  try {
    const now = new Date();
    const soon = new Date();
    soon.setDate(soon.getDate() + 30);

    const expired = await Medicine.find({ addedBy: req.user._id, expiryDate: { $lte: now } }).sort({ expiryDate: 1 });
    const expiringSoon = await Medicine.find({
      addedBy: req.user._id,
      expiryDate: { $gt: now, $lte: soon },
    }).sort({ expiryDate: 1 });

    res.json({ expired, expiringSoon });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/retailer/orders  -> "Order see"
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find({ retailer: req.user._id })
      .populate('customer', 'name email')
      .populate('medicine', 'name price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/retailer/orders/:id/status  -> confirm / deliver / cancel
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findOne({ _id: req.params.id, retailer: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Give the stock back if an order is cancelled
    if (status === 'cancelled' && order.status !== 'cancelled') {
      await Medicine.findByIdAndUpdate(order.medicine, { $inc: { stock: order.quantity } });
    }

    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/retailer/complaints  -> all customer complaints
router.get('/complaints', async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/retailer/complaints/:id/answer  -> "Complain answer"
router.put('/complaints/:id/answer', async (req, res) => {
  try {
    const { answer } = req.body;
    if (!answer) return res.status(400).json({ message: 'Answer cannot be empty' });

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    complaint.answer = answer;
    complaint.status = 'answered';
    complaint.answeredBy = req.user._id;
    await complaint.save();

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
