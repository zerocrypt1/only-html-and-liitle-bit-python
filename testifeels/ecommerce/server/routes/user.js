const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// Define a Mongoose schema for a user
const userSchema = new mongoose.Schema({
    uid: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    address: String
});

const User = mongoose.model('User', userSchema);

// Define an order schema
const orderSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    items: Array,
    total: Number,
    paymentStatus: String,
    razorpayOrderId: String,
    date: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', orderSchema);

/**
 * @route GET /api/users/:uid
 * @desc Get user data by Firebase UID
 * @access Public
 */
router.get('/:uid', async (req, res) => {
    try {
        const user = await User.findOne({ uid: req.params.uid });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/**
 * @route POST /api/users
 * @desc Create a new user in the database
 * @access Public
 */
router.post('/', async (req, res) => {
    try {
        const newUser = new User(req.body);
        await newUser.save();
        res.status(201).json(newUser);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/**
 * @route GET /api/orders/:uid
 * @desc Get all orders for a specific user
 * @access Public
 */
router.get('/:uid/orders', async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.params.uid }).sort({ date: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

module.exports = router;
