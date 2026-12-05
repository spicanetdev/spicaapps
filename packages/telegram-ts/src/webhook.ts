import { timingSafeEqual } from "node:crypto";

/** Header Telegram sends when setWebhook was called with `secret_token`. */
export const SECRET_TOKEN_HEADER = "x-telegram-bot-api-secret-token";

const SECRET_TOKEN = /^[A-Za-z0-9_-]{1,256}$/;

/** Telegram accepts 1-256 characters of A-Z, a-z, 0-9, `_` and `-`. */
export function isValidSecretToken(value: string): boolean {
  return SECRET_TOKEN.test(value);
}

/** Constant-time comparison of the webhook secret header. */
export function verifyWebhookSecret(received: string | null | undefined, expected: string): boolean {
  if (!received || !expected) {
    return false;
  }
  const a = Buffer.from(received, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
