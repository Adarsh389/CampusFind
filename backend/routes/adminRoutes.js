
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Item = require("../models/Item");
const Notification = require("../models/Notification");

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
// 4. Update a user's role (Super Admin only)
router.put("/users/:id/role", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { role } = req.body;

        // Validate requested role
        if (!["student", "admin"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role."
            });
        }

        // Fetch the current user's actual permissions from MongoDB
        const requester = await User.findById(req.user.id)
            .select("role isSuperAdmin");

        if (!requester || requester.role !== "admin") {
            return res.status(403).json({
                message: "Administrator access required."
            });
        }

        // Only Super Admin can manage roles
        if (!requester.isSuperAdmin) {
            return res.status(403).json({
                message: "Only the Super Admin can manage user roles."
            });
        }

        // Prevent changing your own role
        if (req.params.id === req.user.id) {
            return res.status(400).json({
                message: "You cannot change your own role."
            });
        }

        // Find the target user
        const targetUser = await User.findById(req.params.id);

        if (!targetUser) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        // Protect Super Admin account
        if (targetUser.isSuperAdmin) {
            return res.status(403).json({
                message: "The Super Admin account cannot be modified."
            });
        }

        // Update the user's role
        targetUser.role = role;
        await targetUser.save();

        const updatedUser = await User.findById(targetUser._id)
            .select("-password");

        res.json({
            message: "User role updated successfully!",
            user: updatedUser
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 5. Delete a student or regular admin account (Super Admin only)
router.delete("/users/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const requester = await User.findById(req.user.id)
            .select("role isSuperAdmin");

        if (!requester || requester.role !== "admin" || !requester.isSuperAdmin) {
            return res.status(403).json({
                message: "Only the Super Admin can delete user accounts."
            });
        }

        if (req.params.id === requester._id.toString()) {
            return res.status(403).json({
                message: "You cannot delete your own account."
            });
        }

        const targetUser = await User.findById(req.params.id);

        if (!targetUser) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        if (targetUser.isSuperAdmin) {
            return res.status(403).json({
                message: "A Super Admin account cannot be deleted."
            });
        }

        await Item.updateMany(
            { postedById: targetUser._id },
            {
                $set: {
                    postedBy: "Deleted User",
                    postedById: null
                }
            }
        );

        await Item.updateMany(
            { statusUpdatedBy: targetUser._id },
            { $set: { statusUpdatedBy: null } }
        );

        await Notification.deleteMany({
            userId: targetUser._id
        });

        await User.findByIdAndDelete(targetUser._id);

        res.status(200).json({
            message: "User account deleted successfully."
        });

    } catch (error) {
        console.error("Admin account deletion error:", error.message);

        res.status(500).json({
            message: "Unable to delete user account."
        });
    }
});

module.exports = router;
