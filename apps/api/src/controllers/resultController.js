const {
    getAIResult,
    getDocumentResults
} = require("../services/resultService");

// Common error handler
const handleResultError = (error, req, res) => {

    const errors = new Map([

        [
            "Authentication required",
            [401, "AUTH_REQUIRED",
                "Authentication required.", false]
        ],

        [
            "Document not found",
            [404, "RESOURCE_NOT_FOUND",
                "Document not found.", false]
        ],

        [
            "Result not found",
            [404, "RESOURCE_NOT_FOUND",
                "Result not found.", false]
        ],

        [
            "Invalid pagination",
            [400, "INVALID_REQUEST",
                "Invalid pagination parameters.", false]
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
                request_id: req.requestId,
                retryable
            }
        });
    }

    if (
        error.name === "MongoServerSelectionError" ||
        error.name === "MongooseServerSelectionError" ||
        error.name === "MongoNetworkError" ||
        error.name === "MongoNetworkTimeoutError"
    ) {
        return res.status(503).json({
            error: {
                code: "DATABASE_UNAVAILABLE",
                message: "Database temporarily unavailable.",
                request_id: req.requestId,
                retryable: true
            }
        });
    }

    console.error("Result retrieval failed", {
        requestId: req.requestId,
        errorType: error.name
    });

    return res.status(500).json({
        error: {
            code: "INTERNAL_ERROR",
            message: "Unable to retrieve AI results.",
            request_id: req.requestId,
            retryable: true
        }
    });
};


// Retrieve document AI history
const getResultHistory = async (req, res) => {

    try {

        const documentId = req.params.id;
        const ownerId = req.user.id;

        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 20);

        const history = await getDocumentResults(
            documentId,
            ownerId,
            page,
            limit
        );

        return res.status(200).json({
            success: true,
            documentId,
            total: history.total,
            page: history.page,
            limit: history.limit,
            results: history.results.map(item => ({
                resultId: item._id.toString(),
                resultType: item.resultType,
                question: item.question,
                summaryType: item.summaryType,
                requestedFields: item.requestedFields,
                createdAt: item.createdAt
            }))
        });

    } catch (error) {

        return handleResultError(error, req, res);
    }
};


// Retrieve individual saved result
const getResultById = async (req, res) => {

    try {

        const resultId = req.params.id;
        const ownerId = req.user.id;

        const savedResult = await getAIResult(
            resultId,
            ownerId
        );

        return res.status(200).json({
            success: true,
            resultId: savedResult._id.toString(),
            documentId: savedResult.documentId.toString(),
            resultType: savedResult.resultType,
            question: savedResult.question,
            summaryType: savedResult.summaryType,
            requestedFields: savedResult.requestedFields,
            result: savedResult.result,
            createdAt: savedResult.createdAt
        });

    } catch (error) {

        return handleResultError(error, req, res);
    }
};


module.exports = {
    getResultHistory,
    getResultById
};