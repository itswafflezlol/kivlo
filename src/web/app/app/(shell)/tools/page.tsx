"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

function Card({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return <section className="rounded-[28px] bg-surface p-5 ring-1 ring-line md:p-6"><p className="text-sm font-semibold text-lime-deep">{eyebrow}</p><h3 className="mt-1 font-heading text-2xl font-bold">{title}</h3><div className="mt-4">{children}</div></section>;
}

export default function ToolsPage() {
  const [transcript, setTranscript] = useState("");
  const [topic, setTopic] = useState("blocky avatar mystery stories");
  const cleaned = useMemo(() => transcript
    .replace(/\[\d{1,2}:\d{2}(?::\d{2})?\]/g, "")
    .replace(/\d{1,2}:\d{2}(?::\d{2})?/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[\u00AD\u200B-\u200F\uFEFF]/g, "")
    .split("\n").map((x) => x.trim()).filter(Boolean).join("\n"), [transcript]);
  const hooks = useMemo(() => {
    const t = topic.trim() || "your niche";
    return [
      `Nobody talks about the weird side of ${t}…`,
      `I tested the most viral format in ${t} for 24 hours.`,
      `This ${t} video starts normal — then everything changes.`,
      `The fastest way to make ${t} clips people actually finish.`,
      `If your ${t} videos flop, this is probably why.`,
    ];
  }, [topic]);
  const tags = useMemo(() => topic.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 2).slice(0, 5).map((x) => `#${x}`), [topic]);

  return (
    <div className="mx-auto max-w-[1240px] space-y-6 px-4 pb-16 md:px-7">
      <section className="rounded-[32px] bg-ink p-6 text-white dark:bg-[#202020] md:p-8">
        <p className="text-sm font-semibold text-lime">Creator toolkit</p>
        <h2 className="mt-2 font-heading text-4xl font-bold tracking-tight md:text-5xl">Small utilities that remove annoying work.</h2>
        <p className="mt-3 max-w-2xl text-[#A1A5A0]">Transcripts, caption cleanup, hooks, hashtags and import workflows connected directly to clipping and generation.</p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card eyebrow="Transcript cleaner" title="Paste messy transcript, get clean text">
          <textarea value={transcript} onChange={(e) => setTranscript(e.target.value)} rows={8} placeholder={"[00:01] welcome back\n00:04 today we look at…"} className="w-full resize-none rounded-[18px] bg-canvas p-4 font-mono text-sm outline-none ring-1 ring-line focus:ring-lime" />
          <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]"><pre className="min-h-28 whitespace-pre-wrap rounded-[18px] bg-ink p-4 font-mono text-sm text-white dark:bg-[#202020]">{cleaned || "Clean transcript appears here."}</pre><button onClick={() => navigator.clipboard?.writeText(cleaned).catch(() => {})} className="h-fit rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-ink">Copy clean</button></div>
        </Card>

        <Card eyebrow="Hook writer" title="Generate hooks for any niche">
          <input value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full rounded-full bg-canvas px-4 py-3 text-sm outline-none ring-1 ring-line focus:ring-lime" />
          <div className="mt-4 space-y-2">{hooks.map((h, i) => <button key={h} onClick={() => navigator.clipboard?.writeText(h).catch(() => {})} className="block w-full rounded-[16px] bg-canvas p-3 text-left text-sm hover:bg-lime-soft"><b className="mr-2 font-mono text-lime-deep">{i + 1}</b>{h}</button>)}</div>
          <div className="mt-4 flex flex-wrap gap-2">{tags.map((x) => <span key={x} className="rounded-full bg-lime-soft px-3 py-1.5 text-xs font-semibold">{x}</span>)}</div>
        </Card>

        <Card eyebrow="Import workflow" title="Video downloader queue">
          <div className="rounded-[20px] bg-canvas p-4"><label className="text-sm font-semibold">Video URL</label><input placeholder="Paste a video link you own or have permission to use" className="mt-2 w-full rounded-full bg-surface px-4 py-3 text-sm outline-none ring-1 ring-line focus:ring-lime" /><div className="mt-3 grid gap-2 sm:grid-cols-3"><button className="rounded-full bg-lime px-4 py-2.5 text-sm font-bold text-ink">Import</button><button className="rounded-full bg-surface-2 px-4 py-2.5 text-sm font-semibold">Transcribe</button><button className="rounded-full bg-surface-2 px-4 py-2.5 text-sm font-semibold">Find clips</button></div></div>
          <p className="mt-3 text-sm text-slate">Static demo note: server-side downloading requires the Kivlo API/worker deployment and should only process content you own or are allowed to use.</p>
        </Card>

        <Card eyebrow="Caption utilities" title="Caption and metadata prep">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Remove caption noise", "Strip timestamps, markup and invisible unicode before rewriting."],
              ["Caption-safe rewrite", "Turn long transcript lines into short karaoke-friendly phrases."],
              ["Hashtag block", "Use focused tags instead of copying huge spam blocks."],
              ["Platform metadata", "Prepare titles and descriptions for TikTok, Shorts, Reels and X."],
            ].map(([a, b]) => <div key={a} className="rounded-[18px] bg-canvas p-4"><b>{a}</b><p className="mt-1 text-sm text-slate">{b}</p></div>)}
          </div>
          <Link href="/app/projects" className="mt-4 inline-flex rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-ink">Open clipping projects</Link>
        </Card>
      </div>
    </div>
  );
}
