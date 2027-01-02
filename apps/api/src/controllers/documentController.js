const mongoose = require("mongoose");

const Document = require("../models/Document");
const Page = require("../models/Page");
const Chunk = require("../models/Chunk");

const {
    extractPDF
} = require("../services/pdfService");

const {
    saveDocument,
    deleteDocumentFile
} = require("../services/storageService");

const {
    indexDocument
} = require("../services/indexingService");

const {
    deleteDocumentResults
} = require("../services/resultService");


// ==========================================
// COMMON ERROR RESPONSE
// ==========================================

const sendError = (
    res,
    req,
    status,
    code,
    message
) => {

    return res.status(status).json({
        error: {
            code,
            message,
            request_id: req.requestId,
            retryable: status >= 500 ||
                code === "DOCUMENT_NOT_READY"
        }
    });
};


// ==========================================
// DATABASE ERROR HANDLING
// ==========================================

const isDatabaseUnavailable = (error) => {

    return [
        "MongoServerSelectionError",
        "MongooseServerSelectionError",
        "MongoNetworkError",
        "MongoNetworkTimeoutError"
    ].includes(error.name);
};


// ==========================================
// PAGINATION
// ==========================================

const getPagination = (req) => {

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        page > 10000 ||
        limit < 1 ||
        limit > 50
    ) {
        return null;
    }

    return {
        page,
        limit,
        skip: (page - 1) * limit
    };
};


// ==========================================
// FIND DOCUMENT BY OWNER
// ==========================================

const findOwnedDocument = async (req) => {

    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return null;
    }

    return Document.findOne({
        _id: req.params.id,
        ownerId: req.user.id,
        deletedAt: null
    })
        .select(
            "originalFilename mediaType byteSize " +
            "pageCount status requiresOCR " +
            "failureCode createdAt updatedAt"
        )
        .lean();
};


// ==========================================
// UPLOAD DOCUMENT
// POST /api/v1/documents
// ==========================================

const uploadDocument = async (req, res) => {

    let document;
    let storedFile;
    let stage = "storage";

    try {

        // Validate uploaded file
        if (!req.file) {
            return sendError(
                res,
                req,
                400,
                "INVALID_FILE",
                "Please upload a PDF file."
            );
        }

        const file = req.file;

        // Validate PDF format
        if (
            file.mimetype !== "application/pdf" ||
            file.buffer.subarray(0, 5).toString() !== "%PDF-"
        ) {
            return sendError(
                res,
                req,
                400,
                "INVALID_FILE",
                "Only PDF files are supported."
            );
        }

        // Save original PDF privately
        storedFile = await saveDocument(file.buffer);

        // Create document metadata
        stage = "database";

        document = await Document.create({
            ownerId: req.user.id,
            originalFilename: file.originalname,
            mediaType: file.mimetype,
            byteSize: file.size,
            checksum: storedFile.checksum,
            storageKey: storedFile.storageKey,
            status: "processing"
        });

        // Extract PDF text
        stage = "parsing";

        const result = await extractPDF(file.buffer);

        // Prepare individual page records
        const pages = result.pages.map((page) => ({
            documentId: document._id,
            pageNumber: page.pageNumber,
            extractedText: page.text,
            extractionStatus: page.requiresOCR
                ? "needs_review"
                : "extracted",
            requiresOCR: page.requiresOCR
        }));

        // Store extracted pages
        stage = "database";

        await Page.insertMany(pages);

        // Update document metadata
        document.pageCount = result.totalPages;
        document.requiresOCR = result.requiresOCR;

        await document.save();

        // Automatic chunking and embedding generation
        stage = "indexing";

        let totalChunks = 0;

        const hasSearchableText = result.pages.some(
            page => page.text.trim().length > 0
        );

        if (hasSearchableText) {

            const indexingResult = await indexDocument(
                document._id
            );

            totalChunks = indexingResult.totalChunks;
            document.status = indexingResult.status;

        } else {

            document.status = "failed";
            document.failureCode = "NO_EXTRACTABLE_TEXT";

            await document.save();
        }

        return res.status(201).json({
            success: true,
            message: hasSearchableText
                ? "Document uploaded and indexed successfully."
                : "Document uploaded but no readable text was found.",

            document: {
                id: document._id,
                fileName: document.originalFilename,
                totalPages: document.pageCount,
                totalChunks,
                requiresOCR: document.requiresOCR,
                status: document.status,
                failureCode: document.failureCode || null
            }
        });

    } catch (error) {

        const databaseUnavailable =
            isDatabaseUnavailable(error);

        const failureCode = databaseUnavailable
            ? "DATABASE_UNAVAILABLE"
            : stage === "parsing"
                ? "PARSE_FAILED"
                : stage === "storage"
                    ? "STORAGE_UNAVAILABLE"
                    : "INTERNAL_ERROR";

        console.error("Document upload failed", {
            requestId: req.requestId,
            stage,
            failureCode,
            errorType: error.name
        });

        // Clean up incomplete processing records
        try {

            if (document) {

                const failedDocument =
                    await Document.findOneAndUpdate(
                        {
                            _id: document._id,
                            ownerId: req.user.id,
                            deletedAt: null,
                            status: "processing"
                        },
                        {
                            $set: {
                                status: "failed",
                                failureCode
                            }
                        },
                        {
                            new: true
                        }
                    );

                if (failedDocument) {

                    await Chunk.deleteMany({
                        documentId: document._id
                    });

                    await Page.deleteMany({
                        documentId: document._id
                    });
                }

            } else if (storedFile) {

                await deleteDocumentFile(
                    storedFile.storageKey
                );
            }

        } catch (cleanupError) {

            console.error("Document cleanup failed", {
                requestId: req.requestId,
                errorType: cleanupError.name
            });
        }

        return sendError(
            res,
            req,
            databaseUnavailable
                ? 503
                : stage === "parsing"
                    ? 422
                    : 500,
            failureCode,
            databaseUnavailable
                ? "Database temporarily unavailable."
                : "Unable to process the document."
        );
    }
};


// ==========================================
// GET ALL DOCUMENTS
// GET /api/v1/documents
// ==========================================

const getDocuments = async (req, res) => {

    try {

        const pagination = getPagination(req);

        if (!pagination) {

            return sendError(
                res,
                req,
                400,
                "INVALID_REQUEST",
                "Invalid pagination parameters."
            );
        }

        const filter = {
            ownerId: req.user.id,
            deletedAt: null
        };

        const documents = await Document.find(filter)
            .select(
                "originalFilename byteSize pageCount " +
                "status requiresOCR createdAt updatedAt"
            )
            .sort({
                createdAt: -1,
                _id: -1
            })
            .skip(pagination.skip)
            .limit(pagination.limit)
            .lean();

        const total = await Document.countDocuments(
            filter
        );

        return res.status(200).json({
            success: true,
            total,
            page: pagination.page,
            limit: pagination.limit,
            documents
        });

    } catch (error) {

        if (isDatabaseUnavailable(error)) {

            return sendError(
                res,
                req,
                503,
                "DATABASE_UNAVAILABLE",
                "Database temporarily unavailable."
            );
        }

        return sendError(
            res,
            req,
            500,
            "INTERNAL_ERROR",
            "Unable to retrieve documents."
        );
    }
};


// ==========================================
// GET INDIVIDUAL DOCUMENT
// GET /api/v1/documents/:id
// ==========================================

const getDocumentById = async (req, res) => {

    try {

        const document = await findOwnedDocument(req);

        if (!document) {

            return sendError(
                res,
                req,
                404,
                "RESOURCE_NOT_FOUND",
                "Document not found."
            );
        }

        const totalChunks = await Chunk.countDocuments({
            documentId: document._id
        });

        return res.status(200).json({
            success: true,
            document: {
                ...document,
                totalChunks
            }
        });

    } catch (error) {

        if (isDatabaseUnavailable(error)) {

            return sendError(
                res,
                req,
                503,
                "DATABASE_UNAVAILABLE",
                "Database temporarily unavailable."
            );
        }

        return sendError(
            res,
            req,
            500,
            "INTERNAL_ERROR",
            "Unable to retrieve document."
        );
    }
};


// ==========================================
// GET DOCUMENT PAGES
// GET /api/v1/documents/:id/pages
// ==========================================

const getDocumentPages = async (req, res) => {

    try {

        const document = await findOwnedDocument(req);

        if (!document) {

            return sendError(
                res,
                req,
                404,
                "RESOURCE_NOT_FOUND",
                "Document not found."
            );
        }

        const pagination = getPagination(req);

        if (!pagination) {

            return sendError(
                res,
                req,
                400,
                "INVALID_REQUEST",
                "Invalid pagination parameters."
            );
        }

        if (
            document.pageCount === 0 ||
            document.status === "failed"
        ) {

            return sendError(
                res,
                req,
                409,
                "DOCUMENT_NOT_READY",
                "Extracted pages are unavailable."
            );
        }

        const pages = await Page.find({
            documentId: document._id
        })
            .select(
                "pageNumber extractedText " +
                "extractionStatus requiresOCR"
            )
            .sort({
                pageNumber: 1
            })
            .skip(pagination.skip)
            .limit(pagination.limit)
            .lean();

        return res.status(200).json({
            success: true,
            documentId: document._id,
            totalPages: document.pageCount,
            page: pagination.page,
            limit: pagination.limit,
            pages
        });

    } catch (error) {

        if (isDatabaseUnavailable(error)) {

            return sendError(
                res,
                req,
                503,
                "DATABASE_UNAVAILABLE",
                "Database temporarily unavailable."
            );
        }

        return sendError(
            res,
            req,
            500,
            "INTERNAL_ERROR",
            "Unable to retrieve pages."
        );
    }
};


// ==========================================
// DELETE DOCUMENT
// DELETE /api/v1/documents/:id
// ==========================================

const deleteDocument = async (req, res) => {

    try {

        const documentId = req.params.id;
        const ownerId = req.user.id;

        // Validate document ID
        if (!mongoose.isObjectIdOrHexString(documentId)) {

            return sendError(
                res,
                req,
                404,
                "RESOURCE_NOT_FOUND",
                "Document not found."
            );
        }

        // Verify ownership and mark document as deleted
        const document = await Document.findOneAndUpdate(
            {
                _id: documentId,
                ownerId
            },
            {
                $set: {
                    deletedAt: new Date()
                }
            },
            {
                new: true
            }
        ).select("+storageKey");

        if (!document) {

            return sendError(
                res,
                req,
                404,
                "RESOURCE_NOT_FOUND",
                "Document not found."
            );
        }

        // Delete associated AI results
        await deleteDocumentResults(
            document._id,
            ownerId
        );

        // Delete associated chunks
        await Chunk.deleteMany({
            documentId: document._id
        });

        // Delete associated pages
        await Page.deleteMany({
            documentId: document._id
        });

        // Delete original PDF from private storage
        await deleteDocumentFile(
            document.storageKey
        );

        // Delete document metadata
        await Document.deleteOne({
            _id: document._id,
            ownerId
        });

        return res.status(200).json({
            success: true,
            message: "Document deleted successfully.",
            documentId: document._id
        });

    } catch (error) {

        console.error("Document deletion failed", {
            requestId: req.requestId,
            errorType: error.name
        });

        if (isDatabaseUnavailable(error)) {

            return sendError(
                res,
                req,
                503,
                "DATABASE_UNAVAILABLE",
                "Database temporarily unavailable."
            );
        }

        return sendError(
            res,
            req,
            500,
            "INTERNAL_ERROR",
            "Unable to complete document deletion."
        );
    }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
    uploadDocument,
    getDocuments,
    getDocumentById,
    getDocumentPages,
    deleteDocument
};