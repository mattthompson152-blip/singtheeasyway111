import os
from pathlib import Path
import subprocess
import tempfile
import unittest

SCRIPT = Path(__file__).with_name("check_approved_worker.sh").resolve()
REPO = SCRIPT.parents[2]
APPROVED = "7a04e3c3918be68fc35454e5699b82d8472a9587"
MOCK_GIT = """#!/usr/bin/env python3
import os
import sys
args = sys.argv[1:]
scenario = os.environ["SCENARIO"]
baseline = {
    "worker/src/config.js": "baseline-config",
    "worker/src/index.js": "baseline-index",
    "worker/src/dedupe.js": "baseline-dedupe",
    "worker/src/payment.js": "baseline-payment",
    "worker/src/stripe.js": "baseline-stripe",
    "worker/test/helpers.js": "baseline-helpers",
    "worker/test/stripe.test.js": "baseline-stripe-tests",
    "worker/test/worker.test.js": "baseline-tests",
    "worker/CONFIG_PRESENCE_DIAGNOSTIC.md": "baseline-diagnostic-doc",
    "worker/wrangler.toml": "baseline-wrangler",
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
verifier = {
    **baseline,
    "worker/CONFIG_PRESENCE_DIAGNOSTIC.md": "efb24a0df53d96709c2a5b2ffb58c2d97352a965",
    "worker/src/config.js": "b01b9e96b18ea5531349fa7a2ff2eaee710b3a04",
    "worker/src/dedupe.js": "17af0bab39e38bb0a6ba7cb0e65a586d658efe1e",
    "worker/src/index.js": "fdc8414e1383d1971b58aa676c56727b7c88ef23",
    "worker/src/payment.js": "f59d7409fe51cff4d33670e9be752c89e2218e93",
    "worker/src/stripe.js": "00f763e9c720513e683faeb03e45a67b349454ad",
    "worker/test/helpers.js": "4324ab6ad59f5d079138f33c60c847a8fef59734",
    "worker/test/stripe.test.js": "bf5fa6de2e80ad5f596e7979f2985062781fbcab",
    "worker/test/worker.test.js": "7e86ffcb6fbbd070bb3ec48a6ed3d69724f0544a",
    "worker/wrangler.toml": "9c8436ca850e681cbe8661b41da4251c36920368",
}
consultation = {
    **verifier,
    "worker/src/dedupe.js": "482ad3629dbcc7784aeb178553f1b0fb6357db70",
    "worker/src/index.js": "d52c018f13ff3856deba16d938d0a90c6906f8c2",
    "worker/test/worker.test.js": "3773562317eb655e99fd2b36c4bbc476c6dd9d03",
}
application = {
    **consultation,
    "worker/package.json": "81347979d764ad2fdc3a3690c2727adbc41cc1eb",
    "worker/src/stripe.js": "b6d7afbc5fb6d76e1be6c2392d49105474ab2e7d",
    "worker/test/client.test.js": "97569555804a2dfb7785090dcef8ce7de1a7851c",
    "worker/test/stripe.test.js": "885f2cd289775d450fa0884b95fecc53dd1159fb",
    "worker/wrangler.toml": "af5ef7d533209641190faf5f76c527f891018381",
}
jotform = {
    **application,
    "worker/src/index.js": "17d1df93cd5ea5af56e9a862786bd2dfe19d495b",
    "worker/src/payment.js": "0042a611c5e66fea0645574627fa87cf842adbf2",
    "worker/test/worker.test.js": "a2520b5100536c351974e9b6880d52a1fda9c1ce",
}
files = dict(jotform if scenario.startswith("jotform") else application if scenario.startswith("application") else
             verifier if scenario.startswith("verifier") else
             consultation if scenario.startswith("consultation") else
             mapping if scenario in ("mapping", "wrong-config", "wrong-tests", "mapping-wrong-mode") else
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
elif scenario == "verifier-wrong-stripe":
    files["worker/src/stripe.js"] = "wrong"
elif scenario == "verifier-wrong-payment":
    files["worker/src/payment.js"] = "wrong"
elif scenario == "verifier-wrong-wrangler":
    files["worker/wrangler.toml"] = "wrong"
elif scenario == "verifier-extra-change":
    files["worker/extra.js"] = "unreviewed"
elif scenario == "consultation-wrong-index":
    files["worker/src/index.js"] = "wrong"
elif scenario == "consultation-wrong-dedupe":
    files["worker/src/dedupe.js"] = "wrong"
elif scenario == "consultation-wrong-tests":
    files["worker/test/worker.test.js"] = "wrong"
elif scenario == "consultation-extra-change":
    files["worker/extra.js"] = "unreviewed"
elif scenario == "jotform-wrong-payment":
    files["worker/src/payment.js"] = "wrong"
elif scenario == "jotform-wrong-index":
    files["worker/src/index.js"] = "wrong"
elif scenario == "jotform-wrong-tests":
    files["worker/test/worker.test.js"] = "wrong"
elif scenario == "jotform-extra-change":
    files["worker/extra.js"] = "unreviewed"
elif scenario == "application-wrong-stripe":
    files["worker/src/stripe.js"] = "wrong"
elif scenario == "application-wrong-index":
    files["worker/src/index.js"] = "wrong"
elif scenario == "application-wrong-wrangler":
    files["worker/wrangler.toml"] = "wrong"
elif scenario == "application-wrong-package":
    files["worker/package.json"] = "wrong"
elif scenario == "application-wrong-tests":
    files["worker/test/stripe.test.js"] = "wrong"
elif scenario == "application-empty-blob":
    files["worker/src/stripe.js"] = ""
elif scenario == "application-extra-change":
    files["worker/extra.js"] = "unreviewed"
elif scenario == "application-missing-package":
    del files["worker/package.json"]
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
        mode = "100755" if (
            (scenario == "mapping-wrong-mode" and path == "worker/src/config.js") or
            (scenario == "wrong-diagnostic-mode" and path == "worker/src/index.js") or
            (scenario == "verifier-wrong-mode" and path == "worker/src/stripe.js") or
            (scenario == "consultation-wrong-mode" and path == "worker/src/index.js") or
            (scenario == "application-wrong-mode" and path == "worker/src/stripe.js")
        ) else "100644"
        print(f"{mode} blob {files[path]}\t{path}")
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
        for scenario in ("original", "mapping", "diagnostic", "verifier", "consultation", "application", "jotform"):
            with self.subTest(scenario=scenario):
                self.assertEqual(self.check_scenario(scenario), 0)

    def test_rejects_unreviewed_or_incomplete_source(self):
        for scenario in (
            "missing-baseline", "other-worker-change", "wrong-config", "wrong-tests",
            "mapping-wrong-mode",
            "wrong-diagnostic-index", "wrong-diagnostic-tests", "wrong-diagnostic-doc",
            "missing-diagnostic-doc", "wrong-diagnostic-mode", "combined-mapping-diagnostic",
            "verifier-wrong-stripe", "verifier-wrong-payment", "verifier-extra-change",
            "verifier-wrong-mode", "verifier-wrong-wrangler",
            "consultation-wrong-index", "consultation-wrong-dedupe",
            "consultation-wrong-tests", "consultation-extra-change",
            "consultation-wrong-mode",
            "application-wrong-stripe", "application-wrong-index",
            "application-wrong-wrangler", "application-wrong-package",
            "application-wrong-tests", "application-empty-blob",
            "application-extra-change", "application-missing-package",
            "application-wrong-mode",
            "jotform-wrong-payment", "jotform-wrong-index", "jotform-wrong-tests",
            "jotform-extra-change",
        ):
            with self.subTest(scenario=scenario):
                self.assertNotEqual(self.check_scenario(scenario), 0)

    def test_malformed_ref_cannot_bypass_guard(self):
        for ref in ("not-a-ref", "--help", "HEAD~9999"):
            with self.subTest(ref=ref):
                result = subprocess.run(["bash", str(SCRIPT), ref], cwd=REPO, capture_output=True)
                self.assertNotEqual(result.returncode, 0)

    def test_real_approved_tree_and_unreviewed_mutations(self):
        with tempfile.TemporaryDirectory() as directory:
            repo = Path(directory) / "repo"
            subprocess.run(
                ["git", "clone", "--quiet", "--shared", "--no-checkout", str(REPO), str(repo)],
                check=True, capture_output=True,
            )

            def git(*args, env=None, input=None):
                return subprocess.run(
                    ["git", *args], cwd=repo, env=env, input=input,
                    text=True, capture_output=True, check=True,
                ).stdout.strip()

            def check(ref):
                return subprocess.run(["bash", str(SCRIPT), ref], cwd=repo, capture_output=True).returncode

            self.assertEqual(check(APPROVED), 0, "approved merged tree must pass the real guard")
            index_blob = git("rev-parse", f"{APPROVED}:worker/src/index.js")
            dedupe_blob = git("rev-parse", f"{APPROVED}:worker/src/dedupe.js")
            extra_blob = git("hash-object", "-w", "--stdin", input="unreviewed\n")
            env = {
                **os.environ,
                "GIT_INDEX_FILE": str(Path(directory) / "index"),
                "GIT_AUTHOR_NAME": "Guard Test",
                "GIT_AUTHOR_EMAIL": "guard-test@example.invalid",
                "GIT_COMMITTER_NAME": "Guard Test",
                "GIT_COMMITTER_EMAIL": "guard-test@example.invalid",
            }
            mutations = {
                "swapped blobs": [
                    ("100644", dedupe_blob, "worker/src/index.js"),
                    ("100644", index_blob, "worker/src/dedupe.js"),
                ],
                "changed blob": [("100644", extra_blob, "worker/src/index.js")],
                "changed mode": [("100755", index_blob, "worker/src/index.js")],
                "extra file": [("100644", extra_blob, "worker/unreviewed.js")],
            }
            for name, changes in mutations.items():
                with self.subTest(name=name):
                    git("read-tree", APPROVED, env=env)
                    for mode, blob, path in changes:
                        git("update-index", "--add", "--cacheinfo", mode, blob, path, env=env)
                    tree = git("write-tree", env=env)
                    commit = git("commit-tree", tree, "-p", APPROVED, env=env, input=name)
                    self.assertNotEqual(check(commit), 0, f"{name} must be rejected")


if __name__ == "__main__":
    unittest.main()
