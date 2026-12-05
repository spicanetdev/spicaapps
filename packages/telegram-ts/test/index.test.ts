import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { isValidSecretToken, signInitData, verifyInitData, verifyWebhookSecret } from "../src/index.js";

interface FixtureCase {
  name: string;
  init_data: string;
  max_age_seconds: number;
  expect: { ok: boolean; reason?: string; user_id?: number; auth_date?: number };
}

const fixture = JSON.parse(readFileSync("../../fixtures/telegram/init-data.v1.json", "utf8")) as {
  bot_token: string;
  now: number;
  cases: FixtureCase[];
};

for (const item of fixture.cases) {
  test(`shared fixture: ${item.name}`, () => {
    const result = verifyInitData(item.init_data, fixture.bot_token, { now: fixture.now, maxAgeSeconds: item.max_age_seconds });
    assert.equal(result.ok, item.expect.ok);
    if (result.ok) {
      assert.equal(result.user?.id, item.expect.user_id);
      assert.equal(result.authDate, item.expect.auth_date);
    } else {
      assert.equal(result.reason, item.expect.reason);
    }
  });
}

test("signInitData round-trips and another token fails", () => {
  const signed = signInitData({ auth_date: "1800000000", user: JSON.stringify({ id: 7 }) }, fixture.bot_token);
  assert.equal(verifyInitData(signed, fixture.bot_token, { now: 1_800_000_010 }).ok, true);
  assert.deepEqual(verifyInitData(signed, "111111:OTHER", { now: 1_800_000_010 }), { ok: false, reason: "bad_hash" });
});

test("rejects malformed user payloads", () => {
  const signed = signInitData({ auth_date: "1800000000", user: "{not json" }, fixture.bot_token);
  assert.deepEqual(verifyInitData(signed, fixture.bot_token, { now: 1_800_000_010 }), { ok: false, reason: "malformed" });
});

test("webhook secret comparison", () => {
  assert.equal(verifyWebhookSecret("abc-123", "abc-123"), true);
  assert.equal(verifyWebhookSecret("abc-124", "abc-123"), false);
  assert.equal(verifyWebhookSecret(undefined, "abc-123"), false);
  assert.equal(isValidSecretToken("ok_token-1"), true);
  assert.equal(isValidSecretToken("bad token"), false);
});
