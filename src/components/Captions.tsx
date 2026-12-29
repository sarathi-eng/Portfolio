"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { education, experience, founder, person, repoEngine, silas, stats, vidilearn } from "@/content";
import { SCENES, START } from "@/world/timeline";
import type { P3 } from "@/world/lib";
import type { World } from "@/world/world";

/**
 * Real text over the 3D. Each line has a frame range; heading and note travel at different rates,
 * so the words sit on their own depth plane. Everything is written straight to `style`, never
 * through React state, so scrolling causes no re-render.
 */
type Cap = { s: string; a: number; b: number; pos: string; h: string; p?: string; wide?: string };
const CAPS: Cap[] = [
  { s: "statement", a: 134, b: 164, pos: "bl", h: "Merge conflicts, fixed by agents", p: "Automated with the Jules API, from detection to the merged pull request." },
  { s: "statement", a: 190, b: 216, pos: "tr", h: "24/7 on a Linux VPS", p: "Docker cron jobs, health checks and error alerts." },
  { s: "proof", a: 36, b: 62, pos: "tl", h: stats[0].label, p: stats[0].note },
  { s: "proof", a: 82, b: 112, pos: "tr", h: stats[1].label, p: stats[1].note },
  { s: "proof", a: 132, b: 164, pos: "tl", h: "Training pairs", wide: ", one pin each", p: stats[2].note },
  { s: "proof", a: 184, b: 218, pos: "tr", h: "18+ production repositories", p: stats[3].note },
  { s: "ingest", a: 30, b: 74, pos: "bl", h: vidilearn.name, p: "Local-first RAG engine and MCP server. Feed it anything." },
  { s: "ingest", a: 200, b: 240, pos: "br", h: vidilearn.pipeline.extract[0], p: "Offline-first. One SQLite file, no API keys." },
  { s: "find", a: 40, b: 80, pos: "tl", h: "FTS5 · BM25 + sqlite-vec", p: "Keyword and dense vector search, side by side." },
  { s: "find", a: 114, b: 156, pos: "tl", h: "RRF, then cross-encoder rerank", p: "Two lists become one ranking. The best page climbs." },
  { s: "find", a: 186, b: 222, pos: "br", h: "MCP server, to AI agents", p: "The winning page goes straight to the agent that asked." },
  { s: "bench", a: 30, b: 70, pos: "tl", h: "Dual-core i5-5300U", p: "No GPU. BEIR SciFact, 5,183 documents, 300 queries." },
  { s: "bench", a: 100, b: 142, pos: "br", h: "Median, top 10", p: "429 ms with the reranker on." },
  { s: "bench", a: 178, b: 210, pos: "tl", h: "+547 ms buys +0.026 nDCG@10", p: "Trails are drawn to scale." },
  { s: "repos", a: 50, b: 104, pos: "tr", h: repoEngine.name, p: "Generates, audits and synchronizes content across 18+ GitHub repositories." },
  { s: "repos", a: 142, b: 190, pos: "br", h: repoEngine.steps[1], p: "The engine intercepts the merge collision first." },
  { s: "repos", a: 206, b: 262, pos: "bl", h: repoEngine.steps[2], p: "One agent takes the conflict and pulls it straight." },
  { s: "repos", a: 296, b: 352, pos: "tr", h: "0 conflicts", p: `${repoEngine.steps[3]}. No manual oversight.` },
  { s: "silas", a: 24, b: 62, pos: "tl", h: silas.name, p: "LoRA fine-tune of Qwen3-Embedding-0.6B." },
  { s: "silas", a: 90, b: 126, pos: "bl plate", h: "27,368 pairs, in order", p: stats[2].note.replace(" for Silas v6", "") + "." },
  { s: "silas", a: 180, b: 214, pos: "tr", h: "+0.027 average nDCG@10", p: "95% CI 0.021 to 0.033. Orange is the gain." },
  { s: "years", a: 24, b: 56, pos: "tl", h: `${founder.title}, ${founder.org}`, p: "Since Nov 2023. AI agents, workflow automation and custom software." },
  { s: "years", a: 74, b: 106, pos: "tr", h: experience.title, p: "Since 2024, remote. Self-directed production systems." },
  { s: "years", a: 124, b: 156, pos: "tl", h: education.cert, p: education.certMeta },
  { s: "years", a: 178, b: 212, pos: "tr", h: education.short, p: `${education.degree}. ${education.period}.` },
];
/** small labels pinned to a point in the 3D scene */
type Tag = { s: string; a: number; b: number; at: (p: boolean) => P3; h: string; p?: string; box?: boolean };
const bar = (i: number, v: number) => (p: boolean): P3 => [(i - 1) * 3.7 * (p ? 0.72 : 1), v * 5.4 + 0.3, -52];
const TAGS: Tag[] = [
  { s: "bench", a: 184, b: 210, at: (p) => (p ? [57.2, 0, 5.4] : [57, 0, 5]), h: "0.673", p: "reranker off" },
  { s: "bench", a: 188, b: 210, at: (p) => (p ? [60.6, 0, 2] : [62.2, 0, 2.2]), h: "0.688", p: "top 10" },
  { s: "bench", a: 192, b: 210, at: (p) => (p ? [60.4, 0.1, -4.6] : [70.2, 0, -0.2]), h: "0.714", p: "top 100" },
  { s: "repos", a: 146, b: 196, at: () => [28, 0.2, 0], h: "3 conflicts", box: true },
  { s: "silas", a: 178, b: 214, at: bar(0, 0.74), h: "0.740", p: "SciFact, from 0.699" },
  { s: "silas", a: 183, b: 214, at: bar(1, 0.378), h: "0.378", p: "NFCorpus, from 0.356" },
  { s: "silas", a: 188, b: 214, at: bar(2, 0.486), h: "0.486", p: "FiQA, from 0.467" },
];
const IDX = Object.fromEntries(SCENES.map((s, i) => [s.id, i]));
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x), out = (x: number) => 1 - (1 - c01(x)) ** 3;

export type CaptionsHandle = { update: (f: number, w: World, portrait: boolean, still: boolean) => void };

const show = (el: HTMLElement | null, k: number, y: number, x = 0) => {
  if (!el) return;
  const v = k > 0.004;
  if (el.style.visibility !== (v ? "visible" : "hidden")) el.style.visibility = v ? "visible" : "hidden";
  if (v) { el.style.opacity = k.toFixed(3); el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; }
};

const Name = () => <>{person.name.split("").map((c, i) => <span className="ch" key={i}><i>{c === " " ? "\u00a0" : c}</i></span>)}<b className="dot" /></>;

export const Captions = forwardRef<CaptionsHandle>(function Captions(_, ref) {
  const caps = useRef<(HTMLDivElement | null)[]>([]), tags = useRef<(HTMLDivElement | null)[]>([]), hero = useRef<HTMLDivElement>(null), end = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    update(f, w, portrait, still) {
      const m = still ? 0 : 1;
      CAPS.forEach((c, i) => {
        const el = caps.current[i]; if (!el) return;
        const l = f - START[c.s], a = out((l - c.a) / 18), b = c01((l - c.b) / 14), k = still ? +(l >= c.a && l < c.b + 14) : a * (1 - b);
        show(el, k, 0);
        if (k > 0.004) { (el.children[0] as HTMLElement).style.transform = `translate3d(0,${(((1 - a) * 44 - b * b * 60) * m).toFixed(2)}px,0)`; (el.children[1] as HTMLElement).style.transform = `translate3d(0,${(((1 - a) * 84 - b * b * 28) * m).toFixed(2)}px,0)`; }
      });
      TAGS.forEach((c, i) => {
        const el = tags.current[i]; if (!el) return;
        const l = f - START[c.s], k = out((l - c.a) / 14) * (1 - c01((l - c.b) / 10)); if (k <= 0.004) return show(el, 0, 0);
        const q = w.project(IDX[c.s], c.at(portrait)); show(el, q.on ? k : 0, q.y + (1 - k) * 16 * m, q.x);
        if (c.box) (el.firstChild as HTMLElement).style.transform = `translate(-50%,-50%) scale(${(1.5 - 0.5 * k).toFixed(3)})`;
      });
      const name = (el: HTMLDivElement | null, a: number, b: number) => {
        if (!el) return; const o = c01((f - b) / 26), v = f > a && o < 1; el.style.visibility = v ? "visible" : "hidden"; if (!v) return;
        el.style.opacity = String(1 - o); el.style.transform = `translate3d(${(-o * o * 120 * m).toFixed(1)}px,0,0)`;
        el.querySelectorAll<HTMLElement>(".ch i").forEach((x, i) => { x.style.transform = `translate3d(0,${((1 - out((f - a - i * 2.5) / 26)) * 108 * m).toFixed(2)}%,0)`; });
        const d = el.querySelector<HTMLElement>(".dot")!, z = c01((f - a - 30) / 16), s = z === 0 ? 0 : 1 + 2.4 * (z - 1) ** 3 + 1.4 * (z - 1) ** 2; d.style.transform = `scale(${s.toFixed(3)})`;
        el.querySelectorAll<HTMLElement>(".rise").forEach((x, i) => { const k = out((f - a - 20 - i * 7) / 24); x.style.opacity = k.toFixed(3); x.style.transform = `translate3d(0,${((1 - k) * (26 + i * 12) * m).toFixed(2)}px,0)`; });
      };
      name(hero.current, 226, 314); name(end.current, START.contact + 206, 1e9);
      const on = f > START.contact + 236; if (end.current && end.current.inert === on) end.current.inert = !on;
    },
  }), []);

  return (
    <div className="overlay">
      <div aria-hidden="true">
        <div ref={hero} className="hero" style={{ visibility: "hidden" }}>
          <div className="name"><Name /></div>
          <div className="role rise">{person.role}</div>
          <div className="focus rise">{person.focus}</div>
          <div className="place rise">{person.location} · {person.availability}</div>
        </div>
        {CAPS.map((c, i) => (
          <div key={i} ref={(e) => { caps.current[i] = e; }} className={`cap ${c.pos}${c.s === "bench" ? " inv" : ""}`} style={{ visibility: "hidden" }}>
            <div className="cap-h">{c.h}{c.wide && <span className="wide">{c.wide}</span>}</div>
            <div className="cap-p">{c.p}</div>
          </div>
        ))}
        {TAGS.map((c, i) => (
          <div key={i} ref={(e) => { tags.current[i] = e; }} className={`tag${c.s === "bench" ? " inv" : ""}${c.box ? " box" : ""}`} style={{ visibility: "hidden" }}>
            {c.box ? <div className="bracket"><b>{c.h}</b><i /><i /><i /><i /></div> : <><b>{c.h}</b><span>{c.p}</span></>}
          </div>
        ))}
      </div>
      <div ref={end} className="hero end" style={{ visibility: "hidden" }}>
        <div className="name" aria-label={person.name}><Name /></div>
        <nav className="links rise" aria-label="Profiles">
          {person.links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer" data-magnet><span data-t={l.label}>{l.label}</span></a>)}
        </nav>
        <div className="rise"><a className="mail" href={`mailto:${person.email}`} data-magnet><span>Email me</span></a></div>
      </div>
    </div>
  );
});
