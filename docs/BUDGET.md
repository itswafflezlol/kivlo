# Kivlo Budget (v2: story videos)

Written 2026-12-07. v1 (clips) archived at `docs/archive/BUDGET_v1_clips.md`.
All USD. **Rows marked (est.) or [fill] are not vendor-checked yet.** Every vendor price gets re-checked on the vendor page before we wire that provider (rule from the pivot brief). Stripe fees and the X post price are carried over from v1, which checked them in November 2026.

## 1. Fixed monthly costs after launch

| Item | Monthly | Notes |
|---|---|---|
| Sylant VPS (API + worker) | [fill: current plan] | 2 vCPU, 4 to 8 GB assumed |
| Supabase Pro | $25 | No pausing, backups |
| Cloudflare DNS + R2 base | $0 | R2 first 10 GB free, no egress fees |
| Resend, Sentry, PostHog | $0 | Free tiers at the start (est.) |
| Website hosting | $0 | Static build on the VPS or Cloudflare Pages |
| **Fixed total** | **$25 + VPS** | |

One-time: DMCA agent $6 **before Jan 5, 2027** (then $25). Lawyer review of Terms/Privacy/DMCA/Roblox positioning: [fill quote].

## 2. Variable cost per credit (1 credit = 5 s of finished video)

Assumptions for a 60 s video (12 credits): about 200 narrated words, about 1,100 characters of TTS, one scene-plan LLM call.

| Step | Per 60 s video | Per credit | Basis |
|---|---|---|---|
| Moderation (input + output) | $0 | $0 | OpenAI moderation endpoint has been free; [verify] |
| Scene plan LLM (about 6k in / 4k out tokens) | about $0.023 | about $0.002 | gpt-5.4-mini $0.75 / $4.50 per 1M (v1 price, [verify]) |
| TTS, **Kokoro self-hosted** (default) | $0 cash | $0 | Runs on our CPU; costs render capacity, not money |
| TTS, paid API (only if Kokoro quality fails) | $0.11 to $0.33 (est.) | $0.009 to $0.028 | [fill: $0.10 to $0.30 per 1k chars placeholder] |
| Word timing (forced alignment on our CPU) | $0 | $0 | Not OpenAI `whisper-1` (shuts down 2027-02-26) |
| Render on the VPS | $0 cash | $0 | Uses capacity (section 3) |
| Render on GPU/CPU burst (Modal), if used | about $0.016 CPU (est.) | about $0.0013 | 2 cores x 10 min at $0.047/core-hr (v1 price, [verify]; memory billed extra) |
| Storage (MP4 about 25 MB + thumb + JSON) | about $0.0004 per month kept | ~0 | R2 $0.015/GB-month [verify] |
| **Total, Kokoro path** | **about $0.025** | **about $0.002 to $0.004** | |
| **Total, paid TTS path** | **$0.13 to $0.35** | **$0.011 to $0.030** | |

Other AI actions: AI-written story (2 credits) about $0.01, AI Write (1 credit) about $0.003 (est.). Both are well under their credit price.

X auto-post: $0.015 per post, $0.20 with a link (v1 check). Metered per user.

## 3. The real limit: render capacity

Target: 60 s of video renders in 10 minutes on 2 vCPU = **50 worker-seconds per credit**.

| | Credits per month |
|---|---|
| One worker, 100% busy | about 51,800 |
| One worker, realistic 60% | about 31,000 |
| One Agency user at full use | 4,500 (about 1/7 of a worker) |
| 1,000 Free users at full use | 15,000 (half a worker) |

So a handful of heavy users, or a big wave of Free signups, fills one VPS worker. Money per credit is tiny; **queue wait time is the risk**. Plan:
1. Paid plans get queue priority over Free.
2. Max video length per plan (Free 30 s).
3. Burst to Modal behind the same `RenderEngine` interface when the queue wait passes [fill: 10 min].
4. Second VPS worker when average utilization passes 50%.
5. Show render queue depth and median wait in Admin.

These numbers change completely after the Phase 1 spike. If a 60 s video takes 20 minutes instead of 10, capacity halves.

## 4. Margin per plan at 100% credit use

Stripe per charge: 2.9% + $0.30 card, +0.7% Billing, +0.5% Tax = 4.1% + $0.30.

| Plan | Price | After Stripe | Usage cost, Kokoro (about $0.003/credit) | Profit, Kokoro | Usage cost, paid TTS high ($0.030/credit) | Profit, paid TTS high |
|---|---|---|---|---|---|---|
| Solo monthly | $7.99 | $7.36 | $0.75 | +$6.61 | $7.50 | **-$0.14** |
| Team monthly | $19.99 | $18.87 | $2.10 | +$16.77 | $21.00 | **-$2.13** |
| Business monthly | $49.99 | $47.64 | $6.00 | +$41.64 | $60.00 | **-$12.36** |
| Agency monthly | $99.99 | $95.59 | $13.50 | +$82.09 | $135.00 | **-$39.41** |
| Solo yearly | $6.39/mo | $6.10/mo | $0.75 | +$5.35 | $7.50 | **-$1.40** |
| Team yearly | $15.99/mo | $15.31/mo | $2.10 | +$13.21 | $21.00 | **-$5.69** |
| Business yearly | $39.99/mo | $38.32/mo | $6.00 | +$32.32 | $60.00 | **-$21.68** |
| Agency yearly | $79.99/mo | $76.69/mo | $13.50 | +$63.19 | $135.00 | **-$58.31** |

Free user at full use (15 credits): about $0.05 on Kokoro, $0.45 on paid TTS high, plus capacity.

**Takeaways**
1. **On self-hosted TTS every plan makes money at full use.** VPS cost not included; [fill] once known.
2. **A paid TTS API at the high end loses money on every plan at full use.** If we need one, the rule from the brief applies: raise the credit cost per second (for example 1 credit per 3 s), never cut the promised credit counts, and tell the founder first. Or offer paid voices as a premium option that costs extra credits.
3. Capacity (section 3) decides how many users one VPS carries, not dollars.

## 5. Per-job cost logging (required)

Every job writes: LLM tokens in/out, TTS characters and provider, render seconds and engine, burst cost if any, output bytes. Admin shows real cost per credit for the week, so this table gets replaced by real numbers after launch.

## Sources to re-check

Stripe (stripe.com/pricing, /billing/pricing, /tax/pricing), OpenAI pricing and moderation docs, Modal pricing, Cloudflare R2 pricing, chosen TTS vendor pricing, Kokoro license (Apache-2.0, confirm model weights license), X API pay-per-use, copyright.gov fees.
