"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { compact, nicheScore, niches, type Niche } from "@/lib/research";

function Spark({ values, color = "#BDEF72" }: { values: number[]; color?: string }) {
  const max = Math.max(...values), min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${34 - ((v - min) / Math.max(1, max - min)) * 28}`).join(" ");
  return <svg viewBox="0 0 100 36" className="h-9 w-24" aria-hidden><polyline points={pts} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function Bar({ label, value, inverse = false }: { label: string; value: number; inverse?: boolean }) {
  const good = inverse ? 100 - value : value;
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs"><span className="text-slate">{label}</span><span className="font-mono font-medium">{value}%</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-2"><div className={`h-full rounded-full ${good > 65 ? "bg-lime" : good > 40 ? "bg-heat" : "bg-error"}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <div className="rounded-[22px] bg-surface p-5 ring-1 ring-line"><p className="text-xs font-medium uppercase tracking-wide text-slate">{label}</p><p className="mt-2 font-heading text-3xl font-bold">{value}</p><p className="mt-1 text-sm text-slate">{detail}</p></div>;
}

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<Niche>(niches[0]);
  const cats = ["All", ...new Set(niches.map((n) => n.category))];
  const list = useMemo(() => [...niches]
    .filter((n) => (category === "All" || n.category === category) && (!query || `${n.name} ${n.why}`.toLowerCase().includes(query.toLowerCase())))
    .sort((a, b) => nicheScore(b) - nicheScore(a)), [query, category]);
  const totalViews = niches.reduce((a, n) => a + n.views, 0);
  const avgGrowth = Math.round(niches.reduce((a, n) => a + n.growth, 0) / niches.length);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 pb-16 md:px-7">
      <section className="overflow-hidden rounded-[32px] bg-ink p-6 text-white dark:bg-[#202020] md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-lime">Niche intelligence</p>
            <h2 className="mt-2 font-heading text-4xl font-bold tracking-tight md:text-5xl">Find what is blowing up before you make the clip.</h2>
            <p className="mt-3 text-[#A1A5A0]">Research demand, inspect why a format works, then send the winning angle straight into Kivlo’s clipping or generation workflow.</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white/8 p-4"><p className="font-mono text-2xl text-lime">{compact(totalViews)}</p><p className="text-xs text-[#A1A5A0]">tracked views</p></div>
            <div className="rounded-2xl bg-white/8 p-4"><p className="font-mono text-2xl text-lime">{avgGrowth}%</p><p className="text-xs text-[#A1A5A0]">avg growth</p></div>
            <div className="rounded-2xl bg-white/8 p-4"><p className="font-mono text-2xl text-lime">{niches.length}</p><p className="text-xs text-[#A1A5A0]">live niches</p></div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <Metric label="Best opportunity" value={[...niches].sort((a, b) => nicheScore(b) - nicheScore(a))[0].name} detail="Highest combined growth, fit and monetization score" />
        <Metric label="Fastest riser" value="+138%" detail="Blocky avatar stories this week" />
        <Metric label="Formats analyzed" value="39.5K" detail="Public short-form examples in the demo dataset" />
        <Metric label="Agent ready" value="17 tools" detail="Research, create, clip and publish actions" />
      </section>

      <div className="grid gap-5 xl:grid-cols-[430px_1fr]">
        <section className="rounded-[28px] bg-surface p-4 ring-1 ring-line">
          <div className="flex gap-2">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search niches or hooks" className="min-w-0 flex-1 rounded-full bg-canvas px-4 py-2.5 text-sm outline-none ring-1 ring-line focus:ring-lime" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-full bg-canvas px-3 py-2 text-sm ring-1 ring-line"><option>All</option>{cats.slice(1).map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div className="mt-4 space-y-2">
            {list.map((n, i) => (
              <button key={n.id} onClick={() => setSelected(n)} className={`w-full rounded-[20px] p-4 text-left transition-colors ${selected.id === n.id ? "bg-ink text-white dark:bg-[#181818]" : "bg-canvas hover:bg-lime-soft"}`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3"><span className={`grid h-8 w-8 place-items-center rounded-full font-mono text-xs font-bold ${selected.id === n.id ? "bg-lime text-ink" : "bg-surface"}`}>{i + 1}</span><div><h3 className="font-semibold">{n.name}</h3><p className={`text-xs ${selected.id === n.id ? "text-[#A1A5A0]" : "text-slate"}`}>{n.category} · {compact(n.views)} views</p></div></div>
                  <Spark values={n.velocity} />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs"><span className={selected.id === n.id ? "text-[#A1A5A0]" : "text-slate"}>Growth <b className="text-lime-deep">+{n.growth}%</b></span><span>Score <b>{nicheScore(n)}</b></span></div>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[28px] bg-surface p-5 ring-1 ring-line md:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div><p className="text-sm font-semibold text-lime-deep">{selected.category} niche</p><h2 className="mt-1 font-heading text-3xl font-bold">{selected.name}</h2><p className="mt-2 max-w-2xl text-slate">{selected.why}</p></div>
            <div className="flex gap-2"><Link href={`/app/create?niche=${selected.id}`} className="rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-ink">Generate video</Link><Link href="/app/agents" className="rounded-full bg-surface-2 px-5 py-2.5 text-sm font-semibold">Send to agent</Link></div>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_330px]">
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Bar label="Audience engagement" value={Math.round(selected.engagement * 10)} />
                <Bar label="Weekly growth" value={Math.min(100, selected.growth)} />
                <Bar label="Monetization potential" value={selected.monetization} />
                <Bar label="Competition" value={selected.competition} inverse />
              </div>
              <div className="rounded-[22px] bg-canvas p-5">
                <h3 className="font-heading text-lg font-bold">Why it works</h3>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <div><p className="text-xs uppercase tracking-wide text-slate">Audience</p><p className="mt-1 text-sm font-medium">{selected.audience}</p></div>
                  <div><p className="text-xs uppercase tracking-wide text-slate">Winning format</p><p className="mt-1 text-sm font-medium">{selected.format}</p></div>
                  <div><p className="text-xs uppercase tracking-wide text-slate">Hook pattern</p><p className="mt-1 text-sm font-medium">“{selected.hook}”</p></div>
                </div>
              </div>
              <div className="rounded-[22px] bg-canvas p-5">
                <h3 className="font-heading text-lg font-bold">Recreate it</h3>
                <p className="mt-2 rounded-2xl bg-surface p-4 font-mono text-sm leading-relaxed ring-1 ring-line">{selected.prompt}</p>
                <div className="mt-3 flex flex-wrap gap-2">{selected.examples.map((x) => <span key={x} className="rounded-full bg-lime-soft px-3 py-1 text-xs font-medium">{x}</span>)}</div>
              </div>
            </div>
            <aside className="space-y-4">
              <div className="rounded-[22px] bg-ink p-5 text-white dark:bg-[#202020]"><p className="text-xs text-[#A1A5A0]">Opportunity score</p><p className="mt-1 font-mono text-5xl text-lime">{nicheScore(selected)}</p><p className="mt-2 text-sm text-[#A1A5A0]">Weighted from growth, engagement, fit, monetization and competition.</p></div>
              <div className="rounded-[22px] bg-canvas p-5"><h3 className="font-semibold">Workflow</h3><ol className="mt-3 space-y-3 text-sm text-slate"><li><b className="text-fg">1.</b> Validate the niche metrics.</li><li><b className="text-fg">2.</b> Generate or clip three variations.</li><li><b className="text-fg">3.</b> Test hooks across platforms.</li><li><b className="text-fg">4.</b> Feed results back into Research.</li></ol></div>
              <div className="rounded-[22px] bg-lime-soft p-5"><h3 className="font-semibold">Agent prompt</h3><p className="mt-2 text-sm text-slate">“Analyze {selected.name}, write three hooks, generate the strongest video concept, then prepare a posting schedule.”</p></div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}
