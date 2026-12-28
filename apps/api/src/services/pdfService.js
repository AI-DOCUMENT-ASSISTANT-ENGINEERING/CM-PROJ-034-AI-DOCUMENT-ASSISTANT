const extractPDF = async (buffer) => {
    const pdfjs = await import(
        "pdfjs-dist/legacy/build/pdf.mjs"
    );

    const pdf = await pdfjs.getDocument({
        data: new Uint8Array(buffer),
        isEvalSupported: false
    }).promise;

    try {
        const pages = [];

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();

            const text = content.items
                .map(item => item.str || "")
                .join(" ")
                .trim();

            pages.push({
                pageNumber: i,
                text: text
            });
        }

        return {
            totalPages: pdf.numPages,
            pages: pages
        };
    } finally {
        await pdf.destroy();
    }
};

module.exports = { extractPDF };