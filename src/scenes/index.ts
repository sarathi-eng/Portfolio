import type { ComponentType } from "react";
import type { SceneProps } from "@/motion/kit";
import { S01Intro } from "./S01Intro";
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
 * Storyboard (60 fps). Tag = attention / problem / fix / payoff. `stops` = holds the playhead
 * parks on; scrolling moves to the next/previous stop and the film plays there at authored speed.
 *  #  shot          frames  stops      tag
 *  1  Intro         260     200        attention  badge climbs, name lands
 *  2  Summary       340     300        problem    prompt clicked + typed, unfolds on warm sky
 *  3  Proof         300     230        fix        cards swing in on a lateral dolly
 *  4  Vidilearn     640     352, 600   fix        brand mark → panel (cursor hesitates) → pipeline dolly
 *  5  Benchmark     300     230        fix        widget, metrics fan out
 *  6  Repo engine   520     190, 460   fix        conflicts 0→3→0, pull back on zero
 *  7  Silas         320     250        fix        link pills → semantic clusters
 *  8  Skills        320     250        fix        camera tracks across the window
 *  9  Background    280     210        payoff     two documents settle
 * 10  Contact       340     339        payoff     kinetic type → brand end card
 */
export type Scene = { id: string; label: string; dur: number; stops: number[]; C: ComponentType<SceneProps>; start: number };

const LIST: Omit<Scene, "start">[] = [
  { id: "intro", label: "Intro", dur: 260, stops: [200], C: S01Intro },
  { id: "summary", label: "Summary", dur: 340, stops: [300], C: S02Summary },
  { id: "proof", label: "Proof", dur: 300, stops: [230], C: S03Proof },
  { id: "vidilearn", label: "Vidilearn", dur: 640, stops: [352, 600], C: S04Vidilearn },
  { id: "bench", label: "Benchmark", dur: 300, stops: [230], C: S05Bench },
  { id: "repos", label: "Repo engine", dur: 520, stops: [190, 460], C: S06Repos },
  { id: "silas", label: "Silas 0.6B", dur: 320, stops: [250], C: S07Silas },
  { id: "skills", label: "Skills", dur: 320, stops: [250], C: S08Skills },
  { id: "background", label: "Background", dur: 280, stops: [210], C: S09Background },
  { id: "contact", label: "Contact", dur: 340, stops: [339], C: S10Contact },
];

let acc = 0;
export const SCENES: Scene[] = LIST.map((s) => {
  const r = { ...s, start: acc };
  acc += s.dur;
  return r;
});
export const TOTAL = acc;
export const STOPS = SCENES.flatMap((s) => s.stops.map((l) => s.start + l));
