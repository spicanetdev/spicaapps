/**
 * Surface manifest and release request types (PROPOSED, schema_version 1).
 *
 * Mirrors the Blueprint planning fixture `contracts/surface-manifest.example.json`. It is not a
 * canonical wire contract: the CP owns platform contracts, and this shape changes only together
 * with an approved R01/R46 contract decision.
 */

export const SURFACE_SCHEMA_VERSION = 1;

export const SURFACE_CHANNELS = [
  "web",
  "pwa",
  "flutter_android",
  "flutter_ios",
  "telegram_bot",
  "telegram_mini_app",
  "browser_extension",
  "desktop",
] as const;

export type SurfaceChannel = (typeof SURFACE_CHANNELS)[number];
export type ReleaseEnvironment = "sandbox" | "production";

export interface SurfaceManifest {
  readonly schema_version: 1;
  readonly project_id: string;
  readonly surface_id: string;
  readonly channel: SurfaceChannel;
  readonly template: string;
  readonly api_schema_revision: string;
  readonly required_capabilities: readonly string[];
  readonly locales: readonly string[];
  readonly auth_mode: string;
  readonly monetization: { readonly mode: string };
  readonly release: { readonly approval_required: boolean; readonly environment: ReleaseEnvironment };
  readonly note?: string;
}

export interface ReleaseRequest {
  readonly surfaceId: string;
  /** Content digest of the built artifact, e.g. `sha256:<64 hex>`. */
  readonly artifactDigest: string;
  readonly environment: ReleaseEnvironment;
  /** Operator approval reference. Required for production. */
  readonly approvalId?: string;
}

export type ReleaseDecision = { readonly allowed: true } | { readonly allowed: false; readonly reason: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const LOCALE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const DIGEST = /^sha256:[0-9a-f]{64}$/;
const SECRET_KEY = /(secret|token|password|api[_-]?key|private[_-]?key)/i;

function findSecretKeys(value: unknown, path: string, out: string[]): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => findSecretKeys(item, `${path}[${index}]`, out));
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (SECRET_KEY.test(key)) {
        out.push(`${path}.${key}: secrets do not belong in a surface manifest`);
      }
      findSecretKeys(child, `${path}.${key}`, out);
    }
  }
}

/** Return every problem found; an empty list means the manifest is usable. */
export function validateSurfaceManifest(input: unknown): string[] {
  const problems: string[] = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return ["manifest must be an object"];
  }
  const m = input as Record<string, unknown>;
  if (m.schema_version !== SURFACE_SCHEMA_VERSION) problems.push("schema_version must be 1");
  for (const key of ["project_id", "surface_id"] as const) {
    if (typeof m[key] !== "string" || !UUID.test(m[key] as string)) problems.push(`${key} must be a UUID`);
  }
  if (!SURFACE_CHANNELS.includes(m.channel as SurfaceChannel)) problems.push("channel is not a known surface channel");
  for (const key of ["template", "api_schema_revision", "auth_mode"] as const) {
    if (typeof m[key] !== "string" || !(m[key] as string).trim()) problems.push(`${key} must be a non-empty string`);
  }
  if (!Array.isArray(m.required_capabilities) || !m.required_capabilities.every((c) => typeof c === "string")) {
    problems.push("required_capabilities must be a list of strings");
  }
  if (!Array.isArray(m.locales) || m.locales.length === 0 || !m.locales.every((l) => typeof l === "string" && LOCALE.test(l))) {
    problems.push("locales must be a non-empty list of locale codes");
  }
  const monetization = m.monetization as Record<string, unknown> | undefined;
  if (!monetization || typeof monetization.mode !== "string") problems.push("monetization.mode is required");
  const release = m.release as Record<string, unknown> | undefined;
  if (!release || typeof release.approval_required !== "boolean") {
    problems.push("release.approval_required must be a boolean");
  } else if (release.environment !== "sandbox" && release.environment !== "production") {
    problems.push("release.environment must be sandbox or production");
  } else if (release.environment === "production" && release.approval_required !== true) {
    problems.push("production releases require approval_required: true");
  }
  findSecretKeys(input, "manifest", problems);
  return problems;
}

/** Decide whether a release request may proceed. Never performs the release. */
export function planRelease(manifest: SurfaceManifest, request: ReleaseRequest): ReleaseDecision {
  if (request.surfaceId !== manifest.surface_id) return { allowed: false, reason: "surface_mismatch" };
  if (!DIGEST.test(request.artifactDigest)) return { allowed: false, reason: "artifact_digest_invalid" };
  if (request.environment === "production" && manifest.release.environment !== "production") {
    return { allowed: false, reason: "surface_not_enabled_for_production" };
  }
  if ((request.environment === "production" || manifest.release.approval_required) && !request.approvalId) {
    return { allowed: false, reason: "approval_required" };
  }
  return { allowed: true };
}
