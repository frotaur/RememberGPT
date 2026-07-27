import http.server
import functools
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=".")
with http.server.HTTPServer(("", PORT), handler) as httpd:
    print(f"\033[1;36m  Serving at http://localhost:{PORT}\033[0m")
    httpd.serve_forever()
