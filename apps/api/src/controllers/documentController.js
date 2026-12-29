const Document = require("../models/Document");
const Page = require("../models/Page");

const { extractPDF } = require("../services/pdfService");

const {
    saveDocument,
    deleteDocumentFile
} = require("../services/storageService");

const uploadDocument = async (req, res) => {

    let document;
    let storedFile;
    let stage = "storage";

    try {
        if (!req.file) {
            return res.status(400).json({
                error: {
                    code: "INVALID_FILE",
                    message: "Please upload a PDF file.",
                    request_id: req.requestId,
                    retryable: false
                }
            });
        }

        const file = req.file;

        if (
            file.mimetype !== "application/pdf" ||
            file.buffer.subarray(0, 5).toString() !== "%PDF-"
        ) {
            return res.status(400).json({
                error: {
                    code: "INVALID_FILE",
                    message: "Only PDF files are supported.",
                    request_id: req.requestId,
                    retryable: false
                }
            });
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

        // Extract PDF contents
        stage = "parsing";

        const result = await extractPDF(file.buffer);

        // Prepare individual page records
        const pages = result.pages.map(page => ({
            documentId: document._id,
            pageNumber: page.pageNumber,
            extractedText: page.text,
            extractionStatus: page.requiresOCR
                ? "needs_review"
                : "extracted",
            requiresOCR: page.requiresOCR
        }));

        // Store pages in MongoDB
        stage = "database";

        await Page.insertMany(pages);

        // Update document metadata
        document.pageCount = result.totalPages;
        document.requiresOCR = result.requiresOCR;

        await document.save();

        return res.status(201).json({
            success: true,
            message: "Document uploaded and text extracted.",
            document: {
                id: document._id,
                fileName: document.originalFilename,
                totalPages: document.pageCount,
                requiresOCR: document.requiresOCR,
                status: document.status
            }
        });

    } catch (error) {

        const failureCode =
            stage === "parsing" ? "PARSE_FAILED" :
            stage === "storage" ? "STORAGE_UNAVAILABLE" :
            "INTERNAL_ERROR";

        console.error("Upload failed:", req.requestId, failureCode);

        try {
            if (document) {
                await Document.findByIdAndUpdate(document._id, {
                    status: "failed",
                    failureCode
                });

                await Page.deleteMany({
                    documentId: document._id
                });
            } else if (storedFile) {
                await deleteDocumentFile(storedFile.storageKey);
            }
        } catch {
            console.error("Cleanup failed:", req.requestId);
        }

        return res.status(stage === "parsing" ? 422 : 500).json({
            error: {
                code: failureCode,
                message: "Unable to process the document.",
                request_id: req.requestId,
                retryable: stage !== "parsing"
            }
        });
    }
};

const mongoose = require("mongoose");

// Common error response
const sendError = (res, req, status, code, message) => {
    return res.status(status).json({
        error: {
            code,
            message,
            request_id: req.requestId,
            retryable: status >= 500
        }
    });
};

// Bounded pagination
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

// Get all documents belonging to the current user
const getDocuments = async (req, res) => {
    try {
        const pagination = getPagination(req);

        if (!pagination) {
            return sendError(
                res, req, 400,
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
                "originalFilename byteSize pageCount status " +
                "requiresOCR createdAt updatedAt"
            )
            .sort({ createdAt: -1, _id: -1 })
            .skip(pagination.skip)
            .limit(pagination.limit)
            .lean();

        const total = await Document.countDocuments(filter);

        return res.status(200).json({
            success: true,
            total,
            page: pagination.page,
            limit: pagination.limit,
            documents
        });

    } catch (error) {
        return sendError(
            res, req, 500,
            "INTERNAL_ERROR",
            "Unable to retrieve documents."
        );
    }
};

// Find a document belonging to the current user
const findOwnedDocument = async (req) => {

    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return null;
    }

    return Document.findOne({
        _id: req.params.id,
        ownerId: req.user.id,
        deletedAt: null
    }).select(
        "originalFilename mediaType byteSize pageCount " +
        "status requiresOCR failureCode createdAt updatedAt"
    ).lean();
};

// Get individual document details
const getDocumentById = async (req, res) => {
    try {
        const document = await findOwnedDocument(req);

        if (!document) {
            return sendError(
                res, req, 404,
                "RESOURCE_NOT_FOUND",
                "Document not found."
            );
        }

        return res.status(200).json({
            success: true,
            document
        });

    } catch (error) {
        return sendError(
            res, req, 500,
            "INTERNAL_ERROR",
            "Unable to retrieve document."
        );
    }
};

// Get extracted pages
const getDocumentPages = async (req, res) => {
    try {
        const document = await findOwnedDocument(req);

        if (!document) {
            return sendError(
                res, req, 404,
                "RESOURCE_NOT_FOUND",
                "Document not found."
            );
        }

        const pagination = getPagination(req);

        if (!pagination) {
            return sendError(
                res, req, 400,
                "INVALID_REQUEST",
                "Invalid pagination parameters."
            );
        }

        if (document.pageCount === 0) {
            return sendError(
                res, req, 409,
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
            .sort({ pageNumber: 1 })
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
        return sendError(
            res, req, 500,
            "INTERNAL_ERROR",
            "Unable to retrieve pages."
        );
    }
};

// Delete document and associated pages
const deleteDocument = async (req, res) => {

    try {
        const documentId = req.params.id;

        if (!mongoose.isObjectIdOrHexString(documentId)) {
            return sendError(
                res, req, 404,
                "RESOURCE_NOT_FOUND",
                "Document not found."
            );
        }

        // Verify ownership and hide the document
        const document = await Document.findOneAndUpdate(
            {
                _id: documentId,
                ownerId: req.user.id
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
                res, req, 404,
                "RESOURCE_NOT_FOUND",
                "Document not found."
            );
        }

        // Delete associated pages
        await Page.deleteMany({
            documentId: document._id
        });

        // Delete original PDF
        await deleteDocumentFile(document.storageKey);

        // Delete document metadata
        await Document.deleteOne({
            _id: document._id,
            ownerId: req.user.id
        });

        return res.status(200).json({
            success: true,
            message: "Document deleted successfully.",
            documentId: document._id
        });

    } catch (error) {

        console.error(
            "Document deletion failed:",
            req.requestId
        );

        return sendError(
            res, req, 500,
            "INTERNAL_ERROR",
            "Unable to complete document deletion."
        );
    }
};

module.exports = {
    uploadDocument,
    getDocuments,
    getDocumentById,
    getDocumentPages,
    deleteDocument
};