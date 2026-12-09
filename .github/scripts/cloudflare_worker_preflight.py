"""Read-only, fail-closed comparison of the booking Worker and repository."""

import base64
import binascii
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import tomllib
import urllib.error
import urllib.request

WORKER = "singtheeasyway-booking-tracker"
SECRET_NAMES = ("WEBHOOK_SECRET", "JOTFORM_API_KEY", "GA4_API_SECRET", "STRIPE_RESTRICTED_API_KEY")
STRIPE_RUNTIME_VARS = (
    "STRIPE_VERIFIER_ENABLED",
    "STRIPE_EXPECTED_LIVEMODE",
    "STRIPE_EXPECTED_ACCOUNT_ID",
    "STRIPE_ACCOUNT_SCOPE_CONFIRMED",
)
STRIPE_ACCOUNT_ID_RE = re.compile(r"^acct_[A-Za-z0-9]+$")
ID_RE = re.compile(r"^[0-9a-f]{32}$")
VERSION_RE = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")


class PreflightError(ValueError):
    pass


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def fetch_result(path, token):
    request = urllib.request.Request(
        "https://api.cloudflare.com/client/v4" + path,
        headers={"Authorization": "Bearer " + token, "Accept": "application/json"},
        method="GET",
    )
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=30) as response:
            data = json.load(response)
    except (urllib.error.URLError, TimeoutError, ValueError, OSError):
        raise PreflightError("Cloudflare read failed; check account ID, token permissions and API availability") from None
    if not isinstance(data, dict) or data.get("success") is not True:
        raise PreflightError("Cloudflare did not confirm the read request")
    return data.get("result")


def active_version(result):
    if not isinstance(result, dict) or not isinstance(result.get("deployments"), list) or not result["deployments"]:
        raise PreflightError("No verifiable deployment found")
    deployments = result["deployments"]
    if any(not isinstance(d, dict) or not isinstance(d.get("created_on"), str) for d in deployments):
        raise PreflightError("Deployment metadata is incomplete")
    latest = max(deployments, key=lambda d: d["created_on"])
    versions = latest.get("versions")
    if (not isinstance(versions, list) or len(versions) != 1
            or not isinstance(versions[0], dict) or versions[0].get("percentage") != 100):
        raise PreflightError("Deployment is split or its active version cannot be established")
    version_id = versions[0].get("version_id")
    if not isinstance(version_id, str) or not VERSION_RE.fullmatch(version_id):
        raise PreflightError("Active version ID is invalid")
    return version_id


def inspect_version(version, expected_id, config, baseline, diagnostic):
    messages = []
    blockers = []
    if not isinstance(version, dict) or version.get("id") != expected_id:
        raise PreflightError("Version metadata does not match the deployed version")

    if str(version.get("compatibility_date", "")).split("T")[0] != str(config["compatibility_date"]):
        blockers.append("Compatibility date differs or is unavailable")
    if version.get("compatibility_flags"):
        blockers.append("Live compatibility flags require review")
    if version.get("migration_tag") != "v1":
        blockers.append("Durable Object migration tag differs or is unavailable")
    for field in ("assets", "containers", "limits", "placement", "observability", "logpush", "tail_consumers"):
        if version.get(field):
            blockers.append("Live " + field + " settings require private review")
    usage_model = version.get("usage_model")
    if usage_model == "standard":
        messages.append("usage_model=standard has no effect after Workers Standard Pricing rollout")
    elif usage_model not in (None, ""):
        blockers.append("Live usage_model value requires private review")

    bindings = version.get("bindings")
    if not isinstance(bindings, list) or any(not isinstance(b, dict) or not isinstance(b.get("name"), str) for b in bindings):
        raise PreflightError("Binding metadata is unavailable")
    names = [b["name"] for b in bindings]
    if len(set(names)) != len(names):
        raise PreflightError("Binding names are ambiguous")
    by_name = {b["name"]: b for b in bindings}
    expected_names = set(config["vars"]) | set(SECRET_NAMES) | set(STRIPE_RUNTIME_VARS) | {"SUBMISSION_DEDUPE"}
    if set(names) - expected_names:
        blockers.append("Additional live binding names require private review")
    for name in SECRET_NAMES:
        if by_name.get(name, {}).get("type") == "secret_text":
            messages.append(name + ": secret binding present; value unavailable")
        else:
            blockers.append(name + ": secret binding missing or unexpected type")
    for name, value in config["vars"].items():
        binding = by_name.get(name, {})
        if binding.get("type") == "plain_text" and binding.get("text") == value:
            messages.append(name + ": matches repository")
        else:
            blockers.append(name + ": missing, different type or different value")
    for name in STRIPE_RUNTIME_VARS:
        binding = by_name.get(name, {})
        if binding.get("type") != "plain_text":
            blockers.append(name + ": required plain-text Stripe setting is missing or has the wrong type")
            continue
        value = binding.get("text")
        if name == "STRIPE_EXPECTED_ACCOUNT_ID":
            valid = isinstance(value, str) and STRIPE_ACCOUNT_ID_RE.fullmatch(value) is not None
        else:
            valid = value == "true"
        if valid:
            messages.append(name + ": required release setting present; value withheld")
        else:
            blockers.append(name + ": required release setting is absent or invalid")
    durable = by_name.get("SUBMISSION_DEDUPE", {})
    if (durable.get("type") != "durable_object_namespace"
            or durable.get("class_name") != "SubmissionDedupe"
            or durable.get("script_name") not in (None, "", WORKER)):
        blockers.append("SUBMISSION_DEDUPE: missing or different Durable Object binding")
    else:
        messages.append("SUBMISSION_DEDUPE: expected Durable Object binding")

    modules = version.get("modules")
    main = version.get("main_module")
    if not isinstance(modules, list) or len(modules) != 1 or not isinstance(modules[0], dict) or modules[0].get("name") != main:
        blockers.append("Live code modules cannot be compared safely")
    else:
        try:
            content = base64.b64decode(modules[0]["content_base64"], validate=True)
        except (KeyError, TypeError, ValueError, binascii.Error):
            blockers.append("Live code content is unavailable")
        else:
            if content == baseline:
                messages.append("Live code matches locally bundled pre-diagnostic source")
            elif content == diagnostic:
                messages.append("Live code matches locally bundled diagnostic source")
            else:
                blockers.append("Live code differs from both local bundles or was bundled differently")
    return messages, blockers


def private_report(version, baseline, diagnostic):
    usage = version.get("usage_model")
    usage = usage if isinstance(usage, str) and usage in ("standard", "bundled", "unbound") else (
        "absent" if "usage_model" not in version else "null" if usage is None else "other"
    )
    comparison = "unavailable"
    modules = version.get("modules")
    main_module = version.get("main_module")
    if (isinstance(main_module, str) and isinstance(modules, list) and len(modules) == 1
            and isinstance(modules[0], dict) and modules[0].get("name") == main_module):
        try:
            live = base64.b64decode(modules[0]["content_base64"], validate=True)
            if live == baseline:
                comparison = "baseline_exact"
            elif live == diagnostic:
                comparison = "diagnostic_exact"
            else:
                data = json.dumps({
                    "live": live.decode("utf-8"),
                    "baseline": baseline.decode("utf-8"),
                    "diagnostic": diagnostic.decode("utf-8"),
                })
                result = subprocess.run(
                    ["node", str(Path(__file__).with_name("normalize_worker_bundle.cjs"))],
                    input=data, text=True, capture_output=True, timeout=30, check=False,
                )
                if result.returncode == 0 and result.stdout in ("baseline", "diagnostic", "both", "different"):
                    comparison = "normalized_" + result.stdout
        except (KeyError, TypeError, ValueError, UnicodeDecodeError, binascii.Error, OSError, subprocess.TimeoutExpired):
            pass
    return {"version": version["id"], "usage_model": usage, "comparison": comparison}


def encrypt_report(report, encoded_key):
    try:
        key = base64.b64decode(encoded_key, validate=True)
        if len(key) > 4096:
            raise ValueError("Public key is too large")
        with tempfile.TemporaryDirectory() as directory:
            key_path = Path(directory) / "report-public.pem"
            key_path.write_bytes(key)
            result = subprocess.run(
                ["openssl", "pkeyutl", "-encrypt", "-pubin", "-inkey", str(key_path),
                 "-pkeyopt", "rsa_padding_mode:oaep", "-pkeyopt", "rsa_oaep_md:sha256",
                 "-pkeyopt", "rsa_mgf1_md:sha256"],
                input=json.dumps(report, separators=(",", ":")).encode(),
                capture_output=True, timeout=30, check=False,
            )
        if result.returncode != 0 or not result.stdout:
            raise ValueError("Encryption failed")
        return base64.b64encode(result.stdout).decode("ascii")
    except (ValueError, binascii.Error, OSError, subprocess.TimeoutExpired):
        raise PreflightError("Private report encryption failed; no private findings were logged") from None


def main():
    token = os.environ.get("CLOUDFLARE_API_TOKEN", "")
    account = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "")
    if not token or not ID_RE.fullmatch(account):
        raise PreflightError("Cloudflare token or valid account ID is missing")
    with open("worker/wrangler.toml", "rb") as f:
        config = tomllib.load(f)
    if config.get("name") != WORKER:
        raise PreflightError("Repository Worker name differs from the expected Worker")
    baseline = Path(os.environ["BASELINE_BUNDLE"]).read_bytes()
    diagnostic = Path(os.environ["DIAGNOSTIC_BUNDLE"]).read_bytes()
    root = f"/accounts/{account}/workers"
    version_id = active_version(fetch_result(f"{root}/scripts/{WORKER}/deployments", token))
    version = fetch_result(f"{root}/workers/{WORKER}/versions/{version_id}?include=modules", token)
    messages, blockers = inspect_version(version, version_id, config, baseline, diagnostic)
    print("Active Worker version:", version_id)
    for message in messages:
        print("CHECK:", message)
    for blocker in blockers:
        print("BLOCKER:", blocker)
    public_key = os.environ.get("REPORT_PUBLIC_KEY", "")
    report_unavailable = False
    if public_key:
        report = private_report(version, baseline, diagnostic)
        print("ENCRYPTED_PRIVATE_REPORT:", encrypt_report(report, public_key))
        if report["comparison"] == "unavailable":
            print("BLOCKER: Private code normalization was unavailable")
            report_unavailable = True
    print("Deployment is not cleared: secret values, complete deployment settings and future preservation remain unverified.")
    return 1 if blockers or report_unavailable else 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except PreflightError as error:
        print("BLOCKER:", error)
        sys.exit(1)
    except (ValueError, KeyError, OSError, TypeError):
        print("BLOCKER: preflight could not safely establish the Worker state; inspect access and configuration privately.")
        sys.exit(1)
