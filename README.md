# AI Motion — Text → Animation Generator

**The Midjourney of Character Animation**

Type a description, get production-ready motion capture animation. No rigging. No keyframing. Just words.

## Features

- 🎯 **Text → Motion** — Natural language to animation
- 🔗 **Motion Blending** — Smooth crossfade stitching between clips
- 📦 **Export GLTF/GLB** — Ready for Blender, Unreal, Roblox, Unity
- 🎮 **70+ Motions** — Walk, run, jump, fight, dance, and more
- ⚡ **Instant Preview** — Real-time Three.js 3D viewer

## Quick Start

```bash
npm install
npm run dev
```

## How It Works

1. Type a prompt: *"ninja jumping then rolling"*
2. The engine searches 70+ motions using NLP text matching
3. Matched motions are blended with crossfade transitions
4. Preview in the 3D viewer, then export as GLTF/GLB

## Tech Stack

- **Vite** — Build tool
- **Three.js** — 3D rendering, skeleton animation, GLTF export
- **CMU MoCap** — Motion capture database (curated catalog)

## Export Formats

| Format | Type | Use Case |
|--------|------|----------|
| `.glb` | Binary | Smallest file, production use |
| `.gltf` | JSON | Human-readable, debugging |

## Pricing

- **Free** — Unlimited generation & preview
- **Pro ($10/mo)** — GLTF/GLB exports + API access
- **Enterprise** — Custom motion library + FBX export

## License

MIT
