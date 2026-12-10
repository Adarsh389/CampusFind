
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Item = require("../models/Item");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// 1. Get dashboard statistics
router.get("/stats", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalItems = await Item.countDocuments();
        const lostItems = await Item.countDocuments({ itemType: "Lost" });
        const foundItems = await Item.countDocuments({ itemType: "Found" });

        res.json({
            totalUsers,
            totalItems,
            lostItems,
            foundItems
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. Get all registered users
router.get("/users", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. Delete any reported item
router.delete("/items/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const deletedItem = await Item.findByIdAndDelete(req.params.id);

        if (!deletedItem) {
            return res.status(404).json({ message: "Item not found" });
        }

        res.json({ message: "Item deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. Update a user's role
router.put("/users/:id/role", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { role } = req.body;

        if (!["student", "admin"].includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }

        if (req.params.id === req.user.id) {
            return res.status(400).json({
                message: "You cannot change your own role."
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true, runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({
            message: "User role updated successfully!",
            user: updatedUser
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
