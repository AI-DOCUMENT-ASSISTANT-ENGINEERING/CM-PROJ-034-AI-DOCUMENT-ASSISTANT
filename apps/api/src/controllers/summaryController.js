const mongoose = require("mongoose");

const {
    generateSummary
} = require("../services/summaryService");

const {
    saveAIResult
} = require("../services/resultService");

const summarizeDocument = async (req, res) => {

    const requestId = req.requestId;

    try {

        const documentId = req.params.id;
        const ownerId = req.user.id;
        const type = req.body?.type ?? "short";

        // Validate document ID
        if (!mongoose.isObjectIdOrHexString(documentId)) {
            return res.status(404).json({
                error: {
                    code: "RESOURCE_NOT_FOUND",
                    message: "Document not found.",
                    request_id: requestId,
                    retryable: false
                }
            });
        }

        // Validate summary type
        const allowedTypes = [
            "short",
            "detailed",
            "bullets"
        ];

        if (!allowedTypes.includes(type)) {
            return res.status(400).json({
                error: {
                    code: "INVALID_SUMMARY_TYPE",
                    message:
                        "Choose short, detailed or bullets.",
                    request_id: requestId,
                    retryable: false
                }
            });
        }

        // Generate AI summary
        const result = await generateSummary(
            documentId,
            ownerId,
            type
        );

        // Save generated summary to MongoDB
        const savedResult = await saveAIResult({
            documentId,
            ownerId,
            resultType: "summary",
            summaryType: type,
            result
        });

        return res.status(200).json({
            success: true,
            ...result,
            resultId: savedResult._id.toString(),
            createdAt: savedResult.createdAt
        });

    } catch (error) {

        const errors = new Map([

            [
                "Document not found",
                {
                    status: 404,
                    code: "RESOURCE_NOT_FOUND",
                    message: "Document not found.",
                    retryable: false
                }
            ],

            [
                "Document is not ready",
                {
                    status: 409,
                    code: "DOCUMENT_NOT_READY",
                    message: "Document is not ready.",
                    retryable: true
                }
            ],

            [
                "No searchable text found",
                {
                    status: 422,
                    code: "NO_EXTRACTED_TEXT",
                    message: "No readable text found.",
                    retryable: false
                }
            ],

            [
                "Document exceeds summary limit",
                {
                    status: 422,
                    code: "SUMMARY_LIMIT_EXCEEDED",
                    message:
                        "Document exceeds the current summary limit.",
                    retryable: false
                }
            ],

            [
                "Invalid summary citation",
                {
                    status: 502,
                    code: "OUTPUT_VALIDATION_FAILED",
                    message: "Unable to verify summary citations.",
                    retryable: true
                }
            ],

            [
                "Invalid summary response",
                {
                    status: 502,
                    code: "OUTPUT_VALIDATION_FAILED",
                    message: "Unable to validate the summary.",
                    retryable: true
                }
            ]
        ]);

        const knownError = errors.get(error.message);

        if (knownError) {

            return res.status(knownError.status).json({
                error: {
                    code: knownError.code,
                    message: knownError.message,
                    request_id: requestId,
                    retryable: knownError.retryable
                }
            });
        }

        // Handle database connectivity errors
        if (
            error.name === "MongoServerSelectionError" ||
            error.name === "MongooseServerSelectionError" ||
            error.name === "MongoNetworkError" ||
            error.name === "MongoNetworkTimeoutError"
        ) {
            return res.status(503).json({
                error: {
                    code: "DATABASE_UNAVAILABLE",
                    message:
                        "Database temporarily unavailable.",
                    request_id: requestId,
                    retryable: true
                }
            });
        }

        // Handle AI rate limits
        if (error.status === 429) {
            return res.status(429).json({
                error: {
                    code: "RATE_LIMITED",
                    message: "Please try again later.",
                    request_id: requestId,
                    retryable: true
                }
            });
        }

        // Handle AI provider errors
        if (
            error.status === 401 ||
            error.status === 403 ||
            error.status >= 500 ||
            error.message === "AI service unavailable" ||
            error.name === "APIConnectionError" ||
            error.name === "APIConnectionTimeoutError"
        ) {
            return res.status(503).json({
                error: {
                    code: "AI_PROVIDER_UNAVAILABLE",
                    message: "AI service is unavailable.",
                    request_id: requestId,
                    retryable: true
                }
            });
        }

        console.error("Summary generation failed", {
            requestId,
            errorType: error.name
        });

        return res.status(500).json({
            error: {
                code: "INTERNAL_ERROR",
                message: "Unable to generate summary.",
                request_id: requestId,
                retryable: true
            }
        });
    }
};

module.exports = {
    summarizeDocument
};