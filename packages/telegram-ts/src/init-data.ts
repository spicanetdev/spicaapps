import { createHmac, timingSafeEqual } from "node:crypto";

/** Telegram user as sent inside verified initData. Only `id` is guaranteed. */
export interface TelegramUser {
  readonly id: number;
  readonly first_name?: string;
  readonly last_name?: string;
  readonly username?: string;
  readonly language_code?: string;
}

export type InitDataFailure = "missing_hash" | "bad_hash" | "expired" | "malformed";

export type InitDataResult =
  | {
      readonly ok: true;
      readonly authDate: number;
      readonly user: TelegramUser | null;
      readonly fields: Readonly<Record<string, string>>;
    }
  | { readonly ok: false; readonly reason: InitDataFailure };

export interface VerifyOptions {
  /** Maximum age of auth_date in seconds. Default: 3600. */
  readonly maxAgeSeconds?: number;
  /** Current Unix time in seconds. Injectable for tests. */
  readonly now?: number;
}

const CLOCK_SKEW_SECONDS = 60;

/** All fields except `hash`, sorted, as `key=value` lines. */
export function dataCheckString(params: URLSearchParams): string {
  return [...params.entries()]
    .filter(([key]) => key !== "hash")
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("\n");
}

function computeHash(checkString: string, botToken: string): string {
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  return createHmac("sha256", secret).update(checkString).digest("hex");
}

/** Sign fields the way Telegram does. For fixtures and tests only; never ship a bot token to clients. */
export function signInitData(fields: Readonly<Record<string, string>>, botToken: string): string {
  const params = new URLSearchParams(fields);
  params.set("hash", computeHash(dataCheckString(params), botToken));
  return params.toString();
}

/**
 * Verify Telegram Mini App initData on the server. Treat the user as authenticated only when `ok` is true.
 */
export function verifyInitData(initData: string, botToken: string, options: VerifyOptions = {}): InitDataResult {
  if (!botToken) {
    throw new Error("botToken is required");
  }
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) {
    return { ok: false, reason: "missing_hash" };
  }
  const received = Buffer.from(hash, "hex");
  const expected = Buffer.from(computeHash(dataCheckString(params), botToken), "hex");
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return { ok: false, reason: "bad_hash" };
  }
  const authDate = Number(params.get("auth_date"));
  if (!Number.isInteger(authDate) || authDate <= 0) {
    return { ok: false, reason: "malformed" };
  }
  const now = options.now ?? Math.floor(Date.now() / 1000);
  const maxAge = options.maxAgeSeconds ?? 3600;
  if (now - authDate > maxAge || authDate - now > CLOCK_SKEW_SECONDS) {
    return { ok: false, reason: "expired" };
  }
  let user: TelegramUser | null = null;
  const rawUser = params.get("user");
  if (rawUser !== null) {
    try {
      const parsed: unknown = JSON.parse(rawUser);
      if (typeof parsed !== "object" || parsed === null || typeof (parsed as TelegramUser).id !== "number") {
        return { ok: false, reason: "malformed" };
      }
      user = parsed as TelegramUser;
    } catch {
      return { ok: false, reason: "malformed" };
    }
  }
  const fields = Object.fromEntries([...params.entries()].filter(([key]) => key !== "hash"));
  return { ok: true, authDate, user, fields };
}
