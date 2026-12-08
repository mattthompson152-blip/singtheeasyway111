import os
from pathlib import Path
import subprocess
import tempfile
import unittest

SCRIPT = Path(__file__).with_name("check_approved_worker.sh").resolve()
MOCK_GIT = """#!/usr/bin/env python3
import os
import sys
args = sys.argv[1:]
scenario = os.environ["SCENARIO"]
if args[0] == "merge-base":
    sys.exit(1 if scenario == "missing-baseline" else 0)
if args[0] == "diff":
    if ":(exclude)worker/src/config.js" not in args:
        sys.exit(0 if scenario == "original" else 1)
    sys.exit(1 if scenario == "other-worker-change" else 0)
if args[0] == "rev-parse":
    if args[1].endswith(":worker/src/config.js"):
        print("wrong" if scenario == "wrong-config" else "c917a7aa867f129e6668fe72b3d9794ed3751b61")
    elif args[1].endswith(":worker/test/worker.test.js"):
        print("wrong" if scenario == "wrong-tests" else "c749a96c1150e5aa8b3e586489599f2cf71147ce")
    else:
        sys.exit(1)
else:
    sys.exit(1)
"""


class ApprovedWorkerTests(unittest.TestCase):
    def check_scenario(self, scenario):
        with tempfile.TemporaryDirectory() as directory:
            git = Path(directory) / "git"
            git.write_text(MOCK_GIT)
            git.chmod(0o700)
            env = {**os.environ, "PATH": directory + os.pathsep + os.environ["PATH"], "SCENARIO": scenario}
            return subprocess.run(["bash", str(SCRIPT)], env=env, capture_output=True).returncode

    def test_accepts_original_and_exact_mapping(self):
        for scenario in ("original", "mapping"):
            self.assertEqual(self.check_scenario(scenario), 0)

    def test_rejects_unreviewed_or_incomplete_source(self):
        for scenario in ("missing-baseline", "other-worker-change", "wrong-config", "wrong-tests"):
            self.assertNotEqual(self.check_scenario(scenario), 0)


if __name__ == "__main__":
    unittest.main()
