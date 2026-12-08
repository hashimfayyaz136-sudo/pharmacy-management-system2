const express = require('express');
const Medicine = require('../models/Medicine');
const Order = require('../models/Order');
const Complaint = require('../models/Complaint');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('customer'));

// POST /api/customer/orders  -> "Order medicine"
router.post('/orders', async (req, res) => {
  try {
    const { medicineId, quantity } = req.body;
    const qty = Number(quantity);

    if (!medicineId || !qty || qty < 1) {
      return res.status(400).json({ message: 'Medicine and a valid quantity are required' });
    }

    const medicine = await Medicine.findById(medicineId);
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    if (medicine.expiryDate <= new Date()) {
      return res.status(400).json({ message: 'This medicine has expired' });
    }
    if (medicine.stock < qty) {
      return res.status(400).json({ message: `Only ${medicine.stock} left in stock` });
    }

    medicine.stock -= qty;
    await medicine.save();

    const order = await Order.create({
      customer: req.user._id,
      medicine: medicine._id,
      retailer: medicine.addedBy,
      quantity: qty,
      totalPrice: medicine.price * qty,
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/customer/orders  -> my orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('medicine', 'name price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/customer/orders/:id/cancel  -> customer cancels their own pending order
router.put('/orders/:id/cancel', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only cancel your own orders' });
    }
    if (order.status !== 'pending') {
      return res
        .status(400)
        .json({ message: `Order is already ${order.status} and cannot be cancelled` });
    }

    order.status = 'cancelled';
    await order.save();

    // Put the quantity back into stock
    await Medicine.findByIdAndUpdate(order.medicine, { $inc: { stock: order.quantity } });

    res.json({ message: 'Order cancelled', order });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/customer/complaints  -> "Complain"
router.post('/complaints', async (req, res) => {
  try {
    const { subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required' });
    }
    const complaint = await Complaint.create({ customer: req.user._id, subject, message });
    res.status(201).json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/customer/complaints  -> my complaints and the retailer's answers
router.get('/complaints', async (req, res) => {
  try {
    const complaints = await Complaint.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;