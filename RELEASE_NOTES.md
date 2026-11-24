# Boom Arena release notes

## 1.4 — big frame-rate jump + harder sunlight

**Faster (what you'll feel)**
- Auto resolution: on a Retina Mac, Auto now starts at 1x instead of drawing every pixel at 2x Retina (about 56% fewer pixels per frame), sharpened so it stays crisp. It climbs back up to full Retina when there's headroom and drops as low as 0.85x in a heavy fight before it touches any other setting. Picking a fixed render scale in Settings turns this off.
- Far soldiers draw a 13k-triangle body past 26 m (was 45-80k), and other players' and bots' guns use a light copy (about 15% of the triangles; your own gun is unchanged).
- Bushes and ferns past 24 m draw a light copy (the big shrub goes from 6.2k to 1.2k triangles each); their shadows still come from the full model and are baked into the cached shadow map instead of being redrawn every frame.
- No crate depth pre-pass on Apple GPUs (it doubled every crate's triangles and draw calls for no gain on a tile-based GPU).
- Your saved graphics tuning is re-run once so it picks up the new speed.

**Looks more real**
- Harder midday sun: brighter direct light with a darker sky fill, so sunlit walls and the shaded side of crates, soldiers and buildings separate like a real afternoon. Shadows are sharper at contact, and the milky veil when you face the sun is cut back. Glare stays low.

No new maps or modes. Online server unchanged.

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
