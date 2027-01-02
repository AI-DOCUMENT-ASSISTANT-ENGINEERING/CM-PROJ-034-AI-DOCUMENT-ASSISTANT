const DEFAULT_CHUNK_SIZE = 1000;
const DEFAULT_CHUNK_OVERLAP = 150;

const chunkText = (
    text,
    chunkSize = DEFAULT_CHUNK_SIZE,
    overlap = DEFAULT_CHUNK_OVERLAP
) => {
    if (
        !Number.isInteger(chunkSize) ||
        !Number.isInteger(overlap) ||
        chunkSize <= 0 ||
        overlap < 0 ||
        overlap >= chunkSize
    ) {
        throw new Error("Invalid chunk configuration");
    }

    if (typeof text !== "string") {
        throw new TypeError("Text must be a string");
    }

    if (!text.trim()) {
        return [];
    }

    const chunks = [];
    let start = 0;

    while (start < text.length) {
        const end = Math.min(
            start + chunkSize,
            text.length
        );

        const content = text.slice(start, end);

        if (content.trim()) {
            chunks.push({
                chunkIndex: chunks.length,
                text: content,
                startOffset: start,
                endOffset: end
            });
        }

        if (end === text.length) {
            break;
        }

        start = end - overlap;
    }

    return chunks;
};

const createDocumentChunks = (
    documentId,
    pages,
    chunkSize = DEFAULT_CHUNK_SIZE,
    overlap = DEFAULT_CHUNK_OVERLAP
) => {
    return pages.flatMap((page) => {
        const chunks = chunkText(
            page.extractedText,
            chunkSize,
            overlap
        );

        return chunks.map((chunk) => ({
            documentId,
            pageId: page._id,
            pageNumber: page.pageNumber,
            ...chunk
        }));
    });
};

module.exports = {
    chunkText,
    createDocumentChunks
};