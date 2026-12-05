import json
import unittest
from pathlib import Path

from spicanet_telegram import (
    __version__,
    is_valid_secret_token,
    package_info,
    sign_init_data,
    verify_init_data,
    verify_webhook_secret,
)

FIXTURE = Path(__file__).resolve().parents[3] / "fixtures" / "telegram" / "init-data.v1.json"
DATA = json.loads(FIXTURE.read_text(encoding="utf-8"))


class SharedFixtureTest(unittest.TestCase):
    def test_cases_match_the_typescript_adapter(self) -> None:
        for case in DATA["cases"]:
            with self.subTest(case=case["name"]):
                result = verify_init_data(
                    case["init_data"],
                    DATA["bot_token"],
                    now=DATA["now"],
                    max_age_seconds=case["max_age_seconds"],
                )
                self.assertEqual(result.ok, case["expect"]["ok"])
                if result.ok:
                    self.assertEqual(result.user["id"], case["expect"]["user_id"])
                    self.assertEqual(result.auth_date, case["expect"]["auth_date"])
                else:
                    self.assertEqual(result.reason, case["expect"]["reason"])


class InitDataTest(unittest.TestCase):
    def test_round_trip_and_wrong_token(self) -> None:
        signed = sign_init_data({"auth_date": "1800000000", "user": '{"id": 7}'}, DATA["bot_token"])
        self.assertTrue(verify_init_data(signed, DATA["bot_token"], now=1800000010).ok)
        self.assertEqual(
            verify_init_data(signed, "111111:OTHER", now=1800000010).reason, "bad_hash"
        )

    def test_malformed_user(self) -> None:
        signed = sign_init_data({"auth_date": "1800000000", "user": "{nope"}, DATA["bot_token"])
        self.assertEqual(verify_init_data(signed, DATA["bot_token"], now=1800000010).reason, "malformed")

    def test_requires_token(self) -> None:
        with self.assertRaises(ValueError):
            verify_init_data("auth_date=1&hash=00", "")


class WebhookTest(unittest.TestCase):
    def test_secret(self) -> None:
        self.assertTrue(verify_webhook_secret("abc-123", "abc-123"))
        self.assertFalse(verify_webhook_secret("abc-124", "abc-123"))
        self.assertFalse(verify_webhook_secret(None, "abc-123"))
        self.assertTrue(is_valid_secret_token("ok_token-1"))
        self.assertFalse(is_valid_secret_token("bad token"))

    def test_package_info(self) -> None:
        self.assertEqual(package_info(), {"name": "spicanet-telegram", "version": __version__})


if __name__ == "__main__":
    unittest.main()
