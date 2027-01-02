const path = require("node:path");

const extractPDF = async (buffer) => {

    const pdfjs = await import(
        "pdfjs-dist/legacy/build/pdf.mjs"
    );

    const fontPath = path.join(
        path.dirname(require.resolve("pdfjs-dist/package.json")),
        "standard_fonts"
    ).replace(/\\/g, "/") + "/";

    const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        standardFontDataUrl: fontPath,
        isEvalSupported: false
    });

    try {
        const pdf = await loadingTask.promise;
        const pages = [];

        for (let i = 1; i <= pdf.numPages; i++) {

            const page = await pdf.getPage(i);
            const content = await page.getTextContent();

            const text = content.items
                .map(item => {
                    if (typeof item.str !== "string") {
                        return "";
                    }

                    return item.str +
                        (item.hasEOL ? "\n" : " ");
                })
                .join("")
                .trim();

            pages.push({
                pageNumber: i,
                text: text,
                requiresOCR: text.length === 0
            });

            page.cleanup();
        }

        return {
            totalPages: pdf.numPages,
            pages: pages,
            requiresOCR: pages.some(
                page => page.requiresOCR
            )
        };

    } finally {
        await loadingTask.destroy();
    }
};

module.exports = { extractPDF };