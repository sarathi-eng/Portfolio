---
name: studio
description: Animation and motion studio. Routes any animation, video, motion-graphics, rigging, physics or particle task to the right one of 20 open-source tools (Remotion, Anime.js, Motion, React Spring, Motion Canvas, Manim, mo.js, Flubber, KUTE.js, AnimXYZ, Lottie, Rive, Inochi2D, OpenToonz, Synfig, Blender, Three.js, Godot, Matter.js, tsParticles). Use when the user says "studio", or asks to animate, tween, morph, rig, make a video in code, or add physics/particles.
---

# studio

Five stages: **time, morph, ship, rig, fall.** Pick the stage, then the tool. Prefer what is already in the repo (this portfolio uses Next.js, React 18, three) before adding a dependency.

Rules:
- Check `package.json` first. Do not install a library until the task needs it.
- Never claim a render, build or install worked without the command output. Report failures as `[FAILED]` or `[BLOCKED]` with the exact error.
- Repo URLs below were completed from the truncated list; confirm one before cloning or depending on it.

## 1. Time: video and timelines
| Tool | Use for | Repo |
|---|---|---|
| Remotion | Video as React components; render to mp4 | github.com/remotion-dev/skills (agent skills), github.com/remotion-dev/remotion |
| Anime.js | Timelines, stagger, any DOM/SVG/JS-object tween | github.com/juliangarnier/anime |
| Motion | React layout transitions, `layout` / `layoutId`, gestures, scroll | github.com/motiondivision/motion |
| React Spring | Spring-physics UI motion instead of linear easing | github.com/pmndrs/react-spring |
| Motion Canvas | Animated explainers written as generator code | github.com/motion-canvas/motion-canvas |

## 2. Morph: shapes and math
| Tool | Use for | Repo |
|---|---|---|
| Manim | Math animation, 3Blue1Brown style (Python) | github.com/ManimCommunity/manim |
| mo.js | Bursts, shape and swirl effects | github.com/mojs/mojs |
| Flubber | Smooth interpolation between two SVG paths | github.com/veltman/flubber |
| KUTE.js | Tween any SVG attribute or path | github.com/thednp/kute.js |

## 3. Ship: put it in an app
| Tool | Use for | Repo |
|---|---|---|
| AnimXYZ | CSS-only choreography, no JS | github.com/ingram-projects/animxyz |
| Lottie Web | Play After Effects/vector JSON animations on any site | github.com/airbnb/lottie-web |
| Rive Runtime | State machines (idle / hover / play) in production UI | github.com/rive-app/rive-wasm, github.com/rive-app/rive-runtime |

## 4. Rig: characters and hand-drawn
| Tool | Use for | Repo |
|---|---|---|
| Inochi2D | 2D puppets: deform and rig | github.com/Inochi2D/inochi2d |
| OpenToonz | Hand-drawn / cel animation | github.com/opentoonz/opentoonz |
| Synfig | Vector tweening, no frame-by-frame | github.com/synfig/synfig |
| Blender | 3D rigging and character animation | github.com/blender/blender |

## 5. Fall: 3D, physics, particles
| Tool | Use for | Repo |
|---|---|---|
| Three.js | Animated 3D scenes in the browser (already a dependency here) | github.com/mrdoob/three.js |
| Godot | Game animation systems, AnimationTree | github.com/godotengine/godot |
| Matter.js | 2D rigid-body physics | github.com/liabru/matter-js |
| tsParticles | Particle bursts as final polish | github.com/tsparticles/tsparticles |

## Picking fast
- Video file out, in code: Remotion (React) or Motion Canvas (explainers) or Manim (math).
- UI micro-interaction in React: Motion, then React Spring if physics feel is the point.
- Shape A becomes shape B: Flubber, or KUTE.js if already tweening SVG.
- Designer hands off an animation: Lottie (After Effects) or Rive (interactive states).
- Character, needs a skeleton: Inochi2D (2D), Blender (3D).
- Things should drop and collide: Matter.js (2D), Three.js plus a physics lib (3D).
- Celebration or ambient polish: tsParticles, then mo.js for bursts.
- Zero JS, static site: AnimXYZ or plain CSS.

## Workflow
1. Name the stage and the tool, one line of reasoning.
2. Check the repo for an existing dependency and existing motion conventions.
3. Install only the chosen tool(s) and show the command output.
4. Build, run, and verify in the browser or render output before saying it works.
5. Respect `prefers-reduced-motion` for anything shipped to the web.
