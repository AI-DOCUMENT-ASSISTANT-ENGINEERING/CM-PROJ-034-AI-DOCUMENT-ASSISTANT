const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const {
    saveDocument,
    deleteDocumentFile
} = require("../src/services/storageService");

const storageDirectory = path.join(
    __dirname,
    "../storage/documents"
);

test("Document is saved and deleted successfully", async () => {
    const buffer = Buffer.from("Synthetic test content");

    const result = await saveDocument(buffer);

    const filePath = path.join(
        storageDirectory,
        result.storageKey
    );

    try {
        const savedContent = await fs.readFile(filePath);

        assert.deepEqual(savedContent, buffer);
    } finally {
        await deleteDocumentFile(result.storageKey);
    }

    await assert.rejects(
        () => fs.access(filePath),
        { code: "ENOENT" }
    );
});

test("Document checksum is calculated correctly", async () => {
    const buffer = Buffer.from("Checksum test");

    const result = await saveDocument(buffer);

    try {
        const expectedChecksum = crypto
            .createHash("sha256")
            .update(buffer)
            .digest("hex");

        assert.equal(result.checksum, expectedChecksum);
    } finally {
        await deleteDocumentFile(result.storageKey);
    }
});

test("Unsafe storage paths are rejected", async () => {
    await assert.rejects(
        () => deleteDocumentFile("../invalid.pdf")
    );
});