"""Read-only private Worker preservation evidence; never print API data."""

import base64
import difflib
import json
import os
from pathlib import Path
import subprocess
import sys
import urllib.error
import urllib.request

import cloudflare_worker_preflight as preflight


def read(path, token):
    request = urllib.request.Request(
        "https://api.cloudflare.com/client/v4" + path,
        headers={"Authorization": "Bearer " + token, "Accept": "application/json"},
        method="GET",
    )
    try:
        with urllib.request.build_opener(preflight.NoRedirect()).open(request, timeout=30) as response:
            data = json.load(response)
        if not isinstance(data, dict) or data.get("success") is not True:
            return {"status": "api_error"}
        return {"status": "ok", "result": data.get("result"), "result_info": data.get("result_info")}
    except urllib.error.HTTPError as error:
        return {"status": "http_" + str(error.code)}
    except (urllib.error.URLError, TimeoutError, ValueError, OSError):
        return {"status": "read_error"}


def make_report(token, account, baseline):
    root = f"/accounts/{account}/workers"
    script = f"{root}/scripts/{preflight.WORKER}"
    before = preflight.active_version(preflight.fetch_result(script + "/deployments", token))
    version = preflight.fetch_result(f"{root}/workers/{preflight.WORKER}/versions/{before}?include=modules", token)
    if not isinstance(version, dict) or version.get("id") != before:
        raise preflight.PreflightError("Version metadata did not match active deployment")
    modules = version.get("modules")
    main = version.get("main_module")
    if (not isinstance(main, str) or not isinstance(modules, list) or len(modules) != 1
            or not isinstance(modules[0], dict) or modules[0].get("name") != main):
        raise preflight.PreflightError("Live module cannot be compared safely")
    live = base64.b64decode(modules[0]["content_base64"], validate=True).decode("utf-8")
    local = baseline.decode("utf-8")
    diff = "".join(difflib.unified_diff(local.splitlines(keepends=True), live.splitlines(keepends=True), n=0))
    if len(diff.encode()) > 100000:
        raise preflight.PreflightError("Private diff exceeds safe report limit")
    version_metadata = {k: v for k, v in version.items() if k not in ("modules", "bindings")}
    evidence = {}
    for label, path in {
        "settings": script + "/settings",
        "script_settings": script + "/script-settings",
        "subdomain": script + "/subdomain",
        "schedules": script + "/schedules",
        "namespaces": root + "/durable_objects/namespaces?per_page=100",
        "domains": root + "/domains?per_page=100",
        "zones": f"/zones?account.id={account}&per_page=100",
    }.items():
        evidence[label] = read(path, token)
    zones = evidence["zones"]
    if zones["status"] == "ok" and isinstance(zones["result"], list):
        zone_routes = []
        for zone in zones["result"]:
            zone_id = zone.get("id") if isinstance(zone, dict) else None
            if not isinstance(zone_id, str) or not preflight.ID_RE.fullmatch(zone_id):
                raise preflight.PreflightError("Zone metadata is invalid")
            zone_routes.append(read(f"/zones/{zone_id}/workers/routes?per_page=100", token))
        evidence["zone_routes"] = zone_routes
    after = preflight.active_version(preflight.fetch_result(script + "/deployments", token))
    return {
        "version_before": before,
        "version_after": after,
        "diff": diff,
        "version_metadata": version_metadata,
        "evidence": evidence,
    }


def encrypt(report, public_key):
    data = json.dumps({"publicKey": public_key, "report": report})
    result = subprocess.run(
        ["node", str(Path(__file__).with_name("encrypt_private_report.cjs"))],
        input=data, text=True, capture_output=True, timeout=30, check=False,
    )
    if result.returncode or not result.stdout:
        raise preflight.PreflightError("Could not encrypt private report")
    envelope = json.loads(result.stdout)
    if set(envelope) != {"key", "iv", "tag", "ciphertext"}:
        raise preflight.PreflightError("Encrypted report is invalid")
    return base64.b64encode(result.stdout.encode()).decode()


def main():
    token = os.environ.get("CLOUDFLARE_API_TOKEN", "")
    account = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "")
    key = os.environ.get("REPORT_PUBLIC_KEY", "")
    if not token or not preflight.ID_RE.fullmatch(account) or not key or len(key) > 6000:
        raise preflight.PreflightError("Token, account or report public key missing")
    report = make_report(token, account, Path(os.environ["BASELINE_BUNDLE"]).read_bytes())
    print("ENCRYPTED_PRESERVATION_REPORT:", encrypt(report, key))
    print("Preservation remains unverified; review private findings and deployment plan.")
    if report["version_before"] != report["version_after"]:
        raise preflight.PreflightError("Active version changed during inspection")


if __name__ == "__main__":
    try:
        main()
    except (preflight.PreflightError, ValueError, KeyError, TypeError, OSError, subprocess.SubprocessError):
        print("BLOCKER: Private preservation probe could not complete safely")
        sys.exit(1)
