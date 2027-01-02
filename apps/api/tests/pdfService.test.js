const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

const { extractPDF } = require("../src/services/pdfService");

const fixturePath = path.join(
    __dirname,
    "fixtures",
    "handbook.pdf"
);

test("PDF extraction returns correct page count", async () => {
    const buffer = await fs.readFile(fixturePath);
    const result = await extractPDF(buffer);

    assert.equal(result.totalPages, 9);
    assert.equal(result.pages.length, 9);
});

test("PDF extraction preserves page numbers", async () => {
    const buffer = await fs.readFile(fixturePath);
    const result = await extractPDF(buffer);

    result.pages.forEach((page, index) => {
        assert.equal(page.pageNumber, index + 1);
    });
});

test("PDF extraction returns correct page content", async () => {
    const buffer = await fs.readFile(fixturePath);
    const result = await extractPDF(buffer);

    assert.match(result.pages[6].text, /18 days/i);
});

test("Text-based PDF does not require OCR", async () => {
    const buffer = await fs.readFile(fixturePath);
    const result = await extractPDF(buffer);

    assert.equal(result.requiresOCR, false);
});

test("Invalid PDF is rejected", async () => {
    const buffer = Buffer.from("Invalid PDF content");

    await assert.rejects(() => extractPDF(buffer));
});