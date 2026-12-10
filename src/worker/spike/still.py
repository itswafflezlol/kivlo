"""Render single stills at given times for eyeballing.
Usage: .venv/Scripts/python.exe spike/still.py t1 t2 ..."""
import json
import sys
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from playwright.sync_api import sync_playwright  # noqa: E402

scene = Path(__file__).resolve().parents[1] / "kivlo_worker" / "render" / "scene"
plan = json.loads((Path(__file__).parent / "spike_plan.json").read_text())

srv = ThreadingHTTPServer(("127.0.0.1", 0),
                          partial(SimpleHTTPRequestHandler, directory=str(scene)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.on("pageerror", lambda e: print("PAGEERROR", str(e)[:400]))
    pg.goto(f"http://127.0.0.1:{port}/index.html")
    pg.wait_for_function("window.__ready === true")
    print("seconds:", pg.evaluate("p => window.__loadPlan(p)", plan))
    import base64
    for i, t in enumerate(sys.argv[1:] or ["2", "7.5", "12", "17.5"]):
        data = pg.evaluate(
            "t => {window.__renderFrame(t);"
            "return document.getElementById('gl').toDataURL('image/png')}", float(t))
        (Path(__file__).parent / f"still{i}_{t}.png").write_bytes(
            base64.b64decode(data.split(",", 1)[1]))
    b.close()
srv.shutdown()
