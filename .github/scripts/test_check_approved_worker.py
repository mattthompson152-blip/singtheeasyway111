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
baseline = {
    "worker/src/config.js": "baseline-config",
    "worker/src/index.js": "baseline-index",
    "worker/test/worker.test.js": "baseline-tests",
}
mapping = {
    **baseline,
    "worker/src/config.js": "c917a7aa867f129e6668fe72b3d9794ed3751b61",
    "worker/test/worker.test.js": "c749a96c1150e5aa8b3e586489599f2cf71147ce",
}
diagnostic = {
    **baseline,
    "worker/src/index.js": "77cb3e8bb142f915a2dde094283e95dbbf1213e4",
    "worker/test/worker.test.js": "b3efd752fe042b20cac109b8ac151e3b54369d18",
    "worker/CONFIG_PRESENCE_DIAGNOSTIC.md": "efb24a0df53d96709c2a5b2ffb58c2d97352a965",
}
files = dict(mapping if scenario in ("mapping", "wrong-config", "wrong-tests") else
             baseline if scenario in ("original", "missing-baseline") else diagnostic)
if scenario == "wrong-config":
    files["worker/src/config.js"] = "wrong"
elif scenario in ("wrong-tests", "wrong-diagnostic-tests"):
    files["worker/test/worker.test.js"] = "wrong"
elif scenario == "wrong-diagnostic-index":
    files["worker/src/index.js"] = "wrong"
elif scenario == "wrong-diagnostic-doc":
    files["worker/CONFIG_PRESENCE_DIAGNOSTIC.md"] = "wrong"
elif scenario == "missing-diagnostic-doc":
    del files["worker/CONFIG_PRESENCE_DIAGNOSTIC.md"]
elif scenario == "other-worker-change":
    files["worker/extra.js"] = "unreviewed"
elif scenario == "combined-mapping-diagnostic":
    files["worker/src/config.js"] = mapping["worker/src/config.js"]
if args[0] == "merge-base":
    sys.exit(1 if scenario == "missing-baseline" else 0)
if args[0] == "diff":
    excluded = {arg[len(":(exclude)"):] for arg in args if arg.startswith(":(exclude)")}
    changed = {path for path in baseline.keys() | files.keys()
               if baseline.get(path) != files.get(path)}
    sys.exit(1 if changed - excluded else 0)
if args[0] == "rev-parse":
    path = args[1].split(":", 1)[1]
    if path not in files:
        sys.exit(1)
    print(files[path])
elif args[0] == "ls-tree":
    path = args[-1]
    if path in files:
        mode = "100755" if scenario == "wrong-diagnostic-mode" and path == "worker/src/index.js" else "100644"
        print(f"{mode} blob {files[path]}\\t{path}")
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

    def test_accepts_original_exact_mapping_and_exact_diagnostic(self):
        for scenario in ("original", "mapping", "diagnostic"):
            with self.subTest(scenario=scenario):
                self.assertEqual(self.check_scenario(scenario), 0)

    def test_rejects_unreviewed_or_incomplete_source(self):
        for scenario in (
            "missing-baseline", "other-worker-change", "wrong-config", "wrong-tests",
            "wrong-diagnostic-index", "wrong-diagnostic-tests", "wrong-diagnostic-doc",
            "missing-diagnostic-doc", "wrong-diagnostic-mode", "combined-mapping-diagnostic",
        ):
            with self.subTest(scenario=scenario):
                self.assertNotEqual(self.check_scenario(scenario), 0)


if __name__ == "__main__":
    unittest.main()
