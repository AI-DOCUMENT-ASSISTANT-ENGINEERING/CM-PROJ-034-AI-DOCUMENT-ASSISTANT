const mongoose = require("mongoose");

const {
    extractInformation
} = require("../services/extractionService");

const {
    saveAIResult
} = require("../services/resultService");

const extractFields = async (req, res) => {

    const requestId = req.requestId;

    try {

        const documentId = req.params.id;
        const ownerId = req.user.id;
        const fields = req.body?.fields;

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

        // Extract requested information
        const result = await extractInformation(
            documentId,
            ownerId,
            fields
        );

        // Save extracted information to MongoDB
        const savedResult = await saveAIResult({
            documentId,
            ownerId,
            resultType: "extraction",
            requestedFields: result.fields.map(
                item => item.field
            ),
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
                "Invalid fields",
                [
                    400,
                    "INVALID_FIELDS",
                    "Provide 1 to 10 valid field names.",
                    false
                ]
            ],

            [
                "Duplicate fields",
                [
                    400,
                    "DUPLICATE_FIELDS",
                    "Duplicate fields are not allowed.",
                    false
                ]
            ],

            [
                "Authentication required",
                [
                    401,
                    "AUTH_REQUIRED",
                    "Authentication required.",
                    false
                ]
            ],

            [
                "Document not found",
                [
                    404,
                    "RESOURCE_NOT_FOUND",
                    "Document not found.",
                    false
                ]
            ],

            [
                "Document is not ready",
                [
                    409,
                    "DOCUMENT_NOT_READY",
                    "Document is not ready.",
                    true
                ]
            ],

            [
                "No searchable text found",
                [
                    422,
                    "NO_EXTRACTED_TEXT",
                    "No readable text found.",
                    false
                ]
            ],

            [
                "Document exceeds extraction limit",
                [
                    422,
                    "EXTRACTION_LIMIT_EXCEEDED",
                    "Document exceeds the current extraction limit.",
                    false
                ]
            ],

            [
                "Invalid extraction citation",
                [
                    502,
                    "OUTPUT_VALIDATION_FAILED",
                    "Unable to verify extracted information.",
                    true
                ]
            ],

            [
                "Invalid extraction response",
                [
                    502,
                    "OUTPUT_VALIDATION_FAILED",
                    "Unable to validate extraction response.",
                    true
                ]
            ]
        ]);

        const knownError = errors.get(error.message);

        if (knownError) {

            const [
                status,
                code,
                message,
                retryable
            ] = knownError;

            return res.status(status).json({
                error: {
                    code,
                    message,
                    request_id: requestId,
                    retryable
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
                    message: "AI service unavailable.",
                    request_id: requestId,
                    retryable: true
                }
            });
        }

        console.error("Information extraction failed", {
            requestId,
            errorType: error.name
        });

        return res.status(500).json({
            error: {
                code: "INTERNAL_ERROR",
                message: "Unable to extract information.",
                request_id: requestId,
                retryable: true
            }
        });
    }
};

module.exports = {
    extractFields
};