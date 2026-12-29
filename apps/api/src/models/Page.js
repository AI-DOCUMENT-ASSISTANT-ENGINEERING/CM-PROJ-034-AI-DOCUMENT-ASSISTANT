const mongoose = require("mongoose");

const pageSchema = new mongoose.Schema({

    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
        required: true
    },

    pageNumber: {
        type: Number,
        required: true,
        min: 1
    },

    extractedText: {
        type: String,
        default: ""
    },

    extractionStatus: {
        type: String,
        enum: [
            "extracted",
            "needs_review",
            "failed"
        ],
        default: "needs_review"
    },

    requiresOCR: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

pageSchema.index(
    {
        documentId: 1,
        pageNumber: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    "Page",
    pageSchema
);