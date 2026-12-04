#!/usr/bin/env python3
"""
VedicWisdom Weekly Auto-Heal & System Health Check
--------------------------------------------------
Verifies live endpoints on https://www.vedicwisdom.world:
  1. Homepage (/)
  2. KP Insights Hub (/kp-insights)
  3. Sitemap (/sitemap.xml) & Robots (/robots.txt)
  4. System Health API (/api/health)
  5. Placidus Kundli Calculation API (/api/kundli/calculate)
  6. Payment Order API (/api/create-order)

If any check fails, writes a detailed root-cause and remediation report to
logs/health_report.md so GitHub Actions can commit and alert the maintainer.
"""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
REPORT_PATH = BASE_DIR / "logs" / "health_report.md"
BASE_URL = "https://www.vedicwisdom.world"
USER_AGENT = "VedicWisdom-HealthCheck/1.0"


def check_endpoint(
    name: str,
    url: str,
    method: str = "GET",
    payload: dict[str, Any] | None = None,
    expected_json_key: str | None = None,
    remediation: str = "",
) -> dict[str, Any]:
    """Perform an HTTP check and return structured result."""
    data_bytes = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"User-Agent": USER_AGENT}
    if data_bytes is not None:
        headers["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            status = resp.status
            body = resp.read().decode("utf-8", errors="replace")
            if status != 200:
                return {
                    "name": name,
                    "url": url,
                    "ok": False,
                    "status": status,
                    "error": f"Unexpected HTTP status {status}",
                    "remediation": remediation,
                }
            if expected_json_key:
                parsed = json.loads(body)
                if not parsed.get(expected_json_key):
                    return {
                        "name": name,
                        "url": url,
                        "ok": False,
                        "status": status,
                        "error": f"JSON response missing truthy '{expected_json_key}' field",
                        "remediation": remediation,
                    }
            return {"name": name, "url": url, "ok": True, "status": status}
    except urllib.error.HTTPError as http_err:
        return {
            "name": name,
            "url": url,
            "ok": False,
            "status": http_err.code,
            "error": f"HTTP {http_err.code}: {http_err.reason}",
            "remediation": remediation,
        }
    except Exception as exc:
        return {
            "name": name,
            "url": url,
            "ok": False,
            "status": 0,
            "error": str(exc),
            "remediation": remediation,
        }


def run_health_checks() -> int:
    checks = [
        check_endpoint(
            name="Homepage (/)",
            url=f"{BASE_URL}/",
            remediation="Verify Vercel production deployment and domain DNS for www.vedicwisdom.world.",
        ),
        check_endpoint(
            name="KP Insights Hub (/kp-insights)",
            url=f"{BASE_URL}/kp-insights",
            remediation="Verify data/kp_insights.json is valid JSON and /kp-insights page builds cleanly.",
        ),
        check_endpoint(
            name="XML Sitemap (/sitemap.xml)",
            url=f"{BASE_URL}/sitemap.xml",
            remediation="Check app/sitemap.ts and ensure data/kp_insights.json is readable at runtime.",
        ),
        check_endpoint(
            name="Robots.txt (/robots.txt)",
            url=f"{BASE_URL}/robots.txt",
            remediation="Check app/robots.ts configuration.",
        ),
        check_endpoint(
            name="System Health API (/api/health)",
            url=f"{BASE_URL}/api/health",
            remediation="Inspect Vercel serverless function logs for /api/health.",
        ),
        check_endpoint(
            name="Placidus Kundli Calculation API (/api/kundli/calculate)",
            url=f"{BASE_URL}/api/kundli/calculate",
            method="POST",
            payload={
                "name": "HealthCheck",
                "dateOfBirth": "1990-05-15",
                "timeOfBirth": "10:30",
                "placeName": "New Delhi, India",
                "latitude": 28.6139,
                "longitude": 77.209,
                "timezone": 5.5,
                "ayanamsa": "KP_NEW",
            },
            expected_json_key="success",
            remediation="Check lib/master-kundli-engine.ts, sweph/astronomy-engine bindings, and Vercel function timeout.",
        ),
        check_endpoint(
            name="Payment Order API (/api/create-order)",
            url=f"{BASE_URL}/api/create-order",
            method="POST",
            payload={
                "productType": "credits_3",
                "currency": "INR",
                "uid": "health_check",
            },
            expected_json_key="success",
            remediation="Check app/api/create-order/route.ts and Razorpay/Stripe/PayPal env vars in Vercel.",
        ),
    ]

    failures = [c for c in checks if not c["ok"]]
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

    for c in checks:
        mark = "OK" if c["ok"] else "FAIL"
        print(f"[{mark}] {c['name']} -> HTTP {c['status']} {c.get('error', '')}")

    if failures:
        REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
        lines = [
            "# VedicWisdom System Health Report (Issues Detected)",
            "",
            f"- **Checked At:** {now_str}",
            f"- **Target:** {BASE_URL}",
            f"- **Total Checks:** {len(checks)} | **Failed:** {len(failures)}",
            "",
            "## Failed Endpoints & Remediation",
            "",
        ]
        for f in failures:
            lines.extend(
                [
                    f"### {f['name']}",
                    f"- **URL:** `{f['url']}`",
                    f"- **Status:** `{f['status']}`",
                    f"- **Error / Root Cause:** {f['error']}",
                    f"- **Recommended Fix:** {f['remediation']}",
                    "",
                ]
            )
        REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")
        print(f"[ALERT] Wrote failure details to {REPORT_PATH}")
        return 1

    print("[PASS] All live endpoints returned 200 OK.")
    return 0


if __name__ == "__main__":
    sys.exit(run_health_checks())
