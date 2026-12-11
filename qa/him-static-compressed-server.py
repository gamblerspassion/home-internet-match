"""Loopback-only static delivery rehearsal with negotiated gzip.
No application server, SSR, deployment, external writes, or customer submissions.
This models compressed delivery, not a specific production CDN or its cache.
"""
import argparse
import gzip
import io
import os
from functools import lru_cache
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

@lru_cache(maxsize=128)
def encoded(path, mtime_ns, size):
    return gzip.compress(Path(path).read_bytes(), compresslevel=6, mtime=0)

class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def send_head(self):
        path = Path(self.translate_path(self.path))
        if path.is_dir():
            if not urlsplit(self.path).path.endswith("/"):
                return super().send_head()
            path = path / "index.html"
        if not path.is_file():
            return super().send_head()
        kind = self.guess_type(str(path))
        text = kind.startswith("text/") or kind in (
            "application/javascript", "application/json", "application/xml",
            "application/manifest+json", "image/svg+xml",
        )
        encodings = self.headers.get("Accept-Encoding", "").lower()
        quality = {}
        for token in encodings.split(","):
            name, _, params = token.strip().partition(";")
            try:
                quality[name.strip()] = float(params.split("=", 1)[1]) if params.strip().startswith("q=") else 1.0
            except (ValueError, IndexError):
                quality[name.strip()] = 0
        stat = path.stat()
        if not text or stat.st_size < 256 or quality.get("gzip", quality.get("*", 0)) <= 0 or self.headers.get("Range"):
            return super().send_head()
        data = encoded(str(path), stat.st_mtime_ns, stat.st_size)
        if len(data) >= stat.st_size:
            return super().send_head()
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Last-Modified", self.date_time_string(stat.st_mtime))
        self.end_headers()
        return io.BytesIO(data)

    def do_POST(self):
        self.send_error(405, "Read-only static audit")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--directory", required=True)
    parser.add_argument("--port", type=int, default=4173)
    args = parser.parse_args()
    root = Path(args.directory).resolve()
    if not (root / "index.html").is_file():
        parser.error("Missing static index.html")
    os.chdir(root)
    print("Compressed static audit server: 127.0.0.1:" + str(args.port), flush=True)
    ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()
