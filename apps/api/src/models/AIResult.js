const mongoose = require("mongoose");

const aiResultSchema = new mongoose.Schema({

    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
        required: true
    },

    ownerId: {
        type: String,
        required: true,
        trim: true
    },

    resultType: {
        type: String,
        enum: [
            "question",
            "summary",
            "extraction"
        ],
        required: true
    },

    question: {
        type: String,
        maxlength: 500,
        default: null
    },

    summaryType: {
        type: String,
        enum: [
            "short",
            "detailed",
            "bullets",
            null
        ],
        default: null
    },

    requestedFields: {
        type: [String],
        default: undefined
    },

    result: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },

    modelName: {
        type: String,
        default: null
    }

}, {
    timestamps: true
});

// User-specific result history
aiResultSchema.index({
    ownerId: 1,
    createdAt: -1
});

// Document-specific result history
aiResultSchema.index({
    documentId: 1,
    ownerId: 1,
    createdAt: -1,
    _id: -1
});

module.exports = mongoose.model(
    "AIResult",
    aiResultSchema
);