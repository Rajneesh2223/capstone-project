const assert = require("node:assert/strict");
const app = require("../app");

async function run() {
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, () => resolve(instance));
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const healthResponse = await fetch(`${baseUrl}/healthz`);
    assert.equal(healthResponse.status, 200, "GET /healthz should return 200");
    const healthPayload = await healthResponse.json();
    assert.equal(healthPayload.status, "ok", "health payload should be ok");

    const apiResponse = await fetch(`${baseUrl}/api`);
    assert.equal(apiResponse.status, 200, "GET /api should return 200");
    const apiPayload = await apiResponse.json();
    assert.ok(typeof apiPayload.message === "string", "api message should be a string");
    assert.ok(apiPayload.message.length > 0, "api message should not be empty");

    console.log("Smoke tests passed");
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
}

run().catch((error) => {
  console.error("Smoke tests failed");
  console.error(error);
  process.exit(1);
});
