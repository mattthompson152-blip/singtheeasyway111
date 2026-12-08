import base64
import contextlib
import importlib.util
import io
import json
from pathlib import Path
import tomllib
import unittest
from unittest.mock import patch

path = Path(__file__).with_name("cloudflare_worker_preflight.py")
spec = importlib.util.spec_from_file_location("preflight", path)
preflight = importlib.util.module_from_spec(spec)
spec.loader.exec_module(preflight)
with open("wrangler.toml", "rb") as f:
    config = tomllib.load(f)

VERSION = "79ba520c-0000-4000-8000-000000000000"


def fixture():
    bindings = [{"name": name, "type": "secret_text"} for name in preflight.SECRET_NAMES]
    bindings += [{"name": name, "type": "plain_text", "text": value} for name, value in config["vars"].items()]
    bindings += [{"name": "SUBMISSION_DEDUPE", "type": "durable_object_namespace", "class_name": "SubmissionDedupe"}]
    return {
        "id": VERSION,
        "compatibility_date": "2025-01-01",
        "migration_tag": "v1",
        "bindings": bindings,
        "main_module": "index.js",
        "modules": [{"name": "index.js", "content_base64": base64.b64encode(b"baseline").decode()}],
    }


class PreflightTests(unittest.TestCase):
    def inspect(self, value):
        return preflight.inspect_version(value, VERSION, config, b"baseline", b"diagnostic")

    def test_selects_current_single_version(self):
        result = {"deployments": [
            {"created_on": "2026-01-01T00:00:00Z", "versions": [{"version_id": VERSION, "percentage": 100}]},
            {"created_on": "2025-01-01T00:00:00Z", "versions": []},
        ]}
        self.assertEqual(preflight.active_version(result), VERSION)
        result["deployments"][0]["versions"].append({"version_id": VERSION, "percentage": 0})
        with self.assertRaises(ValueError):
            preflight.active_version(result)

    def test_matching_version_and_diagnostic_code(self):
        value = fixture()
        messages, blockers = self.inspect(value)
        self.assertFalse(blockers)
        self.assertTrue(any("pre-diagnostic" in m for m in messages))
        value["modules"][0]["content_base64"] = base64.b64encode(b"diagnostic").decode()
        self.assertTrue(any("diagnostic source" in m for m in self.inspect(value)[0]))

    def test_missing_and_different_bindings_report_without_values(self):
        value = fixture()
        value["bindings"] = [b for b in value["bindings"] if b["name"] != "JOTFORM_API_KEY"]
        value["bindings"].append({"name": "PRIVATE_NAME", "type": "plain_text", "text": "PRIVATE_VALUE"})
        next(b for b in value["bindings"] if b["name"] == "PRODUCT_FIELD_NAME")["text"] = "CUSTOMER_DATA"
        messages, blockers = self.inspect(value)
        self.assertTrue(any("JOTFORM_API_KEY" in b for b in blockers))
        self.assertTrue(any("Additional live" in b for b in blockers))
        self.assertTrue(any("PRODUCT_FIELD_NAME" in b for b in blockers))
        output = " ".join(messages + blockers)
        for value in ("PRIVATE_NAME", "PRIVATE_VALUE", "CUSTOMER_DATA"):
            self.assertNotIn(value, output)

    def test_ambiguous_code_and_wrong_object_block(self):
        value = fixture()
        value["modules"][0]["content_base64"] = base64.b64encode(b"unknown").decode()
        next(b for b in value["bindings"] if b["name"] == "SUBMISSION_DEDUPE")["class_name"] = "Other"
        blockers = self.inspect(value)[1]
        self.assertTrue(any("Live code differs" in b for b in blockers))
        self.assertTrue(any("SUBMISSION_DEDUPE" in b for b in blockers))

    def test_extra_runtime_settings_block(self):
        value = fixture()
        value["limits"] = {"cpu_ms": 50}
        self.assertIn("Live limits settings require private review", self.inspect(value)[1])

    def test_api_uses_get_without_logging_token(self):
        class FakeResponse:
            def __enter__(self):
                return io.BytesIO(json.dumps({"success": True, "result": {"ok": True}}).encode())

            def __exit__(self, *args):
                return False

        class FakeOpener:
            def open(self, request, timeout):
                self.request = request
                return FakeResponse()

        opener = FakeOpener()
        output = io.StringIO()
        with patch.object(preflight.urllib.request, "build_opener", return_value=opener), contextlib.redirect_stdout(output):
            self.assertEqual(preflight.fetch_result("/read-only", "NEVER_LOG_THIS_SECRET"), {"ok": True})
        self.assertEqual(opener.request.get_method(), "GET")
        self.assertEqual(opener.request.full_url, "https://api.cloudflare.com/client/v4/read-only")
        self.assertNotIn("NEVER_LOG_THIS_SECRET", output.getvalue())

    def test_no_secret_value_in_messages(self):
        value = fixture()
        value["bindings"][0]["secret"] = "NEVER_LOG_THIS_SECRET"
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            messages, blockers = self.inspect(value)
            for entry in messages + blockers:
                print(entry)
        self.assertNotIn("NEVER_LOG_THIS_SECRET", output.getvalue())


if __name__ == "__main__":
    unittest.main()
