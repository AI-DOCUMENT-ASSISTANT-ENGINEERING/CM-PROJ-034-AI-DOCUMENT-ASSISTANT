const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const storageDirectory = path.resolve(
    __dirname,
    "../../storage/documents"
);

const saveDocument = async (buffer) => {
    await fs.mkdir(storageDirectory, {
        recursive: true
    });

    const storageKey = `${crypto.randomUUID()}.pdf`;

    const filePath = path.join(
        storageDirectory,
        storageKey
    );

    const checksum = crypto
        .createHash("sha256")
        .update(buffer)
        .digest("hex");

    await fs.writeFile(filePath, buffer, {
        flag: "wx"
    });

    return {
        storageKey,
        checksum
    };
};

const deleteDocumentFile = async (storageKey) => {
    if (!/^[a-f0-9-]{36}\.pdf$/i.test(storageKey)) {
        throw new Error("Invalid storage key");
    }

    const filePath = path.join(
        storageDirectory,
        storageKey
    );

    await fs.rm(filePath, {
        force: true
    });
};

module.exports = {
    saveDocument,
    deleteDocumentFile
};