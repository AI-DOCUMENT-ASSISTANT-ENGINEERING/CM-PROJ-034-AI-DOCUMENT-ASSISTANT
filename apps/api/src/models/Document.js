const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({

    ownerId: {
        type: String,
        required: true,
        trim: true
    },

    originalFilename: {
        type: String,
        required: true,
        trim: true
    },

    mediaType: {
        type: String,
        required: true,
        default: "application/pdf"
    },

    byteSize: {
        type: Number,
        required: true,
        min: 1
    },

    checksum: {
        type: String,
        required: true
    },

    storageKey: {
        type: String,
        required: true,
        select: false
    },

    pageCount: {
        type: Number,
        default: 0,
        min: 0
    },

    requiresOCR: {
        type: Boolean,
        default: false
    },

    status: {
        type: String,
        enum: [
            "queued",
            "processing",
            "ready",
            "failed"
        ],
        default: "queued"
    },

    failureCode: {
        type: String,
        default: null
    },

    deletedAt: {
        type: Date,
        default: null
    }

}, { timestamps: true });

documentSchema.index({
    ownerId: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    "Document",
    documentSchema
);