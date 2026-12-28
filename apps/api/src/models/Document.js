const mongoose = require("mongoose");

const pageSchema = new mongoose.Schema({
    pageNumber: {
        type: Number,
        required: true
    },
    text: {
        type: String,
        default: ""
    }
}, { _id: false });

const documentSchema = new mongoose.Schema({
    fileName: {
        type: String,
        required: true
    },
    fileSize: {
        type: Number,
        required: true
    },
    totalPages: {
        type: Number,
        required: true
    },
    pages: [pageSchema],
    status: {
        type: String,
        enum: ["processing", "completed", "failed"],
        default: "processing"
    }
}, { timestamps: true });

module.exports = mongoose.model("Document", documentSchema);