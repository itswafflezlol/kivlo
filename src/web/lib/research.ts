export type Niche = {
  id: string;
  name: string;
  category: "Stories" | "Gameplay" | "IRL" | "Finance" | "Sports" | "AI";
  views: number;
  engagement: number;
  growth: number;
  competition: number;
  monetization: number;
  fit: number;
  velocity: number[];
  why: string;
  audience: string;
  format: string;
  hook: string;
  prompt: string;
  examples: string[];
};

export const niches: Niche[] = [
  {
    id: "blocky-stories", name: "Blocky avatar stories", category: "Stories", views: 48200000, engagement: 9.4, growth: 138, competition: 34, monetization: 72, fit: 98,
    velocity: [22, 28, 31, 44, 52, 68, 92], why: "Simple characters, fast conflict, and caption-first storytelling perform well without a creator on camera.", audience: "13–24 short-form viewers", format: "20–45 second vertical story with game-like avatars, word captions, music bed, and a payoff every 6 seconds.", hook: "He joined the wrong server at 3:07 AM…", prompt: "A tense blocky-avatar story about a player who joins a forbidden server and realizes the owner knows his real name.", examples: ["Trolling in a funny voice", "Mystery server", "Last player online"],
  },
  {
    id: "stream-moments", name: "Streamer reaction clips", category: "IRL", views: 91800000, engagement: 7.8, growth: 72, competition: 82, monetization: 55, fit: 91,
    velocity: [54, 49, 55, 61, 66, 70, 78], why: "Recognizable creators supply the hook; clipping supplies the payoff and loopable reaction.", audience: "Fans of large streamers", format: "Facecam split layout, karaoke captions, quick zoom on reaction, platform-native title.", hook: "Nobody expected Duke to do this live…", prompt: "Find the loudest reaction in a stream and cut it into a 15-second vertical clip with captions.", examples: ["Kai reaction", "Speed chaos", "Streamer Awards"],
  },
  {
    id: "ai-history", name: "AI history explainers", category: "AI", views: 36600000, engagement: 8.8, growth: 117, competition: 41, monetization: 81, fit: 87,
    velocity: [18, 22, 31, 40, 49, 63, 74], why: "Curiosity hooks plus generated images make expensive-looking educational shorts cheap to produce.", audience: "18–34 learning and history viewers", format: "Fast narration, generated cinematic images, bold facts, map/timeline overlays.", hook: "This empire disappeared in one night.", prompt: "Create a 30-second cinematic explainer about the strangest empire collapse in history.", examples: ["Forgotten empires", "Weird rulers", "Ancient mysteries"],
  },
  {
    id: "sports-money", name: "Sports money breakdowns", category: "Sports", views: 24100000, engagement: 6.9, growth: 84, competition: 48, monetization: 86, fit: 82,
    velocity: [24, 27, 31, 36, 42, 51, 57], why: "Contracts, transfers and comparisons are searchable, remixable, and easy to visualize.", audience: "Sports fans and fantasy players", format: "Animated stat cards, player cutouts, cash counters, one surprising fact per scene.", hook: "This bench player makes more than a CEO.", prompt: "Make a fast vertical breakdown of the most overpaid athlete this week.", examples: ["NBA contracts", "Transfer fees", "Sponsorship money"],
  },
  {
    id: "ugc-shop", name: "TikTok Shop product clips", category: "Finance", views: 67300000, engagement: 5.7, growth: 96, competition: 77, monetization: 94, fit: 74,
    velocity: [36, 41, 43, 47, 52, 58, 63], why: "Affiliate payouts make even moderate view counts valuable; problem/solution clips are repeatable.", audience: "Impulse buyers and deal seekers", format: "Problem close-up, product demo, reaction, price anchor, comment bait.", hook: "I did not expect this $12 gadget to work.", prompt: "Write a punchy product-demo script for a weird but useful viral gadget.", examples: ["Kitchen gadgets", "Desk upgrades", "Beauty tools"],
  },
  {
    id: "game-clips", name: "Gameplay challenge clips", category: "Gameplay", views: 78400000, engagement: 7.4, growth: 68, competition: 86, monetization: 47, fit: 88,
    velocity: [58, 56, 59, 62, 61, 65, 69], why: "The challenge is instantly understandable and the ending creates a strong completion loop.", audience: "Casual and competitive gaming viewers", format: "Game capture, zoomed facecam, progress meter, sound-effect hits, vertical crop.", hook: "Beat this impossible obby with one life.", prompt: "Turn a long gameplay recording into three vertical challenge clips with progress captions.", examples: ["Obby challenge", "Minecraft but", "GTA chaos"],
  },
];

export const nichesById = Object.fromEntries(niches.map((n) => [n.id, n]));
export const compact = (n: number) => Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
export const nicheScore = (n: Niche) => Math.round(n.growth * .3 + n.engagement * 4 + n.fit * .25 + n.monetization * .12 - n.competition * .16);

export type AgentTool = { name: string; group: string; detail: string };
export const agentTools: AgentTool[] = [
  { name: "find_trending_niches", group: "Research", detail: "Rank rising niches by growth, competition and fit." },
  { name: "analyze_niche", group: "Research", detail: "Explain why a niche works and what formats recreate it." },
  { name: "analyze_competitor", group: "Research", detail: "Summarize hooks, cadence and visible formats from public examples." },
  { name: "write_prompt", group: "Create", detail: "Turn a niche or rough idea into a production-ready prompt." },
  { name: "write_script", group: "Create", detail: "Draft hook, scenes, narration and caption text." },
  { name: "generate_image", group: "Create", detail: "Plan AI image scenes for image-model backends." },
  { name: "generate_video", group: "Create", detail: "Plan AI video scenes for video-model backends." },
  { name: "generate_voiceover", group: "Create", detail: "Prepare narration text and voice direction." },
  { name: "import_video", group: "Clipping", detail: "Start a clipping project from a public link or upload." },
  { name: "find_highlights", group: "Clipping", detail: "Score the strongest moments in a long video." },
  { name: "cut_clip", group: "Clipping", detail: "Trim dead space and cut a vertical clip." },
  { name: "add_captions", group: "Clipping", detail: "Apply word-by-word caption presets." },
  { name: "remove_captions", group: "Tools", detail: "Clean burned-in caption regions when source rights permit it." },
  { name: "transcribe_video", group: "Tools", detail: "Create a searchable transcript and rewrite hooks." },
  { name: "write_title", group: "Publish", detail: "Create platform-specific titles." },
  { name: "write_hashtags", group: "Publish", detail: "Create focused hashtags without spam." },
  { name: "schedule_post", group: "Publish", detail: "Queue clips for TikTok, Shorts, Reels and X." },
  { name: "analyze_performance", group: "Publish", detail: "Compare retention, clicks and posting times once analytics are connected." },
];

export function agentAnswer(input: string) {
  const q = input.toLowerCase();
  if (/niche|trend|research|rising/.test(q)) {
    const top = [...niches].sort((a, b) => nicheScore(b) - nicheScore(a)).slice(0, 3);
    return {
      title: "Research agent plan",
      lines: top.map((n, i) => `${i + 1}. ${n.name} — ${compact(n.views)} views, +${n.growth}% growth, ${n.competition}% competition. Best hook: “${n.hook}”`),
      action: "Open Research",
      href: "/app/research",
    };
  }
  if (/script|write|hook|prompt/.test(q)) {
    const n = niches[0];
    return {
      title: "Script agent draft",
      lines: [`Hook: ${n.hook}`, "Scene 1: impossible problem in the first second.", "Scene 2: escalate with one visual twist every sentence.", "Scene 3: reveal the cost or secret.", "End: loop back to the opening question.", `Production prompt: ${n.prompt}`],
      action: "Open Prompt Writer",
      href: "/app/create",
    };
  }
  if (/clip|video|caption|transcribe|edit/.test(q)) {
    return {
      title: "Clipping agent plan",
      lines: ["1. Import the long video.", "2. Find moments using reaction, silence removal and topic spikes.", "3. Cut vertical clips with karaoke captions.", "4. Write platform titles and hashtags.", "5. Schedule the strongest version first."],
      action: "Open Projects",
      href: "/app/projects",
    };
  }
  return {
    title: "Kivlo agent plan",
    lines: ["I can research a niche, write a prompt, prepare a script, plan a clipping run, or create a posting schedule.", "Try: “Find 3 rising faceless niches” or “Clip my webinar into 5 vertical shorts.”"],
    action: "See agent tools",
    href: "/app/agents#tools",
  };
}
