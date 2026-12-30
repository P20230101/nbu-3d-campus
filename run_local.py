#!/usr/bin/env python3
"""Zero-dependency local static server for NBU 3D Interactive Campus (Windows / macOS / Linux)."""
from __future__ import annotations

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socket
import threading
import time
import webbrowser

SITE_DIR = Path(__file__).resolve().parent / "site"


class _QuietHandler(SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def _pick_port(host: str, preferred: int) -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.2)
        if s.connect_ex((host, preferred)) != 0:
            return preferred
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind((host, 0))
        return int(s.getsockname()[1])


def main() -> None:
    parser = argparse.ArgumentParser(description="Serve NBU 3D Interactive Campus locally (no CORS issues).")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--page", default="index.html", choices=("index.html", "naifrog.html", "nbu_gta6_showcase.html"))
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()

    if not SITE_DIR.is_dir():
        raise SystemExit(f"[ERROR] site/ directory not found at {SITE_DIR}")

    port = _pick_port(args.host, args.port)
    url = f"http://{args.host}:{port}/{args.page}"
    handler = partial(_QuietHandler, directory=str(SITE_DIR))
    server = ThreadingHTTPServer((args.host, port), handler)
    print(f"Serving NBU 3D Interactive Campus at {url}")
    print("Press Ctrl+C to stop.")
    if not args.no_browser:
        threading.Thread(target=lambda: (time.sleep(0.6), webbrowser.open(url)), daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
