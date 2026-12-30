const Document = require("../models/Document");
const Page = require("../models/Page");

const MAX_QUERY_LENGTH = 100;
const MAX_RESULTS = 50;

const searchDocument = async (
    documentId,
    ownerId,
    query
) => {

    // Validate authentication
    if (!ownerId) {
        throw new Error("Authentication required");
    }

    // Validate search query
    if (
        typeof query !== "string" ||
        !query.trim() ||
        query.length > MAX_QUERY_LENGTH
    ) {
        throw new Error("Invalid search query");
    }

    const searchQuery = query.trim();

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

    const results = [];

    let totalMatches = 0;
    let matchedPages = 0;

    // Escape special characters for literal searching
    const escapedQuery = searchQuery.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );

    const pattern = new RegExp(escapedQuery, "gi");

    // Read pages one at a time
    const cursor = Page.find({
        documentId: document._id
    })
        .sort({ pageNumber: 1 })
        .select("pageNumber extractedText")
        .lean()
        .cursor();

    for await (const page of cursor) {

        const text = page.extractedText || "";

        if (!text.trim()) {
            continue;
        }

        let pageMatches = 0;

        pattern.lastIndex = 0;

        let match;

        while ((match = pattern.exec(text)) !== null) {

            totalMatches++;
            pageMatches++;

            if (results.length >= MAX_RESULTS) {
                continue;
            }

            const startOffset = match.index;
            const endOffset =
                startOffset + match[0].length;

            // Include surrounding text
            const snippetStart = Math.max(
                0,
                startOffset - 80
            );

            const snippetEnd = Math.min(
                text.length,
                endOffset + 80
            );

            results.push({
                pageNumber: page.pageNumber,
                matchedText: match[0],
                snippet: text.slice(
                    snippetStart,
                    snippetEnd
                ),
                startOffset,
                endOffset
            });
        }

        if (pageMatches > 0) {
            matchedPages++;
        }
    }

    return {
        documentId: document._id.toString(),
        query: searchQuery,
        totalMatches,
        matchedPages,
        returnedMatches: results.length,
        truncated: totalMatches > MAX_RESULTS,
        results
    };
};

module.exports = {
    searchDocument
};