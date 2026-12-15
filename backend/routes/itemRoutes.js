const express = require("express");
const router = express.Router();

const Item = require("../models/Item");
const User = require("../models/User");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const cloudinary = require("../config/cloudinary");

// API 1: Add a new lost or found item


router.post("/add", authMiddleware, upload.single("image"), async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        let imageUrl = "";

        // Upload image to Cloudinary if a file was selected
        if (req.file) {
            const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

            const uploadResult = await cloudinary.uploader.upload(
                base64Image,
                {
                    folder: "campusfind/items"
                }
            );

            imageUrl = uploadResult.secure_url;
        }

        const newItem = new Item({
            ...req.body,
            image: imageUrl,
            postedBy: user.name,
            postedById: user._id
        });

        const savedItem = await newItem.save();

        console.log("NEW ITEM SAVED:", savedItem.itemName);
        console.log("ITEM TYPE:", savedItem.itemType);
        console.log("REPORTING USER:", user._id);

        // Notify other users when a Found item is reported
        if (savedItem.itemType === "Found") {
            try {
                const users = await User.find(
                    { _id: { $ne: user._id } },
                    "_id"
                );

                if (users.length > 0) {
                    const notifications = users.map((recipient) => ({
                        userId: recipient._id,
                        title: "New Found Item Reported",
                        message: `A new found item "${savedItem.itemName}" has been reported at ${savedItem.location}.`,
                        type: "new_item",
                        relatedItem: savedItem._id
                    }));

                    await Notification.insertMany(notifications);
                    console.log("NOTIFICATIONS CREATED:", notifications.length);
                }
            } catch (notificationError) {
                console.error(
                    "New item notification failed:",
                    notificationError.message
                );
            }
        }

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


// API: Update item status (Owner or Admin only)

router.patch("/:id/status", authMiddleware, async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = ["Active", "Returned", "Resolved"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid item status."
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found."
            });
        }

        const isOwner =
            item.postedById &&
            item.postedById.toString() === req.user.id;

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "You are not authorized to update this item."
            });
        }

        const previousStatus = item.status || "Active";

        item.status = status;
        item.statusUpdatedAt = new Date();
        item.statusUpdatedBy = req.user.id;

        await item.save();

        // Notify the item owner when an admin changes its status
        if (
            isAdmin &&
            item.postedById &&
            item.postedById.toString() !== req.user.id &&
            previousStatus !== status
        ) {
            try {
                await Notification.create({
                    userId: item.postedById,
                    title: "Your item status was updated",
                    message: `The status of "${item.itemName}" has changed from ${previousStatus} to ${status}.`,
                    type: "status_update",
                    relatedItem: item._id
                });
            } catch (notificationError) {
                console.error(
                    "Notification creation failed:",
                    notificationError.message
                );
            }
        }

        res.status(200).json({
            message: "Item status updated successfully!",
            item
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating item status",
            error: error.message
        });
    }
});


// API: Edit an item (Owner or Admin only)

router.put("/:id", authMiddleware, upload.single("image"), async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found."
            });
        }

        // Check ownership or admin permission
        const isOwner =
            item.postedById &&
            item.postedById.toString() === req.user.id;

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "You are not authorized to edit this item."
            });
        }

        const {
            itemName,
            description,
            category,
            location,
            date,
            itemType
        } = req.body;

        // Validate required fields
        if (
            !itemName?.trim() ||
            !description?.trim() ||
            !category?.trim() ||
            !location?.trim() ||
            !date ||
            !["Lost", "Found"].includes(itemType)
        ) {
            return res.status(400).json({
                message: "Please provide all required item details."
            });
        }

        // Update item information
        item.itemName = itemName.trim();
        item.description = description.trim();
        item.category = category.trim();
        item.location = location.trim();
        item.date = date;
        item.itemType = itemType;

        // Upload a new image only if one was selected
        if (req.file) {
            const base64Image =
                `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

            const uploadResult = await cloudinary.uploader.upload(
                base64Image,
                {
                    folder: "campusfind/items"
                }
            );

            item.image = uploadResult.secure_url;
        }

        const updatedItem = await item.save();

        res.status(200).json({
            message: "Item updated successfully!",
            item: updatedItem
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating item",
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