"""Phase 1 spike driver: render a story plan to MP4 through the three.js engine
and print timings. Usage:
    .venv/Scripts/python.exe spike/render_spike.py [--plan spike_plan.json] \
        [--out spike_out.mp4] [--audio audio.wav] [--seconds 20] [--dump-frame T]
"""
import argparse
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from kivlo_worker.render.threejs import ThreeJsEngine  # noqa: E402


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--plan", default=str(Path(__file__).parent / "spike_plan.json"))
    ap.add_argument("--out", default=str(Path(__file__).parent / "spike_out.mp4"))
    ap.add_argument("--audio", default=None)
    ap.add_argument("--seconds", type=float, default=None,
                    help="render only the first N seconds")
    args = ap.parse_args()

    plan = json.loads(Path(args.plan).read_text(encoding="utf-8"))
    if args.seconds:
        keep = []
        t = 0.0
        for b in plan["beats"]:
            if b["at"] < args.seconds:
                keep.append({**b, "dur": min(b["dur"], args.seconds - b["at"])})
        plan["beats"] = keep

    last = [0.0]
    t0 = time.monotonic()

    def progress(p):
        if p - last[0] >= 0.1:
            last[0] = p
            print(f"  {p * 100:4.0f}%  ({time.monotonic() - t0:6.1f}s)", flush=True)

    engine = ThreeJsEngine()
    stats = engine.render(plan, args.out, audio_path=args.audio,
                          on_progress=progress)
    print(json.dumps({
        "engine": engine.name,
        "video_seconds": stats.seconds,
        "frames": stats.frames,
        "wall_seconds": round(stats.wall_seconds, 1),
        "seconds_per_video_second": round(stats.wall_seconds / stats.seconds, 2),
        "projected_60s_wall_seconds": round(stats.wall_seconds / stats.seconds * 60),
        "peak_rss_mb": round(stats.peak_rss_mb),
    }, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
