const mongoose = require("mongoose");

const chunkSchema = new mongoose.Schema(
    {
        documentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document",
            required: true
        },

        pageId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Page",
            required: true
        },

        pageNumber: {
            type: Number,
            required: true,
            min: 1
        },

        chunkIndex: {
            type: Number,
            required: true,
            min: 0
        },

        text: {
            type: String,
            required: true
        },

        startOffset: {
            type: Number,
            required: true,
            min: 0
        },

        endOffset: {
            type: Number,
            required: true,
            min: 1
        },

        embedding: {
            type: [Number],
            default: undefined,
            select: false
        }
    },
    {
        timestamps: true
    }
);

chunkSchema.index(
    { documentId: 1, pageNumber: 1, chunkIndex: 1 },
    { unique: true }
);

module.exports = mongoose.model("Chunk", chunkSchema);