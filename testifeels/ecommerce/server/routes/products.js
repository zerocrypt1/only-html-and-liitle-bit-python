const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// Define a Mongoose schema for a product
const productSchema = new mongoose.Schema({
    id: Number,
    name: String,
    price: Number,
    description: String,
    image: String
});

const Product = mongoose.model('Product', productSchema);

// Dummy products to seed the database
const dummyProducts = [
    { id: 1, name: "Wireless Headphones", price: 99.99, description: "Noise-cancelling, Bluetooth 5.0.", image: "https://picsum.photos/id/111/400/300" },
    { id: 2, name: "Smart Watch", price: 199.99, description: "Tracks fitness, heart rate, and notifications.", image: "https://picsum.photos/id/163/400/300" },
    { id: 3, name: "Laptop Backpack", price: 49.99, description: "Durable and stylish with multiple compartments.", image: "https://picsum.photos/id/180/400/300" },
    { id: 4, name: "Bluetooth Speaker", price: 79.99, description: "Portable with powerful sound and long battery life.", image: "https://picsum.photos/id/214/400/300" },
    { id: 5, name: "Phone Case", price: 19.99, description: "Shockproof and scratch-resistant case.", image: "https://picsum.photos/id/257/400/300" },
    { id: 6, name: "Gaming Mouse", price: 59.99, description: "Ergonomic design with customizable RGB lighting.", image: "https://picsum.photos/id/112/400/300" },
];

/**
 * @route GET /api/products
 * @desc Get all products from the database
 * @access Public
 */
router.get('/', async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/**
 * @route POST /api/products/seed
 * @desc Seed the database with dummy products (for development)
 * @access Public
 */
router.post('/seed', async (req, res) => {
    try {
        await Product.deleteMany({}); // Clear existing products
        await Product.insertMany(dummyProducts);
        console.log('Database seeded with dummy products!');
        res.status(200).json({ message: "Products seeded successfully." });
    } catch (err) {
        res.status(500).json({ message: "Seeding failed", error: err.message });
    }
});

module.exports = router;
