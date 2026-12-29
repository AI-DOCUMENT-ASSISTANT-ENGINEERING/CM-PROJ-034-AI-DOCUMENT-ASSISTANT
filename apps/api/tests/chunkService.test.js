const test = require("node:test");
const assert = require("node:assert/strict");

const {
    chunkText,
    createDocumentChunks
} = require("../src/services/chunkService");

test("Short text produces a single chunk", () => {
    const text = "Employees receive 18 days of leave.";

    const chunks = chunkText(text);

    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].text, text);
});

test("Long text produces overlapping chunks", () => {
    const text = "A".repeat(2500);

    const chunks = chunkText(text, 1000, 150);

    assert.equal(chunks.length, 3);
    assert.equal(chunks[0].startOffset, 0);
    assert.equal(chunks[1].startOffset, 850);
    assert.equal(chunks[2].startOffset, 1700);
    assert.equal(chunks[2].endOffset, 2500);
});

test("Chunks do not exceed maximum size", () => {
    const chunks = chunkText("A".repeat(5000));

    chunks.forEach((chunk) => {
        assert.ok(chunk.text.length <= 1000);
    });
});

test("Empty text produces no chunks", () => {
    assert.deepEqual(chunkText(""), []);
    assert.deepEqual(chunkText("   "), []);
});

test("Invalid overlap configuration is rejected", () => {
    assert.throws(() => chunkText("Sample", 100, 100));
    assert.throws(() => chunkText("Sample", 100, -1));
});

test("Chunk offsets preserve original source text", () => {
    const text = "Document content ".repeat(200);

    const chunks = chunkText(text);

    chunks.forEach((chunk) => {
        assert.equal(
            chunk.text,
            text.slice(
                chunk.startOffset,
                chunk.endOffset
            )
        );
    });
});

test("Document chunks preserve page references", () => {
    const pages = [
        {
            _id: "page-1",
            pageNumber: 7,
            extractedText: "Employees receive 18 days of leave."
        },
        {
            _id: "page-2",
            pageNumber: 8,
            extractedText: "Employees work remotely on Fridays."
        }
    ];

    const chunks = createDocumentChunks(
        "document-1",
        pages
    );

    assert.equal(chunks.length, 2);
    assert.equal(chunks[0].documentId, "document-1");
    assert.equal(chunks[0].pageId, "page-1");
    assert.equal(chunks[0].pageNumber, 7);
    assert.equal(chunks[1].pageNumber, 8);
});