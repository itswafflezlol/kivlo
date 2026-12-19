"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { nichesById } from "@/lib/research";

const models = [
  { id: "kivlo", name: "Kivlo Story Engine", type: "Avatars + narration", cost: 2, speed: "Fast", quality: "Native" },
  { id: "kling", name: "Kling-style video", type: "Cinematic AI video", cost: 18, speed: "Medium", quality: "High" },
  { id: "veo", name: "Veo-style video", type: "Realistic AI video", cost: 24, speed: "Slow", quality: "Highest" },
  { id: "image", name: "Image storyboard", type: "AI images + motion", cost: 8, speed: "Fast", quality: "High" },
  { id: "clip", name: "Clip existing video", type: "Kivlo clipping workflow", cost: 1, speed: "Fast", quality: "Source" },
];
const voices = ["Energetic narrator", "Calm storyteller", "Documentary", "Meme voice", "No voice"];
const styles = ["Blocky avatar", "Cinematic", "Gameplay split", "Dark mystery", "Clean educational", "UGC product"];

function CreatePageInner() {
  const initialNiche = nichesById[useSearchParams().get("niche") ?? ""];
  const [idea, setIdea] = useState(initialNiche?.prompt ?? "");
  const [model, setModel] = useState(models[0]);
  const [style, setStyle] = useState(initialNiche?.category === "Stories" ? "Blocky avatar" : initialNiche?.category === "Gameplay" ? "Gameplay split" : styles[0]);
  const [voice, setVoice] = useState(voices[0]);
  const [duration, setDuration] = useState(30);
  const [ratio, setRatio] = useState("9:16");
  const [captions, setCaptions] = useState(true);
  const [music, setMusic] = useState(true);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setPct((p) => {
      if (p >= 100) { clearInterval(id); setRunning(false); setDone(true); return 100; }
      return Math.min(100, p + 4 + Math.random() * 7);
    }), 160);
    return () => clearInterval(id);
  }, [running]);

  const credits = Math.max(1, Math.ceil((duration / 30) * model.cost));
  const enhanced = useMemo(() => {
    const base = idea.trim() || "A surprising vertical short that hooks viewers in the first second";
    return `${base}\n\nVisual style: ${style}. Format: ${ratio}, ${duration}s, fast opening, clear payoff, no dead air. Voice: ${voice}. Captions: ${captions ? "large word-by-word captions" : "off"}. Music: ${music ? "subtle tension bed with clean ducking" : "off"}. End with a loopable final line.`;
  }, [idea, style, ratio, duration, voice, captions, music]);
  const scenes = useMemo(() => [
    { t: "0–2s", title: "Hook", text: idea.trim().split(/[.!?]/)[0] || "Open on the impossible premise immediately." },
    { t: "2–8s", title: "Escalation", text: `Introduce the main conflict with ${style.toLowerCase()} visuals and rapid caption hits.` },
    { t: "8–20s", title: "Reveal", text: "Twist the meaning of the opening scene; every sentence changes what the viewer knows." },
    { t: `${Math.max(10, duration - 8)}–${duration}s`, title: "Payoff", text: "Resolve with a visual punchline or cliffhanger that loops back to the first frame." },
  ], [idea, style, duration]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 md:px-7">
      <section className="grid gap-5 xl:grid-cols-[410px_1fr]">
        <aside className="rounded-[30px] bg-surface p-5 ring-1 ring-line md:p-6">
          <p className="text-sm font-semibold text-lime-deep">AI video generator</p>
          <h2 className="mt-1 font-heading text-3xl font-bold">Idea to video</h2>
          <p className="mt-2 text-sm text-slate">Write the prompt once. Kivlo turns it into scenes, narration direction, captions and a clipping-ready production plan.</p>

          <label className="mt-6 block text-sm font-semibold">Prompt / idea</label>
          <textarea value={idea} onChange={(e) => setIdea(e.target.value)} rows={7} placeholder="Describe the short you want, or paste a rough idea…" className="mt-2 w-full resize-none rounded-[20px] bg-canvas p-4 text-sm leading-relaxed outline-none ring-1 ring-line focus:ring-lime" />
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.values(nichesById).slice(0, 3).map((n) => <button key={n.id} onClick={() => setIdea(n.prompt)} className="rounded-full bg-lime-soft px-3 py-1.5 text-xs font-medium hover:bg-lime">{n.name}</button>)}
          </div>

          <label className="mt-5 block text-sm font-semibold">Engine</label>
          <div className="mt-2 space-y-2">
            {models.map((m) => (
              <button key={m.id} onClick={() => setModel(m)} className={`w-full rounded-[18px] p-3 text-left ring-1 transition-colors ${model.id === m.id ? "bg-ink text-white ring-ink dark:bg-[#202020]" : "bg-canvas ring-line hover:bg-lime-soft"}`}>
                <span className="flex items-center justify-between"><b>{m.name}</b><span className={`font-mono text-xs ${model.id === m.id ? "text-lime" : "text-slate"}`}>{m.cost} cr</span></span>
                <span className={`mt-1 block text-xs ${model.id === m.id ? "text-[#A1A5A0]" : "text-slate"}`}>{m.type} · {m.speed} · {m.quality}</span>
              </button>
            ))}
          </div>
        </aside>

        <main className="space-y-5">
          <section className="rounded-[30px] bg-surface p-5 ring-1 ring-line md:p-6">
            <div className="grid gap-4 md:grid-cols-4">
              <label className="text-sm font-semibold">Duration<select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="mt-2 w-full rounded-full bg-canvas px-4 py-2.5 ring-1 ring-line"><option value={15}>15 sec</option><option value={30}>30 sec</option><option value={45}>45 sec</option><option value={60}>60 sec</option></select></label>
              <label className="text-sm font-semibold">Shape<select value={ratio} onChange={(e) => setRatio(e.target.value)} className="mt-2 w-full rounded-full bg-canvas px-4 py-2.5 ring-1 ring-line"><option>9:16</option><option>1:1</option><option>16:9</option></select></label>
              <label className="text-sm font-semibold">Style<select value={style} onChange={(e) => setStyle(e.target.value)} className="mt-2 w-full rounded-full bg-canvas px-4 py-2.5 ring-1 ring-line">{styles.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="text-sm font-semibold">Voice<select value={voice} onChange={(e) => setVoice(e.target.value)} className="mt-2 w-full rounded-full bg-canvas px-4 py-2.5 ring-1 ring-line">{voices.map((x) => <option key={x}>{x}</option>)}</select></label>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button onClick={() => setCaptions(!captions)} className={`rounded-full px-4 py-2 text-sm font-semibold ${captions ? "bg-lime text-ink" : "bg-surface-2 text-slate"}`}>Word captions {captions ? "on" : "off"}</button>
              <button onClick={() => setMusic(!music)} className={`rounded-full px-4 py-2 text-sm font-semibold ${music ? "bg-lime text-ink" : "bg-surface-2 text-slate"}`}>Music bed {music ? "on" : "off"}</button>
              <span className="ml-auto rounded-full bg-canvas px-4 py-2 font-mono text-sm ring-1 ring-line">Estimated cost: {credits} credits</span>
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
            <div className="rounded-[30px] bg-ink p-5 text-white dark:bg-[#202020] md:p-6">
              <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold text-lime">Prompt writer</p><h3 className="mt-1 font-heading text-2xl font-bold">Production-ready prompt</h3></div><button onClick={() => navigator.clipboard?.writeText(enhanced).catch(() => {})} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/15">Copy</button></div>
              <pre className="mt-4 whitespace-pre-wrap rounded-[20px] bg-black/25 p-4 font-mono text-sm leading-relaxed text-[#D9D9D6]">{enhanced}</pre>
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {scenes.map((s) => <div key={s.t} className="rounded-[18px] bg-white/8 p-4"><p className="font-mono text-xs text-lime">{s.t}</p><h4 className="mt-1 font-semibold">{s.title}</h4><p className="mt-1 text-sm text-[#A1A5A0]">{s.text}</p></div>)}
              </div>
            </div>

            <aside className="rounded-[30px] bg-surface p-5 ring-1 ring-line md:p-6">
              <h3 className="font-heading text-xl font-bold">Generate</h3>
              <p className="mt-2 text-sm text-slate">This static demo plans the render locally. Connect Kivlo’s worker/API keys to execute real model jobs.</p>
              <div className="mt-5 aspect-[9/16] overflow-hidden rounded-[22px] bg-ink p-4 text-white dark:bg-[#181818]">
                <div className="flex h-full flex-col justify-between rounded-[18px] border border-white/15 bg-gradient-to-b from-carbon to-black p-4">
                  <div><p className="text-xs text-lime">{style}</p><h4 className="mt-2 font-heading text-xl font-bold">{scenes[0].text.slice(0, 80)}</h4></div>
                  {captions && <p className="rounded-xl bg-black/60 p-3 text-center font-heading text-2xl font-black tracking-tight">{scenes[0].title.toUpperCase()}</p>}
                  <p className="text-center text-xs text-[#A1A5A0]">Kivlo preview · {ratio}</p>
                </div>
              </div>
              {running || pct > 0 ? <div className="mt-4"><div className="flex justify-between text-xs"><span>{done ? "Plan generated" : "Preparing render plan"}</span><span>{Math.round(pct)}%</span></div><div className="mt-1 h-2 rounded-full bg-surface-2"><div className="h-full rounded-full bg-lime transition-all" style={{ width: `${pct}%` }} /></div></div> : null}
              <button onClick={() => { setPct(0); setDone(false); setRunning(true); }} disabled={running} className="mt-5 w-full rounded-full bg-lime py-3 font-bold text-ink disabled:opacity-60">{running ? "Generating…" : "Generate production plan"}</button>
              {done && <div className="mt-4 rounded-[18px] bg-lime-soft p-4 text-sm"><b>Ready.</b> Send this into a clipping project, schedule it, or ask an agent to create variations.</div>}
              <div className="mt-4 grid grid-cols-2 gap-2 text-center text-sm"><Link href="/app/projects" className="rounded-full bg-surface-2 py-2.5 font-semibold">Clip source</Link><Link href="/app/agents" className="rounded-full bg-surface-2 py-2.5 font-semibold">Ask agent</Link></div>
            </aside>
          </section>
        </main>
      </section>
    </div>
  );
}

export default function CreatePage() {
  return <Suspense><CreatePageInner /></Suspense>;
}
