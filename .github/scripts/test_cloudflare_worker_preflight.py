import base64
import contextlib
import importlib.util
import io
import json
from pathlib import Path
import subprocess
import tempfile
import tomllib
import unittest
from unittest.mock import patch

path = Path(__file__).with_name("cloudflare_worker_preflight.py")
spec = importlib.util.spec_from_file_location("preflight", path)
preflight = importlib.util.module_from_spec(spec)
spec.loader.exec_module(preflight)
with open("wrangler.toml", "rb") as f:
    config = tomllib.load(f)

VERSION = "bd76b7ee-15b3-4805-8725-e588b1a8196d"


def fixture():
    bindings = [{"name": name, "type": "secret_text"} for name in preflight.SECRET_NAMES]
    bindings += [{"name": name, "type": "plain_text", "text": value} for name, value in config["vars"].items()]
    runtime_values = {
        "STRIPE_VERIFIER_ENABLED": "true",
        "STRIPE_EXPECTED_LIVEMODE": "true",
        "STRIPE_EXPECTED_ACCOUNT_ID": "acct_synthetic",
        "STRIPE_ACCOUNT_SCOPE_CONFIRMED": "true",
    }
    bindings += [
        {"name": name, "type": "plain_text", "text": value}
        for name, value in runtime_values.items()
        if name not in config["vars"]
    ]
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

    def test_stripe_runtime_bindings_are_required_and_values_are_never_reported(self):
        value = fixture()
        messages, blockers = self.inspect(value)
        self.assertFalse(blockers)
        output = " ".join(messages)
        for secret_value in ("acct_synthetic", "PRIVATE_STRIPE_KEY"):
            self.assertNotIn(secret_value, output)

        cases = [
            ("STRIPE_RESTRICTED_API_KEY", {"name": "STRIPE_RESTRICTED_API_KEY", "type": "plain_text", "text": "PRIVATE_STRIPE_KEY"}),
            ("STRIPE_VERIFIER_ENABLED", {"name": "STRIPE_VERIFIER_ENABLED", "type": "plain_text", "text": "false"}),
            ("STRIPE_EXPECTED_LIVEMODE", {"name": "STRIPE_EXPECTED_LIVEMODE", "type": "plain_text", "text": "false"}),
            ("STRIPE_EXPECTED_ACCOUNT_ID", {"name": "STRIPE_EXPECTED_ACCOUNT_ID", "type": "plain_text", "text": "not-an-account"}),
            ("STRIPE_ACCOUNT_SCOPE_CONFIRMED", {"name": "STRIPE_ACCOUNT_SCOPE_CONFIRMED", "type": "plain_text", "text": "false"}),
        ]
        for name, replacement in cases:
            with self.subTest(name=name):
                candidate = fixture()
                candidate["bindings"] = [binding for binding in candidate["bindings"] if binding["name"] != name]
                candidate["bindings"].append(replacement)
                messages, blockers = self.inspect(candidate)
                self.assertTrue(blockers)
                output = " ".join(messages + blockers)
                self.assertNotIn("PRIVATE_STRIPE_KEY", output)
                self.assertNotIn("not-an-account", output)

        legacy_name = fixture()
        legacy_name["bindings"] = [
            binding for binding in legacy_name["bindings"]
            if binding["name"] != "STRIPE_RESTRICTED_API_KEY"
        ]
        legacy_name["bindings"].append({
            "name": "STRIPE_API_KEY",
            "type": "secret_text",
            "secret": "PRIVATE_STRIPE_KEY",
        })
        messages, blockers = self.inspect(legacy_name)
        self.assertTrue(any("STRIPE_RESTRICTED_API_KEY" in blocker for blocker in blockers))
        self.assertTrue(any("Additional live binding names" in blocker for blocker in blockers))
        self.assertNotIn("PRIVATE_STRIPE_KEY", " ".join(messages + blockers))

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

    def test_private_report_normalizes_without_exposing_code_or_unknown_usage(self):
        value = fixture()
        value["usage_model"] = "CUSTOMER_DATA"
        value["modules"][0]["content_base64"] = base64.b64encode(b"// private\nexport const x = 1;\n").decode()
        baseline = b"export const x=1;"
        diagnostic = b"export const x=2;"
        report = preflight.private_report(value, baseline, diagnostic)
        self.assertEqual(report["usage_model"], "other")
        self.assertEqual(report["comparison"], "normalized_baseline")
        self.assertNotIn("CUSTOMER_DATA", json.dumps(report))
        self.assertNotIn("private", json.dumps(report))
        value["usage_model"] = "standard"
        value["modules"][0]["content_base64"] = base64.b64encode(b"export const x=3;").decode()
        report = preflight.private_report(value, baseline, diagnostic)
        self.assertEqual(report["usage_model"], "standard")
        self.assertEqual(report["comparison"], "normalized_different")
        value["modules"][0]["content_base64"] = base64.b64encode(b"baseline").decode()
        messages, blockers = self.inspect(value)
        self.assertFalse(blockers)
        self.assertTrue(any("usage_model=standard has no effect" in message for message in messages))
        value["usage_model"] = "unbound"
        self.assertTrue(any("usage_model value requires private review" in blocker for blocker in self.inspect(value)[1]))

    def test_private_report_fails_closed_for_invalid_code(self):
        value = fixture()
        value["modules"][0]["content_base64"] = base64.b64encode(b"export {").decode()
        self.assertEqual(preflight.private_report(value, b"x", b"y")["comparison"], "unavailable")

    def test_report_is_encrypted_and_invalid_keys_fail_closed(self):
        report = {"version": VERSION, "usage_model": "standard", "comparison": "normalized_baseline"}
        with tempfile.TemporaryDirectory() as directory:
            private = Path(directory) / "private.pem"
            public = Path(directory) / "public.pem"
            subprocess.run(["openssl", "genpkey", "-algorithm", "RSA", "-pkeyopt", "rsa_keygen_bits:2048",
                            "-out", str(private)], check=True, capture_output=True)
            subprocess.run(["openssl", "pkey", "-in", str(private), "-pubout", "-out", str(public)],
                           check=True, capture_output=True)
            encrypted = preflight.encrypt_report(report, base64.b64encode(public.read_bytes()).decode())
            self.assertNotIn("standard", encrypted)
            decrypted = subprocess.run(
                ["openssl", "pkeyutl", "-decrypt", "-inkey", str(private),
                 "-pkeyopt", "rsa_padding_mode:oaep", "-pkeyopt", "rsa_oaep_md:sha256",
                 "-pkeyopt", "rsa_mgf1_md:sha256"],
                input=base64.b64decode(encrypted), capture_output=True, check=True,
            )
            self.assertEqual(json.loads(decrypted.stdout), report)
        with self.assertRaises(preflight.PreflightError):
            preflight.encrypt_report(report, "not-a-key")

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
