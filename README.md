# Sarathi S — Applied AI Engineer

Portfolio built as a scroll-scrubbed motion film. Scroll down plays it forward; scroll up plays it in reverse.
Every visual is a pure function of the frame number (60 fps timeline, 2600 frames), derived from scroll position.

- `src/content.ts` — all copy (single source; edit here)
- `src/motion/theme.ts` — motion direction, colors, easing, duration palette
- `src/scenes/` — one component per scene; `index.ts` holds the storyboard and frame ranges
- `src/components/Stage.tsx` — native scroll → playhead (opening autoplays, then scroll scrubs forward/back with a hold per scene)
- `src/scenes/Repo3D.tsx` — three.js "merge river" for the repo-engine scene
- `src/components/TextVersion.tsx` — static version (reduced motion, screen readers, "Text version" button)

```bash
npm install
npm run dev
```
