const mongoose = require("mongoose");
const {
    saveAIResult
} = require("../services/resultService");

// Ask a question about an uploaded document
const askQuestion = async (req, res) => {

    const requestId = req.requestId;

    try {

        const documentId = req.params.id;
        const ownerId = req.user.id;
        const question = req.body?.question;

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

        // Validate question
        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.length > 500
        ) {
            return res.status(400).json({
                error: {
                    code: "INVALID_QUESTION",
                    message:
                        "Enter a question between 1 and 500 characters.",
                    request_id: requestId,
                    retryable: false
                }
            });
        }

        // Check AI configuration
        if (!process.env.AI_API_KEY) {
            return res.status(503).json({
                error: {
                    code: "AI_PROVIDER_UNAVAILABLE",
                    message: "AI service is unavailable.",
                    request_id: requestId,
                    retryable: false
                }
            });
        }

        const {
            askDocument
        } = require("../services/aiService");

        // Generate answer using RAG
        const result = await askDocument(
    documentId,
    ownerId,
    question.trim()
);

// Save AI answer to MongoDB
const savedResult = await saveAIResult({
    documentId,
    ownerId,
    resultType: "question",
    question: question.trim(),
    result
});

return res.status(200).json({
    success: true,
    resultId: savedResult._id.toString(),
    documentId,
    answer: result.answer,
    insufficient_evidence:
        result.insufficient_evidence,
    citations: result.citations,
    createdAt: savedResult.createdAt
});

        return res.status(200).json({
            success: true,
            documentId,
            answer: result.answer,
            insufficient_evidence:
                result.insufficient_evidence,
            citations: result.citations
        });

    } catch (error) {

        if (error.message === "Document not found") {
            return res.status(404).json({
                error: {
                    code: "RESOURCE_NOT_FOUND",
                    message: "Document not found.",
                    request_id: requestId,
                    retryable: false
                }
            });
        }

        if (error.message === "Document is not ready") {
            return res.status(409).json({
                error: {
                    code: "DOCUMENT_NOT_READY",
                    message: "Document is not ready for questions.",
                    request_id: requestId,
                    retryable: true
                }
            });
        }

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

        if (
            error.status === 401 ||
            error.status === 403 ||
            error.status >= 500 ||
            error.name === "APIConnectionError" ||
            error.name === "APIConnectionTimeoutError"
        ) {
            return res.status(503).json({
                error: {
                    code: "AI_PROVIDER_UNAVAILABLE",
                    message: "AI service is temporarily unavailable.",
                    request_id: requestId,
                    retryable: true
                }
            });
        }

        console.error("Question processing failed", {
            requestId,
            errorType: error.name
        });

        return res.status(500).json({
            error: {
                code: "INTERNAL_ERROR",
                message: "Unable to process the question.",
                request_id: requestId,
                retryable: true
            }
        });
    }
};

module.exports = {
    askQuestion
};