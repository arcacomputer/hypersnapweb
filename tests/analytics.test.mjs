import assert from "node:assert/strict";
import test from "node:test";
import { loadTs } from "./network-test-helpers.mjs";

const host = "https://us.i.posthog.com";
const settle = () => new Promise((resolve) => setImmediate(resolve));
async function tracker(browser) {
  return (await loadTs("src/lib/track-action.ts", { globals: browser })).createTracker;
}

test("analytics stays unloaded for SSR, missing config, unknown hosts and privacy signals", async () => {
  let requests = 0;
  const load = async () => { requests += 1; };
  const browser = { window: {}, navigator: {} };
  for (const [globals, key, url] of [
    [{}, "example", host],
    [browser, "", host],
    [browser, "example", ""],
    [browser, "example", host + ".example.org"],
    [{ ...browser, navigator: { doNotTrack: "1" } }, "example", host],
    [{ ...browser, navigator: { globalPrivacyControl: true } }, "example", host],
  ]) {
    (await tracker(globals))(key, url, load)("command_copied");
  }
  await settle();
  assert.equal(requests, 0);
});

test("only the two event names reach the mock and the SDK starts once", async () => {
  let configured = 0;
  const calls = [];
  const create = await tracker({ window: {}, navigator: {} });
  const record = create("fixture", host, async () => ({
    init(_key, options) {
      configured += 1;
      assert.equal(options.autocapture, false);
      assert.equal(options.capture_pageview, false);
      assert.equal(options.disable_session_recording, true);
      assert.equal(options.persistence, "memory");
    },
    capture(...args) { calls.push(args); },
  }));
  record("command_copied");
  record("node_info_analyzed");
  await settle();
  assert.equal(configured, 1);
  assert.deepEqual(calls, [["command_copied"], ["node_info_analyzed"]]);
});

test("an unavailable SDK leaves the page usable", async () => {
  const create = await tracker({ window: {}, navigator: {} });
  const record = create("fixture", host, async () => { throw Error("unavailable"); });
  assert.doesNotThrow(() => record("node_info_analyzed"));
  await settle();
});
