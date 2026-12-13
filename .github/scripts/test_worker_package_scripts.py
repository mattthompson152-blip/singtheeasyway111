import json
import pathlib
import unittest

SCRIPTS = json.loads(
    (pathlib.Path(__file__).resolve().parents[2] / "worker" / "package.json").read_text()
)["scripts"]


class WorkerPackageScripts(unittest.TestCase):
    def test_no_direct_deploy_script(self):
        self.assertNotIn("deploy", SCRIPTS)

    def test_upload_preserves_vars_and_never_activates(self):
        cmd = SCRIPTS["upload-version"]
        self.assertIn("wrangler versions upload", cmd)
        self.assertIn("--keep-vars", cmd)
        self.assertNotIn("--strict", cmd)
        self.assertNotIn("versions deploy", cmd)
        self.assertNotIn("wrangler deploy", cmd)


if __name__ == "__main__":
    unittest.main()
