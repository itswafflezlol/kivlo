# Kivlo build plan (v2: story videos)

Written 2026-12-07. The old clips plan is archived at `docs/archive/PLAN_v1_clips.md`.

Product: `docs/PRD.md`. Screens: `docs/SCREENS.md`. Money: `docs/BUDGET.md`. Where we are: `docs/STATUS.md`.

## Stack (unchanged)

Next.js static site (`src/web`), Hono TypeScript API (`src/api`), Python worker (`src/worker`), shared Zod types (`src/shared`), Supabase Postgres + Auth, Cloudflare R2 + DNS, Sylant VPS via Docker Compose. Postgres `jobs` table with `FOR UPDATE SKIP LOCKED` as the queue. SSE for progress. Presigned R2 uploads.

New pieces: render engine (decided in Phase 1, leading candidate Three.js in headless Chromium driven by the Python worker, piped to FFmpeg), TTS (Kokoro self-hosted by default), forced alignment for word timings, LLM scene planner, moderation. Each behind a provider interface.

## Reuse from the founder's maker (`roblox/town-story-engine-main`, MIT)

| Reuse | Do not reuse |
|---|---|
| Plan format: beats, set, place, word-anchored actions (`"at": "w5"`), shots | `rbx/` (Roblox mesh/outfit/catalog fetching) |
| Animation list and staging rules (`my-notes/visual-quality.md`) | `blender/` (Blender renderer and Roblox import) |
| Staging checker ideas (blockers, back-of-head, off-frame) | Avatar JSON accessory IDs from the Roblox catalog |
| Sample scripts in `scripts/` and `what-works.md` | edge-tts (unofficial endpoint, not for commercial use) |
| Audio mixing and Kokoro narration flow (`audio_tools/`) | |

## Phases (one per session, gate at the end of each)

| Phase | Deliverable | Gate |
|---|---|---|
| 0 | Docs: PRD v2, SCREENS v2, BUDGET v2, PLAN, STATUS, branding copy, tech stack | Founder approves PRD v2 |
| 1 | Render spike: 20 s, two avatars, dialogue, captions, background on VPS spec. `docs/RENDER_ENGINE.md` with option comparison, timings, RAM, side-by-side with Blender output. `RenderEngine` interface | Founder approves look and speed, or fallback ladder |
| 2 | Credits + billing: shared plan config, ledger changes, Stripe products, webhooks, billing page, upgrade modal, tests | Tests green |
| 3 | Story pipeline L1 end to end: New Story, moderation, scene plan, TTS, timings, render, upload, Finished entry, SSE, refunds | One real story renders from the app |
| 4 | Finished + Schedule deep link + calendar panel + AI Write + reminder emails | Deep link and reminder tested |
| 5 | Rebrand sweep: every page, SEO/OG, `<DemoClip />` + manifest, remove streamer clips, grep sweep | Founder reviews the site |
| 6 | Avatars: L1 color picker + 4 starters, then L2 editor | |
| 7 | Workspace: L1 trim/captions/music, then L2 script/voices/cast/scenes | |
| 8 | Auto-post per platform as approvals arrive; rewrite review applications first | |
| 9 | Cleanup: remove Blender, yt-dlp, link ingest, highlights, MediaPipe, unused tables. All tests, axe, load sanity, monitoring, deploy docs | Launch |

Launch = phases 1 to 5 plus the L1 part of 6 and 7. No fixed date (founder, 2026-12-07).

## Data model (migration 0002, additive first)

Keep: `profiles`, `credit_ledger`, `presets`, `scheduled_posts`, `jobs`, `notifications`, `takedowns`.
Evolve: `projects` → `stories` (script, mode, topic, length, plan JSON, status, moderation result); `clips` → `videos` (story, title, duration, scenes JSON, file keys, thumbnail, render status, credit cost).
Add: `avatars`, `story_characters`, `platform_connections` (encrypted tokens), cycle tracking on `profiles`, `moderation_events`.
Drop later (Phase 9): link-ingest and source-transcript fields.
RLS on every user table. Indexes for queue, ledger and calendar queries.
