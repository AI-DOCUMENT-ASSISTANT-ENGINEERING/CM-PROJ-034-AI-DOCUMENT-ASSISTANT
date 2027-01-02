const express = require("express");
const multer = require("multer");

const {
    authenticateUser
} = require("../middleware/authMiddleware");
const {
    getResultHistory
} = require("../controllers/resultController");

const {
    uploadDocument,
    getDocuments,
    getDocumentById,
    getDocumentPages,
    deleteDocument
} = require("../controllers/documentController");

const {
    askQuestion
} = require("../controllers/aiController");

const {
    summarizeDocument
} = require("../controllers/summaryController");

const {
    extractFields
} = require("../controllers/extractionController");

const {
    searchDocumentText
} = require("../controllers/searchController");

const {
    getSections
} = require("../controllers/sectionController");

const router = express.Router();

// Configure PDF uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1,
        fields: 0
    }
});

// Protect every document endpoint
router.use(authenticateUser);

// Upload document
router.post(
    "/",
    upload.single("file"),
    uploadDocument
);

// Retrieve documents
router.get("/", getDocuments);

// Retrieve document details
router.get("/:id", getDocumentById);

// Retrieve document pages
router.get("/:id/pages", getDocumentPages);

// Delete document
router.delete("/:id", deleteDocument);

// AI question answering
router.post("/:id/questions", askQuestion);

// AI summarization
router.post("/:id/summaries", summarizeDocument);

// Structured information extraction
router.post("/:id/extractions", extractFields);

// Document search
router.get("/:id/search", searchDocumentText);

// Section navigation
router.get("/:id/sections", getSections);
// Retrieve AI result history
router.get("/:id/results", getResultHistory);

// Handle upload errors
router.use((error, req, res, next) => {

    if (error instanceof multer.MulterError) {

        const tooLarge =
            error.code === "LIMIT_FILE_SIZE";

        return res.status(tooLarge ? 413 : 400).json({
            error: {
                code: tooLarge
                    ? "FILE_TOO_LARGE"
                    : "INVALID_FILE",

                message: tooLarge
                    ? "Maximum PDF size is 10 MB."
                    : "Invalid file upload.",

                request_id: req.requestId,
                retryable: false
            }
        });
    }

    return res.status(500).json({
        error: {
            code: "INTERNAL_ERROR",
            message: "Document request failed.",
            request_id: req.requestId,
            retryable: true
        }
    });
});

module.exports = router;