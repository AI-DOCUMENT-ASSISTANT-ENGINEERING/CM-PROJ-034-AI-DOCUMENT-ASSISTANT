const Document = require("../models/Document");
const Page = require("../models/Page");

// Detect document headings
const detectHeading = (line) => {

    if (typeof line !== "string") {
        return null;
    }

    const text = line.trim();

    if (text.length < 3 || text.length > 120) {
        return null;
    }

    // Avoid ordinary sentences
    if (/[.!?;]$/.test(text)) {
        return null;
    }

    // Chapter and section headings
    const chapterPattern =
        /^(chapter|section|part)\s+(\d+|[IVXLCDM]+)(?:\s*[:.-]\s*|\s+)(.+)$/i;

    if (chapterPattern.test(text)) {
        return {
            title: text,
            level: 1
        };
    }

    // Numbered headings
    const numberedPattern =
        /^(\d+(?:\.\d+)*)(?:[.)])?\s+([A-Za-z].*)$/;

    const numberedMatch = text.match(numberedPattern);

    if (numberedMatch) {

        const level = numberedMatch[1]
            .split(".").length;

        return {
            title: text,
            level
        };
    }

    // Uppercase headings
    const uppercasePattern =
        /^[A-Z][A-Z0-9\s&(),:/-]*$/;

    if (
        uppercasePattern.test(text) &&
        /[A-Z]{2}/.test(text) &&
        text.split(/\s+/).length <= 12
    ) {
        return {
            title: text,
            level: 1
        };
    }

    // Title-case headings
    const words = text.split(/\s+/);

    const smallWords = [
        "and", "of", "the", "in",
        "for", "to", "on", "with"
    ];

    if (
        words.length >= 2 &&
        words.length <= 8 &&
        /^[A-Z]/.test(words[0]) &&
        words.every(word =>
            /^[A-Z][A-Za-z-]*$/.test(word) ||
            smallWords.includes(word)
        )
    ) {
        return {
            title: text,
            level: 1
        };
    }

    return null;
};

// Build sections from extracted pages
const buildSections = async (pages) => {

    const sections = [];
    const activeSections = [];

    let lastContentPage = 0;

    for await (const page of pages) {

        const lines = (page.extractedText || "")
            .split(/\r?\n/);

        for (const line of lines) {

            if (!line.trim()) {
                continue;
            }

            const heading = detectHeading(line);

            if (heading) {

                // Close previous sections of equal
                // or lower hierarchy
                while (
                    activeSections.length > 0 &&
                    activeSections[
                        activeSections.length - 1
                    ].level >= heading.level
                ) {
                    const previous = activeSections.pop();

                    previous.endPage = Math.max(
                        previous.startPage,
                        lastContentPage
                    );
                }

                const section = {
                    title: heading.title,
                    level: heading.level,
                    startPage: page.pageNumber,
                    endPage: page.pageNumber
                };

                sections.push(section);
                activeSections.push(section);
            }

            lastContentPage = page.pageNumber;
        }
    }

    // Close remaining sections
    for (const section of activeSections) {
        section.endPage = Math.max(
            section.startPage,
            lastContentPage
        );
    }

    return sections;
};

// Retrieve sections for an authorized document
const getDocumentSections = async (
    documentId,
    ownerId
) => {

    if (!ownerId) {
        throw new Error("Authentication required");
    }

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

    const pages = Page.find({
        documentId: document._id
    })
        .sort({ pageNumber: 1 })
        .select("pageNumber extractedText")
        .lean()
        .cursor();

    const sections = await buildSections(pages);

    return {
        documentId: document._id.toString(),
        totalPages: document.pageCount,
        totalSections: sections.length,
        requiresOCR: Boolean(document.requiresOCR),
        sections
    };
};

module.exports = {
    detectHeading,
    buildSections,
    getDocumentSections
};