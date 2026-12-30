const mongoose = require("mongoose");

const {
    getDocumentSections
} = require("../services/sectionService");

const getSections = async (req, res) => {

    const requestId = req.requestId;

    try {

        const documentId = req.params.id;
        const ownerId = req.user.id;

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

        const result = await getDocumentSections(
            documentId,
            ownerId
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

        if (error.message === "Authentication required") {
            return res.status(401).json({
                error: {
                    code: "AUTH_REQUIRED",
                    message: "Authentication required.",
                    request_id: requestId,
                    retryable: false
                }
            });
        }

        console.error("Section detection failed", {
            requestId,
            errorType: error.name
        });

        return res.status(500).json({
            error: {
                code: "INTERNAL_ERROR",
                message: "Unable to retrieve document sections.",
                request_id: requestId,
                retryable: true
            }
        });
    }
};

module.exports = {
    getSections
};