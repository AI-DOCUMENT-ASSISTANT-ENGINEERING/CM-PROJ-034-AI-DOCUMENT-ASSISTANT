const mongoose = require("mongoose");

const AIResult = require("../models/AIResult");
const Document = require("../models/Document");

// Verify document ownership
const verifyDocumentOwnership = async (
    documentId,
    ownerId
) => {

    if (!ownerId) {
        throw new Error("Authentication required");
    }

    if (!mongoose.isObjectIdOrHexString(documentId)) {
        throw new Error("Document not found");
    }

    const document = await Document.findOne({
        _id: documentId,
        ownerId,
        deletedAt: null
    })
        .select("_id status")
        .lean();

    if (!document) {
        throw new Error("Document not found");
    }

    return document;
};

// Save AI-generated result
const saveAIResult = async ({
    documentId,
    ownerId,
    resultType,
    question = null,
    summaryType = null,
    requestedFields,
    result
}) => {

    if (!ownerId) {
        throw new Error("Authentication required");
    }

    if (!mongoose.isObjectIdOrHexString(documentId)) {
        throw new Error("Document not found");
    }

    const allowedTypes = [
        "question",
        "summary",
        "extraction"
    ];

    if (!allowedTypes.includes(resultType)) {
        throw new Error("Invalid result type");
    }

    if (
        !result ||
        typeof result !== "object" ||
        Array.isArray(result)
    ) {
        throw new Error("Invalid AI result");
    }

    const session = await mongoose.startSession();

    let savedResult;

    try {

        await session.withTransaction(async () => {

            // Verify ownership and coordinate with deletion
            const document = await Document.findOneAndUpdate(
                {
                    _id: documentId,
                    ownerId,
                    deletedAt: null,
                    status: "ready"
                },
                {
                    $inc: { __v: 1 }
                },
                {
                    session,
                    new: true,
                    timestamps: false
                }
            );

            if (!document) {

                const existing = await Document.findOne({
                    _id: documentId,
                    ownerId,
                    deletedAt: null
                }).session(session);

                if (!existing) {
                    throw new Error("Document not found");
                }

                throw new Error("Document is not ready");
            }

            // Store generated result
            const created = await AIResult.create(
                [
                    {
                        documentId: document._id,
                        ownerId,
                        resultType,
                        question,
                        summaryType,
                        requestedFields,
                        result,
                        modelName:
                            process.env.AI_MODEL ||
                            "openai/gpt-oss-20b"
                    }
                ],
                { session }
            );

            savedResult = created[0];
        });

        return savedResult;

    } finally {

        await session.endSession();
    }
};

// Retrieve a single AI result
const getAIResult = async (
    resultId,
    ownerId
) => {

    if (!ownerId) {
        throw new Error("Authentication required");
    }

    if (!mongoose.isObjectIdOrHexString(resultId)) {
        throw new Error("Result not found");
    }

    const result = await AIResult.findOne({
        _id: resultId,
        ownerId
    })
        .select("-ownerId -__v")
        .lean();

    if (!result) {
        throw new Error("Result not found");
    }

    await verifyDocumentOwnership(
        result.documentId,
        ownerId
    );

    return result;
};

// Retrieve document result history
const getDocumentResults = async (
    documentId,
    ownerId,
    page = 1,
    limit = 20
) => {

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        page > 10000 ||
        limit < 1 ||
        limit > 50
    ) {
        throw new Error("Invalid pagination");
    }

    const document = await verifyDocumentOwnership(
        documentId,
        ownerId
    );

    const filter = {
        documentId: document._id,
        ownerId
    };

    const results = await AIResult.find(filter)
        .select(
            "resultType question summaryType " +
            "requestedFields createdAt"
        )
        .sort({
            createdAt: -1,
            _id: -1
        })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

    const total = await AIResult.countDocuments(filter);

    return {
        total,
        page,
        limit,
        results
    };
};

// Remove AI results during document deletion
const deleteDocumentResults = async (
    documentId,
    ownerId
) => {

    if (
        !ownerId ||
        !mongoose.isObjectIdOrHexString(documentId)
    ) {
        throw new Error("Invalid ownership information");
    }

    return AIResult.deleteMany({
        documentId,
        ownerId
    });
};

module.exports = {
    saveAIResult,
    getAIResult,
    getDocumentResults,
    deleteDocumentResults
};