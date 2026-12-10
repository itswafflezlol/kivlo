"""Three.js render engine: a headless Chromium page draws each frame
deterministically (window.__renderFrame(t)). Frames are encoded to H.264
inside the browser via WebCodecs and POSTed back as Annex-B chunks; FFmpeg
remuxes to MP4. Fallback when WebCodecs is unavailable: PNG readback piped
to libx264. Runs on CPU via SwiftShader — no GPU needed.
"""
import base64
import json
import logging
import shutil
import subprocess
import threading
import time
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

from .engine import RenderError, RenderStats

log = logging.getLogger("kivlo_worker.render")

SCENE_DIR = Path(__file__).parent / "scene"
FPS = 30
W, H = 1080, 1920
HARD_TIMEOUT_S = 20 * 60  # no job runs longer than this
BITRATE = 10_000_000      # ~75 MB/min source before optional re-encode


def _psutil():
    try:
        import psutil
        return psutil
    except ImportError:
        return None


class _Handler(SimpleHTTPRequestHandler):
    # chunk_n -> bytes, written by the page's encoder via POST /chunk?n=
    chunks: dict[int, bytes] = {}

    def log_message(self, *_a):
        pass

    def do_POST(self):
        if self.path.startswith("/chunk?"):
            n = int(self.headers.get("Content-Length", 0))
            idx = int(self.path.split("n=", 1)[1])
            _Handler.chunks[idx] = self.rfile.read(n)
            self.send_response(204)
            self.end_headers()
        else:
            self.send_response(404)
            self.end_headers()


class ThreeJsEngine:
    name = "threejs-chromium"

    def __init__(self, scene_dir: Path = SCENE_DIR, bitrate: int = BITRATE):
        self.scene_dir = scene_dir
        self.bitrate = bitrate

    def render(self, plan: dict, output_path: str,
               audio_path: str | None = None,
               on_progress=None) -> RenderStats:
        try:
            from playwright.sync_api import sync_playwright
        except ImportError as e:
            raise RenderError("playwright not installed") from e

        t_start = time.monotonic()
        _Handler.chunks = {}
        handler = partial(_Handler, directory=str(self.scene_dir))
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        httpd = threading.Thread(target=server.serve_forever, daemon=True)

        peak_rss = 0.0
        stop_mon = threading.Event()
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            server.shutdown()
            raise RenderError("ffmpeg not on PATH")
        err_path = Path(output_path).with_suffix(".ffmpeg.log")

        try:
            httpd.start()
            port = server.server_address[1]
            with sync_playwright() as p:
                browser = p.chromium.launch(args=[
                    "--use-angle=swiftshader", "--disable-dev-shm-usage",
                    "--js-flags=--max-old-space-size=1024",
                ])
                page = browser.new_page(viewport={"width": W, "height": H},
                                        device_scale_factor=1)
                page.goto(f"http://127.0.0.1:{port}/index.html")
                page.wait_for_function("window.__ready === true", timeout=30_000)
                meta = page.evaluate("p => window.__loadPlan(p)", plan)
                seconds = float(meta["seconds"])
                total_frames = int(round(seconds * FPS))

                ps = _psutil()

                def monitor():
                    nonlocal peak_rss
                    if not ps:
                        return
                    while not stop_mon.is_set():
                        try:
                            total = 0
                            for pr in ps.process_iter(["name", "memory_info"]):
                                n = (pr.info["name"] or "").lower()
                                if "chrom" in n or "ffmpeg" in n:
                                    total += pr.info["memory_info"].rss
                            peak_rss = max(peak_rss, total / 1e6)
                        except Exception:
                            pass
                        stop_mon.wait(1.0)

                threading.Thread(target=monitor, daemon=True).start()

                use_webcodecs = page.evaluate(
                    "(a) => window.__startVideo(a[0], a[1])", [FPS, self.bitrate])
                deadline = t_start + HARD_TIMEOUT_S
                err_f = open(err_path, "wb")
                try:
                    if use_webcodecs.get("ok"):
                        self._render_webcodecs(page, total_frames, deadline,
                                               on_progress)
                        page.evaluate("() => window.__finishVideo()")
                        self._mux_annexb(ffmpeg, err_f, err_path,
                                         output_path, audio_path, seconds)
                    else:
                        log.warning("WebCodecs unavailable (%s), PNG fallback",
                                    use_webcodecs.get("why"))
                        self._render_png(page, ffmpeg, err_f, total_frames,
                                         deadline, output_path, audio_path,
                                         on_progress)
                finally:
                    stop_mon.set()
                    err_f.close()
                browser.close()
            if on_progress:
                on_progress(1.0)
            return RenderStats(seconds=seconds, frames=total_frames,
                               wall_seconds=time.monotonic() - t_start,
                               peak_rss_mb=peak_rss,
                               extra={"codec": "webcodecs" if use_webcodecs.get("ok") else "png"})
        finally:
            server.shutdown()
            server.server_close()

    # -- fast path -------------------------------------------------------
    def _render_webcodecs(self, page, total_frames, deadline, on_progress):
        for i in range(total_frames):
            if time.monotonic() > deadline:
                raise RenderError("render exceeded hard timeout")
            page.evaluate("t => window.__pushFrame(t)", i / FPS)
            # bounded encoder queue: browser encodes ahead of our renders
            while page.evaluate("() => window.__queueSize()") > 8:
                time.sleep(0.005)
            if on_progress and i % 10 == 0:
                on_progress(i / total_frames)

    def _mux_annexb(self, ffmpeg, err_f, err_path, output_path, audio_path,
                    seconds):
        # chunks may arrive slightly out of order (threaded http server)
        h264 = b"".join(_Handler.chunks[i] for i in sorted(_Handler.chunks))
        if not h264:
            raise RenderError("encoder produced no chunks")
        cmd = [ffmpeg, "-y", "-f", "h264", "-r", str(FPS), "-i", "pipe:0"]
        if audio_path:
            cmd += ["-i", audio_path]
        cmd += ["-c:v", "copy"]
        if audio_path:
            cmd += ["-c:a", "aac"]
        # raw h264 has no timestamps; cut both streams at the plan duration
        cmd += ["-t", f"{seconds:.3f}"]
        cmd += [output_path]
        proc = subprocess.run(cmd, input=h264, stdout=subprocess.DEVNULL,
                              stderr=err_f, timeout=300)
        if proc.returncode != 0:
            err = Path(err_path).read_bytes()[-2000:].decode("utf8", "replace")
            raise RenderError(f"ffmpeg remux failed: {err}")

    # -- fallback path ---------------------------------------------------
    def _render_png(self, page, ffmpeg, err_f, total_frames, deadline,
                    output_path, audio_path, on_progress):
        cmd = [ffmpeg, "-y", "-f", "image2pipe", "-framerate", str(FPS),
               "-i", "pipe:0"]
        if audio_path:
            cmd += ["-i", audio_path]
        cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "18",
                "-pix_fmt", "yuv420p", "-r", str(FPS)]
        if audio_path:
            cmd += ["-c:a", "aac", "-shortest"]
        cmd += [output_path]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE,
                                stdout=subprocess.DEVNULL, stderr=err_f)
        try:
            for i in range(total_frames):
                if time.monotonic() > deadline:
                    raise RenderError("render exceeded hard timeout")
                data_url = page.evaluate(
                    "t => {window.__renderFrame(t);"
                    "return document.getElementById('gl').toDataURL('image/png')}",
                    i / FPS)
                try:
                    proc.stdin.write(base64.b64decode(data_url.split(",", 1)[1]))
                except BrokenPipeError:
                    raise RenderError("ffmpeg died mid-render")
                if on_progress and i % 10 == 0:
                    on_progress(i / total_frames)
            proc.stdin.close()
            rc = proc.wait(timeout=120)
        finally:
            if proc.poll() is None:
                proc.kill()
        if rc != 0:
            raise RenderError("ffmpeg exited %d" % rc)
