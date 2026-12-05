# @spicanet/telegram (TypeScript)

Owner: SpicaApps (M26). Private package (`"private": true`), version 0.1.0. Server-side only.

## Public interface

- `verifyInitData(initData, botToken, { maxAgeSeconds?, now? })` verifies Telegram Mini App
  `initData` (HMAC-SHA-256 with the `WebAppData` key). It rejects a bad hash, a stale or future
  `auth_date` and a malformed `user`. Trust the user only when `ok` is true.
- `signInitData(fields, botToken)` is for fixtures and tests only.
- `verifyWebhookSecret(header, expected)` compares the `X-Telegram-Bot-Api-Secret-Token` header in
  constant time. `isValidSecretToken` checks Telegram's allowed alphabet.

The bot token stays on the server. No bot account, token or webhook registration belongs to this
package. Tests use the synthetic [shared fixture](../../fixtures/telegram/init-data.v1.json), which the
Python package verifies too.

```bash
pnpm install && pnpm test && pnpm build
```
