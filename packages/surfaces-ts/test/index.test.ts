import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { planRelease, type SurfaceManifest, validateSurfaceManifest } from "../src/index.js";

const fixture = JSON.parse(readFileSync("../../fixtures/surfaces/surface-manifest.v1.json", "utf8")) as SurfaceManifest;
const digest = `sha256:${"a".repeat(64)}`;

test("the Blueprint fixture validates", () => {
  assert.deepEqual(validateSurfaceManifest(fixture), []);
});

test("rejects unknown channels, production without approval and secrets", () => {
  const bad = {
    ...fixture,
    channel: "fax",
    release: { approval_required: false, environment: "production" },
    monetization: { mode: "disabled", api_key: "x" },
  };
  const problems = validateSurfaceManifest(bad);
  assert.ok(problems.some((p) => p.includes("channel")));
  assert.ok(problems.some((p) => p.includes("approval_required: true")));
  assert.ok(problems.some((p) => p.includes("api_key")));
  assert.deepEqual(validateSurfaceManifest(null), ["manifest must be an object"]);
});

test("release planning needs a digest and an approval", () => {
  const request = { surfaceId: fixture.surface_id, artifactDigest: digest, environment: "sandbox" as const };
  assert.deepEqual(planRelease(fixture, request), { allowed: false, reason: "approval_required" });
  assert.deepEqual(planRelease(fixture, { ...request, approvalId: "APPROVAL-1" }), { allowed: true });
  assert.deepEqual(planRelease(fixture, { ...request, artifactDigest: "md5:1" }), { allowed: false, reason: "artifact_digest_invalid" });
  assert.deepEqual(
    planRelease(fixture, { ...request, environment: "production", approvalId: "APPROVAL-1" }),
    { allowed: false, reason: "surface_not_enabled_for_production" },
  );
  assert.deepEqual(planRelease(fixture, { ...request, surfaceId: "other" }), { allowed: false, reason: "surface_mismatch" });
});
