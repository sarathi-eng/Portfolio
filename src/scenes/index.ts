import type { ComponentType } from "react";
import type { SceneProps } from "@/motion/kit";
import { S01Title } from "./S01Title";
import { S02Summary } from "./S02Summary";
import { S03Proof } from "./S03Proof";
import { S04Vidilearn } from "./S04Vidilearn";
import { S05Bench } from "./S05Bench";
import { S06Repos } from "./S06Repos";
import { S07Silas } from "./S07Silas";
import { S08Skills } from "./S08Skills";
import { S09Background } from "./S09Background";
import { S10Contact } from "./S10Contact";

/**
 * Storyboard (60 fps). Tag = attention / problem / fix / payoff.
 *  #  scene         frames      tag
 *  1  Title         0–300       attention  (0–90 autoplays on load)
 *  2  Summary       300–570     problem
 *  3  Proof         570–840     fix
 *  4  Vidilearn     840–1170    fix
 *  5  Benchmark     1170–1380   fix
 *  6  Repo engine   1380–1710   fix
 *  7  Silas         1710–1950   fix
 *  8  Skills        1950–2190   fix
 *  9  Background    2190–2400   payoff
 * 10  Contact       2400–2600   payoff
 * Total 2600 frames = 43.3 s.
 */
export type Scene = { id: string; label: string; dur: number; C: ComponentType<SceneProps>; start: number };

const LIST: Omit<Scene, "start">[] = [
  { id: "title", label: "Intro", dur: 300, C: S01Title },
  { id: "summary", label: "Summary", dur: 270, C: S02Summary },
  { id: "proof", label: "Proof", dur: 270, C: S03Proof },
  { id: "vidilearn", label: "Vidilearn", dur: 330, C: S04Vidilearn },
  { id: "bench", label: "Benchmark", dur: 210, C: S05Bench },
  { id: "repos", label: "Repo engine", dur: 330, C: S06Repos },
  { id: "silas", label: "Silas 0.6B", dur: 240, C: S07Silas },
  { id: "skills", label: "Skills", dur: 240, C: S08Skills },
  { id: "background", label: "Background", dur: 210, C: S09Background },
  { id: "contact", label: "Contact", dur: 200, C: S10Contact },
];

let acc = 0;
export const SCENES: Scene[] = LIST.map((s) => {
  const r = { ...s, start: acc };
  acc += s.dur;
  return r;
});
export const TOTAL = acc;
export const INTRO = 90;
