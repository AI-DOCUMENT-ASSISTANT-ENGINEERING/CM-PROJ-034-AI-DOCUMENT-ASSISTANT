const Document = require("../models/Document");
const Chunk = require("../models/Chunk");

const {
    generateEmbedding,
    EMBEDDING_DIMENSIONS
} = require("./embeddingService");

// Calculate similarity between two vectors
const cosineSimilarity = (vectorA, vectorB) => {

    if (
        !Array.isArray(vectorA) ||
        !Array.isArray(vectorB) ||
        vectorA.length !== vectorB.length ||
        vectorA.length === 0
    ) {
        throw new Error("Invalid embedding vectors");
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {

        if (
            !Number.isFinite(vectorA[i]) ||
            !Number.isFinite(vectorB[i])
        ) {
            throw new Error("Invalid vector value");
        }

        dotProduct += vectorA[i] * vectorB[i];

        magnitudeA += vectorA[i] * vectorA[i];

        magnitudeB += vectorB[i] * vectorB[i];
    }

    const denominator =
        Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);

    if (denominator === 0) {
        return 0;
    }

    return dotProduct / denominator;
};

// Retrieve relevant document chunks
const retrieveRelevantChunks = async (
    documentId,
    ownerId,
    question,
    topK = 3
) => {

    if (
        typeof question !== "string" ||
        !question.trim() ||
        question.length > 500
    ) {
        throw new Error("Invalid question");
    }

    if (!ownerId) {
        throw new Error("Authentication required");
    }

    if (
        !Number.isInteger(topK) ||
        topK < 1 ||
        topK > 10
    ) {
        throw new Error("Invalid retrieval limit");
    }

    // Verify document ownership
    const document = await Document.findOne({
        _id: documentId,
        ownerId,
        deletedAt: null
    }).lean();

    if (!document) {
        throw new Error("Document not found");
    }

    if (document.status !== "ready") {
        throw new Error("Document is not ready");
    }

    // Convert question into an embedding
    const questionEmbedding = await generateEmbedding(
        question
    );

    // Retrieve stored embeddings from MongoDB
    const chunks = await Chunk.find({
        documentId: document._id
    })
        .select("+embedding")
        .lean();

    if (chunks.length === 0) {
        throw new Error("No indexed chunks found");
    }

    // Compare question against document chunks
    const results = chunks.map((chunk) => {

        if (
            !Array.isArray(chunk.embedding) ||
            chunk.embedding.length !== EMBEDDING_DIMENSIONS
        ) {
            throw new Error("Missing or invalid embedding");
        }

        const similarity = cosineSimilarity(
            questionEmbedding,
            chunk.embedding
        );

        return {
            chunkId: chunk._id,
            pageNumber: chunk.pageNumber,
            text: chunk.text,
            similarity
        };
    });

    // Rank by similarity
    results.sort(
        (a, b) => b.similarity - a.similarity
    );

    return results.slice(0, topK);
};

module.exports = {
    cosineSimilarity,
    retrieveRelevantChunks
};