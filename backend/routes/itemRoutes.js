const express = require("express");
const router = express.Router();

const Item = require("../models/Item");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

// API 1: Add a new lost or found item

router.post("/add", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const newItem = new Item({
            ...req.body,
            postedBy: user.name,
            postedById: user._id
        });

        const savedItem = await newItem.save();

        res.status(201).json({
            message: "Item added successfully!",
            item: savedItem
        });

    } catch (error) {
        res.status(500).json({
            message: "Error adding item",
            error: error.message
        });
    }
});

// API 4: Delete an item by ID

router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        // Find the item
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        // Check whether the logged-in user owns this item
        const isOwner =
            item.postedById &&
            item.postedById.toString() === req.user.id;

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "You are not authorized to delete this item."
            });
        }

        // Delete the item
        await Item.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Item deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting item",
            error: error.message
        });
    }
});

module.exports = router;

// API 2: Get all lost and found items
router.get("/", async (req, res) => {
    try {
        const items = await Item.find().sort({ createdAt: -1 });

        res.status(200).json(items);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching items",
            error: error.message
        });
    }
});

// API 3: Get a single item by ID
router.get("/:id", async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.status(200).json(item);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching item",
            error: error.message
        });
    }
});