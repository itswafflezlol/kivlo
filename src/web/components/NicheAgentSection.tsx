import Reveal from "./Reveal";
import ArrowPill from "./ArrowPill";
import { compact, nicheScore, niches } from "@/lib/research";

const rows = [...niches].sort((a, b) => nicheScore(b) - nicheScore(a)).slice(0, 4);

export default function NicheAgentSection() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 pb-24">
      <Reveal>
        <p className="text-center text-sm font-medium text-slate">Research, agents, generation and clipping</p>
        <h2 className="mx-auto mt-4 max-w-3xl text-center font-heading text-balance text-3xl font-semibold leading-[1.15] sm:text-5xl">
          Know what to make <span className="text-slate">before you make it.</span>
        </h2>
      </Reveal>
      <div className="mt-12 grid gap-5 lg:grid-cols-[420px_1fr]">
        <Reveal delay={80}>
          <div className="overflow-hidden rounded-[28px] border-2 border-ink bg-ink text-white">
            <div className="border-b border-white/10 p-5">
              <p className="text-sm font-medium text-lime">Niche intelligence</p>
              <h3 className="mt-1 font-heading text-2xl font-bold">Trending now</h3>
            </div>
            {rows.map((n, i) => (
              <div key={n.id} className="flex items-center justify-between gap-4 border-b border-white/10 p-5 last:border-b-0">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-lime font-[family-name:var(--font-jetbrains)] text-sm font-bold text-ink">{i + 1}</span>
                  <div><p className="font-semibold">{n.name}</p><p className="text-xs text-slate-dark">{compact(n.views)} views · {n.category}</p></div>
                </div>
                <div className="text-right"><p className="font-[family-name:var(--font-jetbrains)] text-xl text-lime">+{n.growth}%</p><p className="text-[11px] text-slate-dark">growth</p></div>
              </div>
            ))}
          </div>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2">
          {[
            ["Research agent", "Ranks rising niches, explains why they work and turns them into video angles.", "01", "bg-mist"],
            ["Prompt writer", "Expands rough ideas into scenes, voice direction, captions and production-ready prompts.", "02", "bg-lime"],
            ["Clipping operator", "Imports long videos, finds highlight moments, cuts verticals and applies caption presets.", "03", "bg-lilac-soft"],
            ["Publishing planner", "Writes titles, hashtags and posting schedules for TikTok, Shorts, Reels and X.", "04", "bg-white ring-1 ring-line"],
          ].map(([title, body, num, skin], i) => (
            <Reveal key={title} delay={100 + i * 60}>
              <div className={`flex h-full flex-col justify-between rounded-[28px] p-6 transition-transform duration-200 ease-out hover:-translate-y-1 ${skin}`}>
                <div className="flex items-start justify-between"><span className="rounded-full bg-ink px-3 py-1 font-[family-name:var(--font-jetbrains)] text-xs text-white">{num}</span><span className="h-3 w-3 rounded-full bg-lime" /></div>
                <div className="mt-10"><h3 className="font-heading text-xl font-bold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-[#5A5E56]">{body}</p></div>
              </div>
            </Reveal>
          ))}
          <Reveal delay={340} className="sm:col-span-2">
            <div className="flex flex-col items-start justify-between gap-4 rounded-[28px] bg-ink p-6 text-white sm:flex-row sm:items-center">
              <div><p className="text-sm text-lime">MCP + plain-language agents</p><p className="mt-1 max-w-xl font-heading text-xl font-bold">“Find a niche, write the script, clip the best moments, then schedule the winners.”</p></div>
              <ArrowPill href="/app/agents">Try the agent</ArrowPill>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
