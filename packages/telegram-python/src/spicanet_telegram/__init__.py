"""Telegram adapters for Spicanet Python backends: Mini App initData and webhook secrets."""

from __future__ import annotations

from spicanet_telegram.init_data import InitDataResult, sign_init_data, verify_init_data
from spicanet_telegram.webhook import (
    SECRET_TOKEN_HEADER,
    is_valid_secret_token,
    verify_webhook_secret,
)

__all__ = [
    "SECRET_TOKEN_HEADER",
    "InitDataResult",
    "__version__",
    "is_valid_secret_token",
    "package_info",
    "sign_init_data",
    "verify_init_data",
    "verify_webhook_secret",
]

__version__ = "0.1.0"


def package_info() -> dict[str, str]:
    """Return the distribution name and version."""
    return {"name": "spicanet-telegram", "version": __version__}
