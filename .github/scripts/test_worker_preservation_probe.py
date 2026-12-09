import base64
import contextlib
import importlib.util
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import urllib.error
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).parent))
import worker_preservation_probe as probe

VERSION = "79ba520c-7c3a-4180-9f04-f9447f2c2830"


class PreservationProbeTests(unittest.TestCase):
    def test_report_contains_private_diff_and_detects_version_change(self):
        version = {"id": VERSION, "main_module": "index.js", "modules": [{
            "name": "index.js", "content_base64": base64.b64encode(b"live code\n").decode(),
        }], "bindings": [{"name": "SECRET", "value": "SECRET_VALUE"}]}
        read_paths = []

        def record_read(path, token):
            read_paths.append(path)
            return {"status": "http_403"}

        with patch.object(probe.preflight, "fetch_result", side_effect=[{}, version, {}]), \
             patch.object(probe.preflight, "active_version", side_effect=[VERSION, "different"]), \
             patch.object(probe, "read", side_effect=record_read):
            report = probe.make_report("token", "0" * 32, b"local code\n")
        self.assertIn("live code", report["diff"])
        self.assertNotEqual(report["version_before"], report["version_after"])
        self.assertNotIn("SECRET_VALUE", json.dumps(report["version_metadata"]))
        self.assertEqual(set(report["evidence"]), {
            "settings", "script_settings", "subdomain", "schedules", "namespaces", "domains",
        })
        self.assertEqual(len(read_paths), 6)
        self.assertFalse(any("/zones/" in path or "/routes" in path for path in read_paths))

    def test_missing_module_fails_closed(self):
        with patch.object(probe.preflight, "fetch_result", side_effect=[{}, {"id": VERSION}]), \
             patch.object(probe.preflight, "active_version", return_value=VERSION):
            with self.assertRaises(probe.preflight.PreflightError):
                probe.make_report("token", "0" * 32, b"baseline")

    def test_denied_read_records_status_without_token_or_response(self):
        class FakeOpener:
            def open(self, request, timeout):
                self.request = request
                raise urllib.error.HTTPError(request.full_url, 403, "PRIVATE_RESPONSE", None, None)

        opener = FakeOpener()
        with patch.object(probe.urllib.request, "build_opener", return_value=opener), \
             contextlib.redirect_stdout(io.StringIO()) as output:
            result = probe.read("/restricted", "PRIVATE_TOKEN")
        self.assertEqual(opener.request.get_method(), "GET")
        self.assertEqual(result, {"status": "http_403"})
        self.assertNotIn("PRIVATE", output.getvalue() + json.dumps(result))

    def test_encrypt_round_trip_does_not_log_private_contents(self):
        report = {"diff": "PRIVATE_CODE", "setting": "PRIVATE_SETTING"}
        with tempfile.TemporaryDirectory() as directory:
            private = Path(directory) / "private.pem"
            public = Path(directory) / "public.pem"
            subprocess.run(["openssl", "genpkey", "-algorithm", "RSA", "-pkeyopt", "rsa_keygen_bits:2048",
                            "-out", str(private)], check=True, capture_output=True)
            subprocess.run(["openssl", "pkey", "-in", str(private), "-pubout", "-out", str(public)],
                           check=True, capture_output=True)
            with contextlib.redirect_stdout(io.StringIO()) as output:
                encoded = probe.encrypt(report, base64.b64encode(public.read_bytes()).decode())
            self.assertNotIn("PRIVATE", output.getvalue() + encoded)
            decrypt = """
              const c=require('node:crypto'),fs=require('node:fs');
              const e=JSON.parse(Buffer.from(fs.readFileSync(0,'utf8'),'base64'));
              const key=c.privateDecrypt({key:fs.readFileSync(process.argv[1]),oaepHash:'sha256',
                padding:c.constants.RSA_PKCS1_OAEP_PADDING},Buffer.from(e.key,'base64'));
              const d=c.createDecipheriv('aes-256-gcm',key,Buffer.from(e.iv,'base64'));
              d.setAuthTag(Buffer.from(e.tag,'base64'));
              process.stdout.write(Buffer.concat([d.update(Buffer.from(e.ciphertext,'base64')),d.final()]));
            """
            result = subprocess.run(["node", "-e", decrypt, str(private)], input=encoded, text=True,
                                    capture_output=True, check=True)
            self.assertEqual(json.loads(result.stdout), report)
        with self.assertRaises(probe.preflight.PreflightError):
            probe.encrypt(report, "invalid")


if __name__ == "__main__":
    unittest.main()
