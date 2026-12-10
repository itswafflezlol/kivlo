# Kivlo PRD (v2: Roblox-style story videos)

Status: **Approved by founder 2026-12-07.** Written 2026-12-07.
Replaces v1 (stream clips), archived at `docs/archive/PRD_v1_clips.md`.
Sources: the pivot brief (2026-12-06), v1 docs, and the founder's existing maker `roblox/town-story-engine-main`.

Items marked **(default)** are my calls until the founder answers. Change any of them before approving.

## 1. What Kivlo is

An AI story video maker for short vertical video. Paste a story (for example the viral "In this town..." format) or let AI write one. Kivlo turns it into a finished 9:16 video with blocky avatars, an AI narrator, word-by-word captions and background music. The video lands in **Finished**. One click schedules it, AI writes the title, caption and hashtags, and Kivlo reminds you to post (or posts for you once each platform approves us).

Kivlo never hosts campaigns, holds funds, or pays anyone out. No marketplace.

## 2. Users

**Primary: the solo short-form creator** who posts on TikTok, YouTube Shorts, Instagram Reels and X, and wants a steady stream of story videos without animating anything. The founder is user one (he already makes "In this town" videos with his own local tool).

**Secondary: small teams and faceless-channel operators** running several accounts at higher volume.

**Audience note:** the viewers and many creators in this niche are young. Safety (section 5.9) is a launch requirement, not a nice-to-have.

## 3. Problems

1. **Making one story video takes hours:** writing, voicing, staging characters, cutting, captioning.
2. **Local tools need a strong computer** and setup (Blender, Python, FFmpeg). The founder's own tool renders a 60 s video in 5 to 30 minutes on a home PC.
3. **Posting stress:** titles, captions and hashtags for every video, and knowing when to post.
4. **Consistency:** keeping the same main character, voice and caption style across a series.

## 4. Why Kivlo

1. **Paste a story, get a video.** No 3D program, no install, works on a Chromebook.
2. **Made for the "In this town" format**, which the founder already makes and studies (`my-notes/what-works.md`).
3. **Your own main character** across every video.
4. **Finished → Schedule in one click**, with AI Write for the text.
5. **Free plan, no card.** Cheap entry plan ($7.99).

## 5. Launch features (Tier L1)

No fixed date: launch when L1 is solid (founder, 2026-12-07). Tier L2 items are listed in section 7.

### 5.1 New Story
- Tabs: **Paste** (any story text, used word for word) and **Generate** (topic, genre or vibe; AI writes it in the "In this town" style).
- Fields: length (15 / 30 / 60 / 90 s, capped by plan), main character, narrator voice, caption style, background/music, preset.
- Shows the credit cost before confirming: "This uses 12 credits. You have 238."
- Main action: **Make Video**.
- States: checking, blocked by moderation (no charge), not enough credits (upgrade modal), generating, rendering, failed (retry, credits returned).

### 5.2 Pipeline (what happens after Make Video)
`story → safety check → scene plan (LLM) → casting + animations → voiceover (TTS) → word timings → 3D render → music mix → encode → R2 → Finished`
- The scene plan is strict JSON validated by a shared Zod schema. It reuses the proven shape of the founder's maker: beats, one line of text per beat, set, character placement, actions anchored to words ("at word 5"), camera shots. Invalid LLM output is repaired or retried, never trusted raw.
- Output: 1080x1920, 30 fps, H.264, AAC, MP4. Same plan + seed = same video.
- Progress steps the user sees: Writing, Voicing, Building scenes, Rendering, Encoding. The user can leave; a notification arrives when it's done.

### 5.3 Finished (replaces Library)
- `/app/finished`: every video with thumbnail, title, length, date, status (rendering, ready, scheduled, posted, failed).
- Actions: **Schedule**, Edit, Download, Rename, Delete (inline confirm + undo), Re-render.
- **Schedule** opens `/app/calendar?video=<id>` with the panel open and that video preselected. Works on refresh.
- Search, filters (status, date, posted or not). Empty: "No videos yet. Make your first story."
- `/app/library` redirects to `/app/finished`.

### 5.4 Calendar, scheduling, AI Write
- Week and month views, drag to move, light suggested times (generic at launch).
- Scheduling panel: platforms (connected ones enabled, others disabled with a Connect link), date and time with time zone, title, caption, hashtags per platform.
- **AI Write:** a small sparkle button inside the text fields. Fills title, caption and hashtags from the story. Loading state, edit, regenerate. Never overwrites typed text without an inline confirm. Costs 1 credit (shown on hover). Manual writing always works.
- At the scheduled time: reminder email (Resend) and browser notification with the video and caption ready to copy. One-tap download + copy.
- Statuses: scheduled, reminder sent, posted, auto-posted, failed (reason + Retry now).

### 5.5 Avatars (L1 = basic picker)
- 4 free starter avatars built in code (founder approved).
- Pick a Main Character and set skin, hair, shirt and pants colors. Saved as JSON (shared Zod schema).
- The preview and the renderer load the same config and the same code, so what you see is what renders.
- All avatar parts are our own procedural geometry and textures. **No Roblox meshes, clothing, catalog items or logos** (see section 10, risk 2).

### 5.6 KivloWorkspace (L1 = light edits)
- Keeps the current shell: always dark, resize-only panels, adjustments only, inline editing, visible Exit.
- L1: trim, caption style/size/position/words, music choice and volume. Export re-renders (50% of the render cost).

### 5.7 Presets
- Caption style + voice + music + layout. Set one as default for new stories.

### 5.8 Accounts and billing
- Sign up with Google or email (Apple when the Developer account exists). Real Supabase sessions before any paid launch.
- Plans in section 6, Stripe Billing (card, Apple Pay, Google Pay), Stripe Tax on, webhooks are the source of truth.
- Credit balance always in the header. Upgrade prompt under 5 credits and on a Free user's 2nd and 3rd render.
- Prorated upgrades, downgrades at cycle end. Failed payment: 3-day grace, then Free, then suspended 7 days later. Soft cancel.
- The Stripe account is owned by the founder's mom (legal guardian).

### 5.9 Safety and legal
- Moderation on pasted stories and on all AI output. Blocked: sexual content, anything sexualizing minors, graphic violence, self-harm instructions, hate, real-person defamation. Clear message, no credits charged, attempt logged for review.
- Terms: users own responsibility for the stories and media they submit and post.
- DMCA agent registered **before Jan 5, 2027** ($6, then $25). Takedowns answered within 24 hours. Repeat-infringer policy. Admin takedown queue.
- "Roblox" used only descriptively ("Roblox-style story videos"), never in the name or logo. Footer: "Kivlo is not affiliated with or endorsed by Roblox Corporation." Lawyer review before public launch.
- Music and background media: founder-owned or licensed only, with a license note per file in the manifest.
- Admin pause switches for rendering and AI generation.

### 5.10 Site
- Landing, pricing, auth and legal pages keep their layout and effects. All copy rewritten for story videos (section 8 of the brief, and `docs/BRANDING.md`).
- Old streamer clips (Kai Cenat, Fanum, GTA 6 footage) removed, replaced by founder-supplied story clips through one manifest and a `<DemoClip />` component.

## 6. Pricing

All numbers live in one shared config file. Credits reset each cycle and don't roll over.

| Plan | Monthly | Yearly (per mo, about 20% off, approved) | Credits/mo | Max video length | Social accounts | Seats |
|---|---|---|---|---|---|---|
| Free | $0 | - | 15, watermarked, download only | 30 s | 0 | 1 |
| Solo | $7.99 | $6.39 | 250 | 60 s | 1 | 1 |
| Team | $19.99 | $15.99 | 700 | 90 s | 3 | 1 |
| Business | $49.99 | $39.99 | 2,000 | 90 s | 10 | 1 |
| Agency | $99.99 | $79.99 | 4,500 | 90 s | Unlimited | 3 (after launch) |

**Credit costs (config, shown before every action):**

| Action | Credits |
|---|---|
| Render | 1 per 5 s of finished video (30 s = 6, 60 s = 12) |
| AI-written story | 2 |
| AI Write (title + caption + hashtags) | 1 |
| Re-export after an edit | 50% of the render cost |
| Blocked by moderation, failed render | 0 (auto-refund) |

What that buys at full use: Free two 30 s videos; 60 s videos: Solo about 20, Team about 58, Business about 166, Agency about 375 videos a month.

Money is not the tight limit here, **render capacity is**. See `docs/BUDGET.md` section 3.

## 7. Tier L2 (fast-follow, ships when ready)

- Full avatar editor (hair, face, accessories, hats, proportions, live 3D rotate/zoom).
- Workspace story editing: Script (edit or regenerate a line), Voices per character, Cast, Scenes, scene reorder.
- Multi-avatar casting per story character.
- Auto-posting through official APIs, one platform at a time as approvals arrive (YouTube, X, Instagram, TikTok expected order). Review applications rewritten for the story product first (`docs/PLATFORM_APPROVALS.md`).
- Agency seats, yearly billing polish, personalized posting times.

## 8. Non-goals

- Marketplace of any kind (avatar store, listings, purchases).
- Campaign discovery, hosting campaigns, holding funds, payouts.
- Link import (YouTube/Twitch/Kick), highlight detection, face tracking, facecam layouts. Removed with the pivot.
- Playwright or any browser automation for posting.
- Roblox Studio, Roblox assets, or Blender in production.
- AI-generated images, stock media, or invented marketing assets.
- Public API, mobile app, AI chat editing.

## 9. Launch reality

Founder decision 2026-12-07: **no rush, launch when L1 is solid**, even if that is in 2027. Still true:

- L1 is only viable if the Phase 1 render spike proves that a 60 s video renders in 10 minutes or less on 2 vCPU, under 3 GB RAM, and looks as good as the Blender output. I will know within the first build session after this PRD is approved.
- If it fails, I say so the same day and work down the fallback ladder: cheaper lighting/toon shading → hold static shots instead of re-rendering frames → 2D layers for backgrounds → GPU burst workers (Modal) behind the same interface. No quiet quality cuts.
- Auto-posting is blocked by platform reviews regardless, so it is L2.
- The DMCA agent ($6) must be registered before Jan 5, 2027. **Is it done?**

Suggested order (one phase per session): 0 docs → 1 render spike → 2 credits + billing → 3 story pipeline → 4 Finished + schedule + AI Write + reminders → 5 rebrand sweep → 6 avatars → 7 Workspace → 8 auto-post → 9 cleanup + hardening. Details in `docs/PLAN.md`.

## 10. Risks

1. **Render speed on a 2 vCPU VPS** (highest). Software-GL 3D at 1080x1920 is slow. Mitigation: the spike first, the fallback ladder, GPU burst.
2. **Roblox IP.** The founder's current maker builds characters from real Roblox meshes, clothing and catalog accessories (it reads body shapes from a local Roblox install and fetches catalog items by ID). That is fine for a personal tool, **not for a paid product**. Kivlo rebuilds the look from our own procedural geometry. The plan format, animation list, staging rules and checker can be reused; the Roblox asset code (`rbx/`, `blender/rbx_import.py`, accessory IDs) cannot.
3. **Render capacity, not dollars, limits growth.** One worker renders roughly 140 one-minute videos a day if the target holds. A few heavy Agency users could fill it. Mitigation: per-plan queue priority, a max-length cap per plan, GPU burst, a second worker.
4. **Young audience, user-written stories.** Mitigation: moderation on input and output, no charge for blocked jobs, logged attempts, admin review.
5. **Timeline.** No fixed date, but the DMCA deadline (Jan 5) and runway still matter. L1/L2 split keeps scope honest.
6. **Platform approvals** for auto-post may take weeks. Mitigation: reminders and one-tap manual posting at launch.
7. **TTS licensing.** The maker's default voice (edge-tts) uses an unofficial Microsoft endpoint and is not allowed for a commercial service. Kokoro (Apache-2.0, runs on our CPU) or a paid API are the options. Verify prices and terms before wiring.

## 11. Success metrics (first 30 days after public launch, defaults)

| Metric | Target |
|---|---|
| Signups | 200 |
| Activation: first finished video within 24 hours of signup | 50% |
| Paying users | 15 |
| Videos scheduled or downloaded after render | 60% |
| Median time from Make Video to Finished (60 s video) | 12 minutes or less |
| Blocked-content false positives reported | Under 5% of blocks |
| Takedowns answered within 24 hours | 100% |

## 12. Open questions (for the founder)

See the questions list at the end of `docs/STATUS.md`. The answers update this PRD before approval.
