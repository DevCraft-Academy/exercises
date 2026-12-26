const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const script = fs.readFileSync(path.join(__dirname, "script.js"), "utf8");

function setup(fetch) {
  let now = 0;
  let click;
  const elements = {
    "#load-fox": { disabled: false, addEventListener: (_, handler) => { click = handler; } },
    "#result": { dataset: {} },
    "#status": { textContent: "" },
    "#fox-image": { hidden: true },
  };
  vm.runInNewContext(script, {
    document: { querySelector: (selector) => elements[selector] },
    fetch,
    Date: { now: () => now },
    console: { error: () => {} },
  });
  return { elements, click: () => click(), setTime: (value) => { now = value; } };
}

function response(image) {
  return { ok: true, json: async () => ({ image }) };
}

test("caches responses per URL until five minutes have elapsed", async () => {
  let calls = 0;
  const app = setup(async (url) => {
    assert.equal(url, "https://randomfox.ca/floof/");
    calls++;
    return response(`https://example.com/${calls}.jpg`);
  });

  await app.click();
  assert.equal(app.elements["#result"].dataset.source, "network");
  assert.equal(app.elements["#fox-image"].src, "https://example.com/1.jpg");
  app.setTime(5 * 60 * 1000 - 1);
  await app.click();
  assert.equal(calls, 1);
  assert.equal(app.elements["#result"].dataset.source, "cache");

  app.setTime(5 * 60 * 1000);
  await app.click();
  assert.equal(calls, 2);
  assert.equal(app.elements["#fox-image"].src, "https://example.com/2.jpg");
  assert.equal(app.elements["#result"].dataset.source, "network");
});

test("uses expired data on failure and retries rather than refreshing its lifetime", async () => {
  let calls = 0;
  const app = setup(async () => {
    calls++;
    if (calls === 1) return response("https://example.com/fox.jpg");
    if (calls === 2) throw new Error("offline");
    return response("https://example.com/new-fox.jpg");
  });

  await app.click();
  app.setTime(5 * 60 * 1000);
  await app.click();
  assert.equal(app.elements["#result"].dataset.source, "stale");
  assert.match(app.elements["#status"].textContent, /fehlgeschlagen/);
  assert.equal(app.elements["#fox-image"].src, "https://example.com/fox.jpg");
  assert.equal(app.elements["#load-fox"].disabled, false);

  await app.click();
  assert.equal(calls, 3);
  assert.equal(app.elements["#result"].dataset.source, "network");
  assert.equal(app.elements["#fox-image"].src, "https://example.com/new-fox.jpg");
});

test("shows an error without cached data and permits retrying", async () => {
  let calls = 0;
  const app = setup(async () => {
    calls++;
    if (calls === 1) return { ok: false, status: 503 };
    if (calls === 2) return response("invalid");
    return response("https://example.com/fox.jpg");
  });

  await app.click();
  assert.equal(app.elements["#result"].dataset.source, "error");
  assert.equal(app.elements["#fox-image"].hidden, true);
  assert.match(app.elements["#status"].textContent, /versuche es erneut/);
  assert.equal(app.elements["#load-fox"].disabled, false);

  await app.click();
  assert.equal(app.elements["#result"].dataset.source, "error");
  await app.click();
  assert.equal(calls, 3);
  assert.equal(app.elements["#fox-image"].hidden, false);
  assert.equal(app.elements["#result"].dataset.source, "network");
});
