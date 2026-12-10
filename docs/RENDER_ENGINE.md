# Render Engine

Phase 1 spike result: the render engine is **Three.js in headless Chromium**
(software GL), driven by the Python worker via Playwright, with **WebCodecs
H.264 encode inside the browser** piped to FFmpeg for MP4 mux + audio. Blender
is removed from the plan.

## Why this shape

| Option | Verdict |
|---|---|
| Blender headless | Out: heavy install, Eevee needs a GPU, Cycles is minutes/frame, asset pipeline (Roblox meshes) can't ship anyway |
| Canvas 2D (fake 3D) | Out: depth, shadows and camera moves don't survive scrutiny; format reads as cheap |
| Three.js + headless Chromium | Chosen: ~5 ms/frame GL render under SwiftShader, deterministic, no GPU needed, runs on the VPS |
| Remotion + WebGL | Not needed: same tech, adds React/bundler layer for no gain here |

## Pipeline

```
story plan (src/shared/storyPlan.ts, JSON on disk for the spike)
  -> threejs.py: headless Chromium via Playwright
       - local HTTP server serves scene/ (index.html + scene.js + vendored Three r0.187)
       - for each t: window.renderFrame(t) -> VideoFrame -> VideoEncoder (avc1.420034)
       - Annex-B chunks POSTed back to the local server
  -> ffmpeg: -c copy the H.264 into mp4 + mux audio bed
```

Key files:
- `src/worker/kivlo_worker/render/engine.py` — `RenderEngine` interface + `RenderStats`
- `src/worker/kivlo_worker/render/threejs.py` — browser driver, chunk relay, FFmpeg mux
- `src/worker/kivlo_worker/render/scene/` — the page that owns the 3D scene
- `src/shared/storyPlan.ts` — Zod schema for the plan (authoritative format)
- `src/worker/spike/` — 20.4 s test plan, drivers, `spike_wc.mp4`, `sidebyside.png`

## Gotchas burned into the spike (don't relearn these)

1. `preserveDrawingBuffer: true` + `VideoFrame(canvas)` — DOM screenshots and
   `toDataURL` without it race the compositor and streak.
2. Captions are drawn **inside** the WebGL canvas (camera-pinned quad +
   CanvasTexture), not as DOM. DOM overlays can't be captured reliably.
3. `SimpleHTTPRequestHandler` needs `functools.partial(handler, directory=...)`;
   the class attribute is ignored.
4. Pipe FFmpeg's stderr to a file — a full stderr pipe deadlocks the stdin stream.
5. Annex-B H.264 has no timestamps: never `-shortest` it against audio (it eats
   the audio). Pass the known video duration instead.
6. `az` in a shot is relative to the subject's facing; 0 = dead in front.
7. Hair/bangs boxes must clear the head faces or they z-fight at distance.
8. Staging rules ported from the old maker: cheat faces to camera, never shoot
   into furniture, hold off a sunk actor.

## Spike numbers (dev PC, not the VPS)

20.4 s video, 1080x1920 @ 30 fps, 612 frames:

| Path | Wall | s per video-s | Projected 60 s | Peak RSS |
|---|---|---|---|---|
| PNG frames → FFmpeg | 163 s | 8.0 | ~480 s | ~1.5 GB |
| WebCodecs H.264 → remux | 130 s | 6.4 | ~385 s | ~0.5 GB |

Per-frame split (WebCodecs): GL render ~5 ms, encode+transfer ~210 ms — the
browser encode is still the cost, GL is free. A 2 vCPU / 4 GB VPS should land
within ~1.5x of this; measure in Phase 2 (Docker image).

Determinism: repeated `renderFrame(t)` captures are byte-identical. 30 fps,
60 s ≈ 1 credit of wall clock ≈ 6.4 min at current speed.

## Quality vs the old Blender output (`spike/sidebyside.png`)

Genre reads correctly (blocky proportions, outlines, shadows, word captions,
set dressing) but it is visibly simpler: no real hair/accessory geometry, flat
shirt/pants colors vs fabric textures, simpler lighting. That gap is content
(accessory + texture library, L2 avatar editor), not engine. The motion,
caption, shot and audio pipeline is at parity.

## Fallback ladder

- L1 (current): Three.js + SwiftShader on the VPS. ~385 s per 60-s video.
- L2: parallel scenes per worker / faster CPU first; a small GPU instance only
  if L1 misses the target badly. Blender stays out permanently.

## Run the spike

```
cd src/worker
py -m venv .venv && .venv/Scripts/pip install -r requirements.txt
.venv/Scripts/python -m playwright install chromium
.venv/Scripts/python spike/render_spike.py spike/spike_plan.json spike/spike_wc.mp4 --bed spike/bed.wav
```
