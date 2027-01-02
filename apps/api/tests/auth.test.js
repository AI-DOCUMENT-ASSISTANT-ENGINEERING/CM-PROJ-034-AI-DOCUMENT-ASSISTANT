const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.APP_ENV = "development";
process.env.JWT_SECRET =
    require("node:crypto").randomBytes(64).toString("hex");

const app = require("../src/app");

let server;
let baseURL;

before(async () => {
    await new Promise((resolve, reject) => {
        server = app.listen(0, "127.0.0.1", resolve);
        server.once("error", reject);
    });

    baseURL = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    if (server) {
        await new Promise((resolve) => {
            server.close(resolve);
        });
    }
});

test("Request without token is rejected", async () => {
    const response = await fetch(
        `${baseURL}/api/v1/documents`
    );

    const data = await response.json();

    assert.equal(response.status, 401);
    assert.equal(data.error.code, "AUTH_REQUIRED");
});

test("Request with invalid token is rejected", async () => {
    const response = await fetch(
        `${baseURL}/api/v1/documents`,
        {
            headers: {
                Authorization: "Bearer invalid-token"
            }
        }
    );

    const data = await response.json();

    assert.equal(response.status, 401);
    assert.equal(data.error.code, "AUTH_REQUIRED");
});