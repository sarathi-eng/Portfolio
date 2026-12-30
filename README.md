# Sarathi S, Applied AI Engineer

A scroll-driven 3D film. One orange thread runs through one continuous world; the scroll moves the camera along it.
Scroll down plays it forward, scroll up plays it back. Everything on screen is a function of the scroll position plus the pointer.

- `src/content.ts`: all facts and links (single source; edit here)
- `src/world/timeline.ts`: scene order, lengths, and the rest point (stop) of every scene
- `src/world/world.ts`: renderer, camera path, ground, thread links, pointer, adaptive quality
- `src/world/setsA.ts`, `setsB.ts`, `setsC.ts`: the 3D sets, each with its own camera keys and pointer reactions
- `src/world/portrait.ts`, `face.ts`: the portrait made of digits, and the loose digits along the path
- `src/world/lib.ts`: materials, 3D text, ropes, easing, springs
- `src/world/scroll.ts`: wheel, touch and key input. The page has no scroll height, so a hard flick is capped and cannot run to the end
- `src/world/bubble.ts`: the "Swipe up" soap bubble on touch screens
- `src/components/Stage.tsx`: scroll position to playhead, opening, loading, resize
- `src/components/Captions.tsx`: headline and caption copy, and which corner each one sits in
- `src/components/TextVersion.tsx`: the same content as plain HTML (screen readers, and browsers without WebGL)

`?frame=N` holds the film on one frame, which is handy when adjusting a shot.
With "reduce motion" on, the film becomes one still per stop with a short fade between them.

```bash
npm install
npm run dev
```
