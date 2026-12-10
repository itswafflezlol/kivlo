# Kivlo

AI story video maker. Paste a story (or let AI write one), and Kivlo makes a finished vertical video with blocky avatars, a narrator, word-by-word captions and music. It lands in **Finished**; one click schedules it with AI-written titles, captions and hashtags.

Kivlo is not affiliated with or endorsed by Roblox Corporation.

## Status

Pivoting from stream clips to story videos. PRD v2 approved 2026-12-07. Next: Phase 1 render spike. See `docs/STATUS.md`.

## Repo layout

```
CLAUDE.md          Standing rules for the AI agent
docs/
  STATUS.md        Where we are, what's next, open questions
  PRD.md           Product requirements (v2 draft)
  SCREENS.md       Screen-by-screen spec (v2)
  PLAN.md          Build phases and reuse plan
  BUDGET.md        Unit costs, capacity, plan margins
  BRANDING.md      Name, colors, type, voice
  DESIGN_PREFERENCES.md  Founder likes and dislikes
  ARCHITECTURE.md  How api, worker and web fit together
  TECH_STACK.md    Services and providers
  DECISIONS.md     Dated log of every decision
  archive/         v1 (clips) docs
src/
  web/             Next.js static site + app UI (mock data for now)
  api/             Hono TypeScript API
  worker/          Python job worker (render pipeline)
  shared/          Zod schemas and shared config
supabase/          SQL migrations
deploy/            Docker Compose and VPS notes
```

## Plans (draft, config-driven)

| Plan | Monthly | Yearly (per mo) | Credits/mo |
|---|---|---|---|
| Free | $0 | - | 15 (watermarked) |
| Solo | $7.99 | $6.39 | 250 |
| Team | $19.99 | $15.99 | 700 |
| Business | $49.99 | $39.99 | 2,000 |
| Agency | $99.99 | $79.99 | 4,500 |

1 credit = 5 seconds of finished video. Reasoning in `docs/PRD.md` section 6 and `docs/BUDGET.md`.
