# Kivlo Screens (v2: story videos)

Every screen for v2, based on `docs/PRD.md`. v1 (clips) archived at `docs/archive/SCREENS_v1_clips.md`.

Design rules: `docs/BRANDING.md` and `docs/DESIGN_PREFERENCES.md` win on any conflict. One lime action per view, text on lime is Ink, no native selects, no browser dialogs, `.kv-scroll` scrollbars, 9:16 previews never cropped.

Every screen covers loading, empty and error states, light and dark (the editor is always dark), 1440 and 390 widths, and passes the BRANDING.md done checklist.

**App shell:** dark rail with Dashboard, Create, Avatars, Finished, Calendar, Presets, Billing. Top bar: search pill, credit balance, bell, profile.

Tier: **L1** ships for launch, **L2** is fast-follow.

## Marketing (public)

### 1. Landing `/` (L1)
- Same layout and effects. New copy: hero (story-video promise), how it works (Paste or generate → Kivlo makes it → Schedule), feature bento (main character, AI narrator, captions, Finished → Schedule, AI Write), pricing, FAQ, final CTA band, footer with the Roblox non-affiliation line.
- Hero mock plays a founder-supplied story clip. Clip wall, steps, bento and gallery use `<DemoClip />` from one manifest.
- Main action: Start Free.

### 2. Pricing `/pricing` (L1)
- Monthly/yearly toggle ("save about 20%"). Five cards: Free, Solo, Team (marked Most popular, default), Business, Agency.
- Credit explainer: "1 credit = 5 seconds of finished video. A 60-second story = 12 credits." What each plan buys in 60 s videos.
- Comparison table, billing FAQ, auto-posting footnote (rolls out platform by platform).

### 3. Legal `/terms`, `/privacy`, `/dmca` (L1)
- Rewritten for user-submitted stories, prohibited content list matching moderation, Roblox non-affiliation, music/media licensing.

## Sign up and onboarding

### 4. Sign up, 5. Log in, 6. Verify / reset (L1)
- Unchanged layout. Copy updated.

### 7. Onboarding (L1, 3 steps, skippable)
1. Where do you post? (TikTok, Shorts, Reels, X.)
2. Pick a caption style (3 to 5 tiles). Becomes the default preset.
3. Make your first story. Opens screen 9 with a sample "In this town" prompt filled in.

## Core app

### 8. Dashboard `/app` (L1)
- "Make a story" input at the top (paste or type a topic).
- Credit card (used / total, bar turns Heat above 80%).
- Metric cards: videos this week, seconds rendered, scheduled posts.
- Recent videos (9:16 thumbnails, status). Upcoming posts (next 3).
- Empty: "No videos yet. Make your first story."

### 9. New Story (modal) (L1)
- Tabs: Paste / Generate.
- Paste: story text area with character count and estimated length.
- Generate: topic, genre (select), vibe (select).
- Shared fields: length (15/30/60/90, capped by plan), main character, voice, caption style, music, preset.
- Cost line: "This uses 12 credits. You have 238."
- Main action: Make Video.
- States: checking, blocked ("That story can't be made. It breaks our content rules. No credits were used."), not enough credits (opens 21), submitting.

### 10. Processing `/app/stories/[id]` (L1)
- Steps: Writing, Voicing, Building scenes, Rendering, Encoding. "Building your scenes. This takes a few minutes."
- User can leave. Notification when done.
- States: in progress, failed ("That story couldn't be made. Your credits were returned." + Retry), done (goes to 11).

### 11. Story project `/app/stories/[id]` (L1)
- Left: script (read-only at L1) with scene list. Center: 9:16 player. Right: details (length, voice, cast, cost).
- Actions: Schedule, Edit (12), Download, Re-render.

### 12. KivloWorkspace `/app/videos/[id]/edit`
- Always dark. Same shell: Exit top-left, preview center, timeline below, inspector right, Export top-right.
- **L1 tabs:** Trim, Captions (style, size, position, color, words), Audio (music, volume), Preset.
- **L2 tabs:** Script (edit or regenerate a line), Voices, Cast, Scenes (set, camera), scene reorder.
- Export shows cost (50% of render). States: loading, saving, re-rendering (progress), ready ("Your video is ready.").

### 13. Presets `/app/presets` (L1)
- Caption style + voice + music + layout. Create, rename, duplicate, delete, set default.
- Empty: "Save your style once and use it on every story."

### 14. Scheduling panel (on the calendar) (L1)
- Platforms (connected enabled, others disabled with Connect), date/time + time zone, title, caption, hashtags per platform.
- AI Write sparkle button inside the fields (1 credit, cost on hover). Inline confirm before replacing typed text. Regenerate. Copy.
- States: generating, ready, platform not connected ("We'll remind you"), save error.

### 15. Calendar `/app/calendar` (L1)
- Week and month. Cards: thumbnail, platform icon, time, status. Drag to move. Light suggested slots.
- `?video=<id>` opens screen 14 with that video preselected, also on refresh.
- Opening a post: video, caption, platform, time, Mark as posted / Post now (when auto-post is live) / Retry now (failed).
- States: empty, normal, reminder due now, failed post.

### 16. Finished `/app/finished` (L1)
- Grid/list of all videos: thumbnail, title, length, date, status.
- Actions: Schedule (→ 15 with `?video=`), Edit, Download, Rename (inline), Delete (inline confirm + undo), Re-render.
- Search pill, filters (status, date, posted or not).
- States: empty ("No videos yet. Make your first story."), results, no results, a video still rendering.
- `/app/library` redirects here.

### 17. Connected accounts `/app/settings/accounts` (L1 shell, L2 posting)
- Row per platform: Connect, account name, "Live" or "Coming soon", plan limit ("1 of 1 used").

### 18. Billing `/app/billing` (L1)
- Current plan, renewal date, usage bar (Heat above 80%), plan cards, invoices, usage history table, soft cancel, payment-failed banner.

### 19. Settings `/app/settings` (L1)
- Profile, password, theme, notifications, delete account.

### 20. Notifications (bell) (L1)
- Video ready, render failed (credits returned), reminder to post, auto-post done/failed, credits low, story blocked.

### 23. Avatars `/app/avatars` (new)
- **L1:** list of avatars (4 starters + saved ones), Main Character badge, basic editor: skin, hair, shirt, pants colors with a live preview. Set as Main Character.
- **L2:** full editor (hair, face, shirt, pants, shoes, accessories, hats, proportions), live 3D rotate/zoom.
- Empty (no custom avatars): "Make your main character. It shows up in every story."

## Modals and system

### 21. Upgrade modal (L1)
- Compact plan cards, monthly/yearly toggle, one lime button. Triggers: out of credits, Free user's 2nd and 3rd render, length over plan cap.

### 22. Errors (L1)
- 404 and 500, short message, "Go to dashboard".

### 25. Reminder email (L1)
- "Time to post: [title] on [platform]." Thumbnail, caption to copy, Download button.

## Internal

### 24. Admin `/admin` (L1)
- Takedown queue (24 h deadline, remove content, repeat-infringer flag).
- Pause switches: rendering, AI generation.
- Moderation log: blocked attempts to review.
- Numbers: signups, paying users, cost per credit this week, render queue depth and median wait.
