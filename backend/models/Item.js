const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
    {
        itemName: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        category: {
            type: String,
            required: true
        },

        location: {
            type: String,
            required: true
        },

        date: {
            type: Date,
            required: true
        },

        itemType: {
            type: String,
            enum: ["Lost", "Found"],
            required: true
        },

        status: {
            type: String,
            enum: ["Active", "Returned", "Resolved"],
            default: "Active"
        },

        statusUpdatedAt: {
            type: Date,
            default: null
        },

        statusUpdatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        image: {
            type: String,
            default: ""
        },

        postedBy: {
            type: String,
            required: true
        },
        postedById: {
            type: require("mongoose").Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Item", itemSchema);