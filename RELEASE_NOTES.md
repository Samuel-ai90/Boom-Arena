# Boom Arena release notes

## 1.3 — realism + frame rate (installed app)

Boom Arena is an installed Mac / Windows app now, and this build leans into that.

**Looks more real (Cinematic presets)**
- Camera-style grade: ACES film curve (bright colours roll off like a real sensor instead of going neon), deeper natural shadows, slightly richer colour.
- Real distance haze: air thickens near the ground, thins with height and glows warm toward the sun. The flat fog that used to veil the middle distance is cut by more than half, so mid-range targets and trees are clearer and only far hills fade.
- Softer sunbeams (a hint, not a white veil when you face the sun).
- Stronger, wider contact shadows (AO) where crates, walls and soldiers meet the ground.
- Meadows: dry straw patches, darker lush hollows and worn earth across the grass maps; the grass blades growing on a patch match the ground under them.
- More surface relief on concrete, brick, stucco and asphalt.

**Faster**
- App: WebGL on Metal (ANGLE) on Macs, always the high-performance GPU, no background/occlusion throttling, no App Nap, V8 code cache for the game script, no Google Fonts or texture downloads at launch.
- Particles: only live sparks/smoke/blood are updated and only the changed range is uploaded to the GPU (was a full 1,700-slot scan every frame in a fight).
- Spent brass: fixed pool, no per-shot objects or array shifts.
- Carried over from the earlier FPS pass: far bots think less often, pooled tracers, cheaper far explosions and impacts, close-only bot shadows, anisotropy capped at 8 on Apple GPUs.

No new maps or modes. Online server unchanged.
