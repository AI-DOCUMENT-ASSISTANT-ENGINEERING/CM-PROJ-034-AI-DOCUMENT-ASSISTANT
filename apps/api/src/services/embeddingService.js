const MODEL_NAME = "Xenova/all-MiniLM-L6-v2";
const EMBEDDING_DIMENSIONS = 384;

let modelPromise = null;

// Load the model once and reuse it
const getEmbeddingModel = async () => {
    if (!modelPromise) {
        modelPromise = (async () => {
            console.log("Loading MiniLM embedding model...");

            const { pipeline } = await import(
                "@huggingface/transformers"
            );

            const model = await pipeline(
                "feature-extraction",
                MODEL_NAME,
                {
                    dtype: "q8",
                    device: "cpu"
                }
            );

            console.log("Embedding model loaded successfully");

            return model;
        })().catch((error) => {
            modelPromise = null;
            throw error;
        });
    }

    return modelPromise;
};

// Generate embedding for a single text
const generateEmbedding = async (text) => {
    if (
        typeof text !== "string" ||
        text.trim().length === 0
    ) {
        throw new Error("Valid text is required");
    }

    const model = await getEmbeddingModel();

    const output = await model(text.trim(), {
        pooling: "mean",
        normalize: true
    });

    const embedding = Array.from(output.data);

    if (
        embedding.length !== EMBEDDING_DIMENSIONS ||
        !embedding.every(Number.isFinite)
    ) {
        throw new Error("Invalid embedding generated");
    }

    return embedding;
};

// Generate embeddings for multiple chunks
const generateChunkEmbeddings = async (chunks) => {
    if (!Array.isArray(chunks)) {
        throw new Error("Chunks must be an array");
    }

    const embeddedChunks = [];

    for (const chunk of chunks) {
        const embedding = await generateEmbedding(
            chunk.text
        );

        embeddedChunks.push({
            ...chunk,
            embedding
        });
    }

    return embeddedChunks;
};

module.exports = {
    generateEmbedding,
    generateChunkEmbeddings,
    EMBEDDING_DIMENSIONS,
    MODEL_NAME
};