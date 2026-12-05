from __future__ import annotations

import hmac
import re

SECRET_TOKEN_HEADER = "X-Telegram-Bot-Api-Secret-Token"
_SECRET_TOKEN = re.compile(r"[A-Za-z0-9_-]{1,256}")


def is_valid_secret_token(value: str) -> bool:
    """Telegram accepts 1-256 characters of A-Z, a-z, 0-9, _ and -."""
    return bool(_SECRET_TOKEN.fullmatch(value))


def verify_webhook_secret(received: str | None, expected: str) -> bool:
    """Constant-time comparison of the webhook secret header."""
    if not received or not expected:
        return False
    return hmac.compare_digest(received.encode("utf-8"), expected.encode("utf-8"))
