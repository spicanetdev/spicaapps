# spicanet-telegram (Python)

Owner: SpicaApps (M26). Private distribution (`Private :: Do Not Upload`), version 0.1.0.
Standard library only, so Django products can vendor or install it by Git reference.

## Public interface

- `verify_init_data(init_data, bot_token, *, max_age_seconds=3600, now=None) -> InitDataResult`
  verifies Telegram Mini App `initData`. Trust the user only when `result.ok` is true.
- `sign_init_data(fields, bot_token)` is for fixtures and tests only.
- `verify_webhook_secret(header, expected)`, `is_valid_secret_token(value)` and
  `SECRET_TOKEN_HEADER` cover webhook secret checks.

Tests verify the same synthetic [shared fixture](../../fixtures/telegram/init-data.v1.json) as the
TypeScript package.

```bash
PYTHONPATH=src python3 -m unittest discover -s tests -t .
```

Install by Git reference:

```text
spicanet-telegram @ git+https://github.com/spicanetdev/spicaapps.git@<full SHA>#subdirectory=packages/telegram-python
```
