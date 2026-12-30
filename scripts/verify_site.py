#!/usr/bin/env python3
"""Deterministic integrity, size, and zero-privacy-leak gate for NBU 3D Campus public repo."""
from __future__ import annotations

from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
MAX_FILE_BYTES = 95 * 1024 * 1024  # Safe margin under GitHub 100 MB limit
LEAK_RE = re.compile(r"[A-Za-z]:\\Users\\|[A-Za-z]:\\Workspace\\|29986|(?<![A-Za-z0-9_])\.dsh(?![A-Za-z0-9_-])|\u7834\u7532", re.IGNORECASE)


def main() -> int:
    required = [
        SITE / "index.html",
        SITE / "naifrog.html",
        SITE / "nbu_gta6_showcase.html",
        SITE / "nbu_campus_web.glb",
        SITE / "manifest.webmanifest",
        SITE / "sw.js",
        SITE / ".nojekyll",
        ROOT / "README.md",
        ROOT / "README_EN.md",
        ROOT / "LICENSE",
        ROOT / "run_local.py",
    ]
    missing = [str(p.relative_to(ROOT)) for p in required if not p.is_file()]
    if missing:
        print(f"[FAIL] Missing required files: {', '.join(missing)}", file=sys.stderr)
        return 1

    oversized: list[str] = []
    leaks: list[str] = []
    text_exts = {".html", ".js", ".css", ".json", ".webmanifest", ".md", ".py", ".yml", ".yaml", ".bat", ".sh"}
    for p in ROOT.rglob("*"):
        if not p.is_file() or ".git" in p.parts:
            continue
        if p.stat().st_size > MAX_FILE_BYTES:
            oversized.append(f"{p.relative_to(ROOT)} ({p.stat().st_size / 1048576:.1f} MB)")
        rel = p.relative_to(ROOT).as_posix()
        if rel != "scripts/verify_site.py" and p.suffix.lower() in text_exts:
            txt = p.read_text(encoding="utf-8", errors="ignore")
            if LEAK_RE.search(txt):
                leaks.append(rel)

    if oversized:
        print(f"[FAIL] Oversized files (>95 MB): {', '.join(oversized)}", file=sys.stderr)
        return 1
    if leaks:
        print(f"[FAIL] Personal path/token leak detected in: {', '.join(leaks)}", file=sys.stderr)
        return 1

    total_mb = sum(p.stat().st_size for p in SITE.rglob("*") if p.is_file()) / (1024 * 1024)
    print(f"[PASS] Verified NBU 3D Campus site ({total_mb:.1f} MB, 0 leaks, 0 oversized files)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
