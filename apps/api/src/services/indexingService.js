const Page = require("../models/Page");
const Chunk = require("../models/Chunk");

const {
    createDocumentChunks
} = require("./chunkService");

const indexDocument = async (documentId) => {
    const pages = await Page.find({
        documentId
    })
        .sort({ pageNumber: 1 })
        .lean();

    if (pages.length === 0) {
        throw new Error("No document pages found");
    }

    const chunks = createDocumentChunks(
        documentId,
        pages
    );

    if (chunks.length === 0) {
        throw new Error("No searchable text found");
    }

    // Replace previous chunks when re-indexing.
    await Chunk.deleteMany({ documentId });

    try {
        await Chunk.insertMany(chunks);
    } catch (error) {
        await Chunk.deleteMany({ documentId });
        throw error;
    }

    return {
        documentId,
        totalPages: pages.length,
        totalChunks: chunks.length
    };
};

module.exports = {
    indexDocument
};