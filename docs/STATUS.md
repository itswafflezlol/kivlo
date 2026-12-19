# Status

Last updated 2026-12-19 (Nych-inspired web feature pass).

## Done
- Phase 0 docs drafted: `docs/PRD.md` v2, `docs/SCREENS.md` v2, `docs/BUDGET.md` v2 (unit cost + capacity + margins), `docs/PLAN.md` v2, BRANDING positioning/taglines/microcopy (v4 copy), TECH_STACK pivot notes, README, CLAUDE.md, DECISIONS lines.
- v1 docs archived in `docs/archive/`.
- Old maker located: `../../roblox/town-story-engine-main` (relative to this repo's parent folder). Reuse map in `docs/PLAN.md`.
- Phase 1 render spike: Three.js + headless Chromium (SwiftShader, no GPU) + WebCodecs H.264 -> FFmpeg mux. 20.4 s test video in ~130 s (6.4 s per video-second, ~0.5 GB peak). Engine decision confirmed; details and gotchas in `docs/RENDER_ENGINE.md`. Plan schema in `src/shared/storyPlan.ts`.

## In progress
- Nych-inspired static product surfaces added in `src/web`: Research, Create, AI Agents/MCP and Tools, plus dashboard and marketing integration. They are original local demos; real generation/MCP/transcription/downloading still needs the API/worker and provider keys.

## Next
- Deploy this static feature pass to Vercel, then return to Phase 2: Docker worker image + VPS measurement (target: confirm the ~385 s/60 s-video extrapolation on 2 vCPU / 4 GB), then the story-script parser (old maker's scripts as samples).

## Answered 2026-12-07
- Launch: no fixed date, launch when L1 is solid.
- Old maker: `roblox/town-story-engine-main`, use its 3 scripts.
- Spelling: Kivlo (logo file needs a fix).
- Yearly ~20% off, 4 starter avatars: approved.
- Free plan: smaller (15 credits default, watermark, 30 s max).
- Music/backgrounds: founder supplies files.

## Open questions for t- PRD v2, Free 15 credits, tagline "Paste a story. Get a video.": approved.

## Open questions for the founder
1. Music: TEMPOREX "Numbers" is a commercial release (2017, label NBI), not copyright free. Need music we own or that is licensed for commercial use in generated videos. Until then: narration + SFX only.
2. Gameplay background loops: which files, and do you own them?
3. DMCA agent: you (or your mom, since it's a legal filing) register at dmca.copyright.gov before Jan 5, 2027 ($6).
4. A corrected logo file that reads Kivlo.

src/web && npm run dev`
- Shared tests: `node --test src/shared/*.test.mjs`
