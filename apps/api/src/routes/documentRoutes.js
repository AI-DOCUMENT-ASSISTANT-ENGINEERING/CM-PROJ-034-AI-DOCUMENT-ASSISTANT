const express = require("express");
const multer = require("multer");
const crypto = require("node:crypto");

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

// Initialize Express router
const router = express.Router();

// Configure file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1,
        fields: 0
    }
});

// Temporary development authentication
const developmentAuth = (req, res, next) => {

    req.requestId = crypto.randomUUID();

    const token = process.env.DEV_UPLOAD_TOKEN;

    if (
        process.env.APP_ENV !== "development" ||
        !token ||
        req.headers.authorization !== `Bearer ${token}`
    ) {
        return res.status(401).json({
            error: {
                code: "AUTH_REQUIRED",
                message: "Authentication required.",
                request_id: req.requestId,
                retryable: false
            }
        });
    }

    req.user = {
        id: "local-development-user"
    };

    next();
};

// Upload document
router.post(
    "/",
    developmentAuth,
    upload.single("file"),
    uploadDocument
);

// Retrieve all documents
router.get(
    "/",
    developmentAuth,
    getDocuments
);

// Retrieve individual document
router.get(
    "/:id",
    developmentAuth,
    getDocumentById
);

// Retrieve document pages
router.get(
    "/:id/pages",
    developmentAuth,
    getDocumentPages
);
// Delete document
router.delete(
    "/:id",
    developmentAuth,
    deleteDocument
);
// AI document question answering
router.post(
    "/:id/questions",
    developmentAuth,
    askQuestion
);
// AI document summarization
router.post(
    "/:id/summaries",
    developmentAuth,
    summarizeDocument
);
// AI structured information extraction
router.post(
    "/:id/extractions",
    developmentAuth,
    extractFields
);
// Document keyword search
router.get(
    "/:id/search",
    developmentAuth,
    searchDocumentText
);
// Document section navigation
router.get(
    "/:id/sections",
    developmentAuth,
    getSections
);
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
            message: "Upload failed.",
            request_id: req.requestId,
            retryable: true
        }
    });
});

module.exports = router;