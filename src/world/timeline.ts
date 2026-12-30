/**
 * The timeline, in frames. Scroll is the only thing that moves it. `stops` = [frame, hold]: the
 * story rests there for `hold` screens of scroll so the shot can be read.
 */
type S = { id: string; label: string; dur: number; stops: [number, number][] };
const LIST: S[] = [
  { id: "opening", label: "Opening", dur: 380, stops: [[300, 0.15]] },
  { id: "statement", label: "What I build", dur: 240, stops: [[69, 0.35], [154, 0.3], [206, 0.35]] },
  { id: "proof", label: "Proof", dur: 240, stops: [[56, 0.35], [104, 0.35], [153, 0.35], [208, 0.35]] },
  { id: "ingest", label: "Vidilearn: ingest", dur: 260, stops: [[62, 0.35], [130, 0.2], [228, 0.3]] },
  { id: "find", label: "Vidilearn: search", dur: 240, stops: [[69, 0.35], [142, 0.35], [210, 0.35]] },
  { id: "bench", label: "Benchmark", dur: 230, stops: [[56, 0.3], [123, 0.35], [196, 0.45]] },
  { id: "repos", label: "Repo engine", dur: 376, stops: [[88, 0.35], [174, 0.4], [332, 0.5]] },
  { id: "silas", label: "Silas", dur: 230, stops: [[50, 0.3], [113, 0.35], [200, 0.45]] },
  { id: "skills", label: "Skills", dur: 200, stops: [[48, 0.2], [162, 0.6]] },
  { id: "years", label: "Background", dur: 230, stops: [[43, 0.3], [93, 0.3], [143, 0.3], [200, 0.35]] },
  { id: "contact", label: "Contact", dur: 280, stops: [[60, 0.35], [279, 0]] },
];
let acc = 0;
export const SCENES = LIST.map((s) => { const r = { ...s, start: acc }; acc += s.dur; return r; });
export const TOTAL = acc;
export const START = Object.fromEntries(SCENES.map((s) => [s.id, s.start])) as Record<string, number>;
export const STOPS: [number, number][] = SCENES.flatMap((s) => s.stops.map(([f, h]) => [s.start + f, h] as [number, number]));
