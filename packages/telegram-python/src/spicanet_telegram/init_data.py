"""Server-side verification of Telegram Mini App ``initData``.

secret = HMAC_SHA256(key="WebAppData", msg=bot_token)
hash   = hex(HMAC_SHA256(key=secret, msg=data_check_string))
"""

from __future__ import annotations

import hashlib
import hmac
import json
import time
from dataclasses import dataclass, field
from typing import Any
from urllib.parse import parse_qsl, urlencode

CLOCK_SKEW_SECONDS = 60


@dataclass(frozen=True)
class InitDataResult:
    ok: bool
    reason: str | None = None
    auth_date: int | None = None
    user: dict[str, Any] | None = None
    fields: dict[str, str] = field(default_factory=dict)


def _data_check_string(pairs: list[tuple[str, str]]) -> str:
    return "\n".join(sorted(f"{key}={value}" for key, value in pairs if key != "hash"))


def _compute_hash(check_string: str, bot_token: str) -> str:
    secret = hmac.new(b"WebAppData", bot_token.encode("utf-8"), hashlib.sha256).digest()
    return hmac.new(secret, check_string.encode("utf-8"), hashlib.sha256).hexdigest()


def sign_init_data(fields: dict[str, str], bot_token: str) -> str:
    """Sign fields the way Telegram does. For fixtures and tests only."""
    pairs = list(fields.items())
    return urlencode([*pairs, ("hash", _compute_hash(_data_check_string(pairs), bot_token))])


def verify_init_data(
    init_data: str,
    bot_token: str,
    *,
    max_age_seconds: int = 3600,
    now: int | None = None,
) -> InitDataResult:
    """Trust the user only when the result is ``ok``."""
    if not bot_token:
        raise ValueError("bot_token is required")
    pairs = parse_qsl(init_data, keep_blank_values=True)
    received = next((value for key, value in pairs if key == "hash"), "")
    if not received:
        return InitDataResult(ok=False, reason="missing_hash")
    expected = _compute_hash(_data_check_string(pairs), bot_token)
    if not hmac.compare_digest(received.lower(), expected):
        return InitDataResult(ok=False, reason="bad_hash")
    values = {key: value for key, value in pairs if key != "hash"}
    try:
        auth_date = int(values.get("auth_date", ""))
    except ValueError:
        return InitDataResult(ok=False, reason="malformed")
    current = int(time.time()) if now is None else now
    if auth_date <= 0:
        return InitDataResult(ok=False, reason="malformed")
    if current - auth_date > max_age_seconds or auth_date - current > CLOCK_SKEW_SECONDS:
        return InitDataResult(ok=False, reason="expired")
    user: dict[str, Any] | None = None
    if "user" in values:
        try:
            parsed = json.loads(values["user"])
        except json.JSONDecodeError:
            return InitDataResult(ok=False, reason="malformed")
        if not isinstance(parsed, dict) or not isinstance(parsed.get("id"), int):
            return InitDataResult(ok=False, reason="malformed")
        user = parsed
    return InitDataResult(ok=True, auth_date=auth_date, user=user, fields=values)
