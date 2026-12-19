# Nych public feature inventory and Kivlo implementation

Date: 2026-12-19

Source inspected: public `https://www.nych.ai/` marketing page. `https://app.nych.ai/` redirects unauthenticated visitors to login; no accounts, paywalls, private APIs, code or assets were accessed or copied.

## Publicly advertised Nych capabilities

- Research Dashboard: niche views, engagement, growth and related metrics.
- Top Trending Niches: daily ranked niches and scores.
- Formats worth recreating: real short-form examples and repeatable formats.
- AI Video Generator: idea-to-video with Kling/Veo-style model choices.
- AI Image Generator and Prompt Generator.
- Downloader, Transcript and Caption Remover tools.
- Nych MCP / agent access from ChatGPT and Claude using plain-language requests.
- Credit-based plans and top-ups.

## Kivlo implementation in this pass

All implementation is original Kivlo code and uses the existing lime/ink design system.

- `/app/research`: niche intelligence dashboard, rankings, score bars, trend sparklines, why-it-works analysis, hook patterns, format guidance and recreation prompts.
- `/app/create`: idea-to-video prompt writer, engine choices (story, cinematic video, image storyboard, clipping), duration/aspect/style/voice settings, caption/music toggles, credit estimate, scene plan and production preview.
- `/app/agents`: MCP connection surface, ChatGPT/Claude/custom-agent instructions, safety rails, a 17-tool registry and a plain-language local agent console for research/script/clipping planning.
- `/app/tools`: transcript cleaner, hook writer, hashtag helper, downloader/import workflow and caption/metadata utilities.
- Dashboard: research -> create -> clip opportunities and agent call-to-action.
- Marketing homepage: niche intelligence and agent workflow section; hero copy broadened from clipping-only to research/story/generation/clipping.
- Pricing feature copy: includes research, AI generation planning, agents/MCP and utility workflow access where applicable.

## Limits

- The current Vercel deployment is static. Agent and generation flows plan work locally in the browser; real AI generation, downloading, transcription, MCP calls, credits and posting require the API/worker deployment plus configured provider keys.
- No Nych proprietary code, assets, text, endpoints, private data or authenticated behavior was copied.
