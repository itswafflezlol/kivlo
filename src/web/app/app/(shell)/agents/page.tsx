"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { agentAnswer, agentTools } from "@/lib/research";

function Copy({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return <button onClick={() => { navigator.clipboard?.writeText(text).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1200); }} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">{copied ? "Copied" : "Copy"}</button>;
}

export default function AgentsPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "agent"; text?: string; title?: string; lines?: string[]; action?: string; href?: string }[]>([
    { role: "agent", title: "Kivlo agent online", lines: ["I can research trends, write prompts, plan generation, organize clipping work and prepare posts.", "Ask in plain English — no commands required."] },
  ]);
  const groups = useMemo(() => [...new Set(agentTools.map((t) => t.group))], []);
  function submit(e: FormEvent) {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    setMessages((m) => [...m, { role: "user", text: q }, { role: "agent", ...agentAnswer(q) }]);
    setInput("");
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 pb-16 md:px-7">
      <section className="overflow-hidden rounded-[32px] bg-ink p-6 text-white dark:bg-[#202020] md:p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_420px] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-lime">AI agents + MCP</p>
            <h2 className="mt-2 font-heading text-4xl font-bold tracking-tight md:text-5xl">Tell the agent what outcome you want.</h2>
            <p className="mt-3 max-w-2xl text-[#A1A5A0]">Research, script, generate, clip, caption and schedule without hunting through menus. Kivlo exposes the workflow as agent tools and a plain-language console.</p>
            <div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full bg-white/10 px-3 py-1.5 text-xs">Research agent</span><span className="rounded-full bg-white/10 px-3 py-1.5 text-xs">Prompt writer</span><span className="rounded-full bg-white/10 px-3 py-1.5 text-xs">Clipping operator</span><span className="rounded-full bg-white/10 px-3 py-1.5 text-xs">Publishing planner</span></div>
          </div>
          <div className="rounded-[24px] bg-white/8 p-5">
            <div className="flex items-center justify-between"><h3 className="font-semibold">MCP endpoint</h3><span className="rounded-full bg-lime px-2.5 py-1 text-xs font-bold text-ink">ready</span></div>
            <p className="mt-2 text-sm text-[#A1A5A0]">Connect ChatGPT, Claude or any MCP-compatible agent when Kivlo’s API backend is enabled.</p>
            <div className="mt-4 rounded-2xl bg-black/30 p-3 font-mono text-xs text-lime">https://api.kivlo.app/mcp</div>
            <div className="mt-3 flex gap-2"><Copy text="https://api.kivlo.app/mcp" /><Link href="#connect" className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/15">Connect</Link></div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <section className="rounded-[30px] bg-surface p-5 ring-1 ring-line md:p-6">
          <div className="flex items-center justify-between"><div><p className="text-sm font-semibold text-lime-deep">Plain-language console</p><h3 className="mt-1 font-heading text-2xl font-bold">Agent chat</h3></div><span className="rounded-full bg-lime-soft px-3 py-1 text-xs font-semibold">local demo</span></div>
          <div className="mt-5 max-h-[540px] space-y-4 overflow-y-auto rounded-[24px] bg-canvas p-4">
            {messages.map((m, i) => m.role === "user" ? (
              <div key={i} className="ml-auto max-w-[80%] rounded-[18px] rounded-br-md bg-ink p-3 text-sm text-white dark:bg-[#202020]">{m.text}</div>
            ) : (
              <div key={i} className="max-w-[88%] rounded-[18px] rounded-bl-md bg-surface p-4 ring-1 ring-line">
                <p className="font-semibold">{m.title}</p>
                {m.lines && <ul className="mt-2 space-y-1.5 text-sm text-slate">{m.lines.map((x) => <li key={x}>{x}</li>)}</ul>}
                {m.href && <Link href={m.href} className="mt-3 inline-flex rounded-full bg-lime px-4 py-2 text-xs font-bold text-ink">{m.action}</Link>}
              </div>
            ))}
          </div>
          <form onSubmit={submit} className="mt-4 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Find rising faceless niches, write a script, clip a video…" className="min-w-0 flex-1 rounded-full bg-canvas px-5 py-3 text-sm outline-none ring-1 ring-line focus:ring-lime" />
            <button className="rounded-full bg-lime px-6 py-3 font-bold text-ink">Run</button>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Find 3 rising faceless niches','Write a mystery story script','Clip my webinar into 5 shorts'].map((x) => <button key={x} onClick={() => setInput(x)} className="rounded-full bg-surface-2 px-3 py-1.5 text-xs text-slate hover:bg-lime-soft hover:text-fg">{x}</button>)}
          </div>
        </section>

        <aside id="connect" className="space-y-5">
          <section className="rounded-[30px] bg-surface p-5 ring-1 ring-line md:p-6">
            <h3 className="font-heading text-2xl font-bold">Connect your agent</h3>
            <div className="mt-4 space-y-3">
              <div className="rounded-[20px] bg-canvas p-4"><div className="flex items-center justify-between"><b>ChatGPT / OpenAI</b><span className="text-xs text-slate">MCP / API</span></div><p className="mt-1 text-sm text-slate">Use the endpoint plus an API key to let an agent research and draft Kivlo jobs.</p></div>
              <div className="rounded-[20px] bg-canvas p-4"><div className="flex items-center justify-between"><b>Claude</b><span className="text-xs text-slate">MCP</span></div><p className="mt-1 text-sm text-slate">Register the MCP server, then ask Claude to operate the exposed tools.</p></div>
              <div className="rounded-[20px] bg-canvas p-4"><div className="flex items-center justify-between"><b>Custom agent</b><span className="text-xs text-slate">REST / MCP</span></div><p className="mt-1 text-sm text-slate">Call the same tool contracts from your own workflow or automation.</p></div>
            </div>
          </section>
          <section className="rounded-[30px] bg-ink p-5 text-white dark:bg-[#202020] md:p-6">
            <h3 className="font-heading text-2xl font-bold">Safety rails</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#A1A5A0]"><li>Agents can draft and organize work before anything posts.</li><li>Publishing requires explicit approval and connected accounts.</li><li>Real generation requires configured provider keys; the static deployment uses local planning demos.</li></ul>
          </section>
        </aside>
      </div>

      <section id="tools" className="rounded-[30px] bg-surface p-5 ring-1 ring-line md:p-6">
        <div className="flex items-end justify-between gap-4"><div><p className="text-sm font-semibold text-lime-deep">Tool registry</p><h3 className="mt-1 font-heading text-2xl font-bold">{agentTools.length} agent tools</h3></div><p className="hidden max-w-md text-sm text-slate md:block">A clear action surface inspired by modern agent products, implemented for Kivlo’s clipping and story-video workflow.</p></div>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
          {groups.map((g) => (
            <div key={g} className="rounded-[22px] bg-canvas p-4"><h4 className="font-semibold">{g}</h4><div className="mt-3 space-y-3">{agentTools.filter((t) => t.group === g).map((t) => <div key={t.name} className="border-l-2 border-lime pl-3"><code className="text-xs font-semibold text-lime-deep">{t.name}</code><p className="mt-1 text-xs leading-relaxed text-slate">{t.detail}</p></div>)}</div></div>
          ))}
        </div>
      </section>
    </div>
  );
}
