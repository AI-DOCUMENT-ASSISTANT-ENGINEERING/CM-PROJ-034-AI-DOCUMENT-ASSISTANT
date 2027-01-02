const mongoose = require("mongoose");

const Document = require("../models/Document");
const Page = require("../models/Page");
const Chunk = require("../models/Chunk");

const {
    createDocumentChunks
} = require("./chunkService");

const {
    generateChunkEmbeddings
} = require("./embeddingService");

const indexDocument = async (documentId) => {

    // Retrieve all extracted pages
    const pages = await Page.find({
        documentId
    })
        .sort({ pageNumber: 1 })
        .lean();

    if (pages.length === 0) {
        throw new Error("No document pages found");
    }

    // Create text chunks
    const chunks = createDocumentChunks(
        documentId,
        pages
    );

    if (chunks.length === 0) {
        throw new Error("No searchable text found");
    }

    // Generate vector embeddings
    const embeddedChunks = await generateChunkEmbeddings(
        chunks
    );

    // Save chunks and update document status together
    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {

            const document = await Document.findOne({
                _id: documentId,
                deletedAt: null
            }).session(session);

            if (!document) {
                throw new Error("Document not found");
            }

            // Remove previous chunks during re-indexing
            await Chunk.deleteMany(
                { documentId },
                { session }
            );

            // Store chunks with embeddings
            await Chunk.insertMany(
                embeddedChunks,
                { session }
            );

            // Document is ready for semantic search
            document.status = "ready";
            document.failureCode = null;

            await document.save({ session });
        });

    } finally {
        await session.endSession();
    }

    return {
        documentId,
        totalPages: pages.length,
        totalChunks: embeddedChunks.length,
        totalEmbeddings: embeddedChunks.length,
        status: "ready"
    };
};

module.exports = {
    indexDocument
};