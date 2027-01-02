const mongoose = require("mongoose");

const {
    searchDocument
} = require("../services/searchService");

const searchDocumentText = async (req, res) => {

    const requestId = req.requestId;

    try {

        const documentId = req.params.id;
        const ownerId = req.user.id;
        const query = req.query.q;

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

        // Validate search query
        if (
            typeof query !== "string" ||
            !query.trim() ||
            query.length > 100
        ) {
            return res.status(400).json({
                error: {
                    code: "INVALID_SEARCH_QUERY",
                    message:
                        "Enter a search query between 1 and 100 characters.",
                    request_id: requestId,
                    retryable: false
                }
            });
        }

        const result = await searchDocument(
            documentId,
            ownerId,
            query
        );

        return res.status(200).json({
            success: true,
            ...result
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
                    message: "Document is not ready.",
                    request_id: requestId,
                    retryable: true
                }
            });
        }

        console.error("Document search failed", {
            requestId,
            errorType: error.name
        });

        return res.status(500).json({
            error: {
                code: "INTERNAL_ERROR",
                message: "Unable to search document.",
                request_id: requestId,
                retryable: true
            }
        });
    }
};

module.exports = {
    searchDocumentText
};