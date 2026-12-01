# Boom Arena release notes

## 2.7.6 — crisper gun, sharper textures

- **Gun reflections:** your gun keeps its own darker reflection after the photo sky loads (it used to switch to the world's, whose bright horizon put a pale film on the receiver).
- **Your gun stays solid when you aim:** the aim-down-sights blur used to soften the gun body itself, smearing it into the background so it looked see-through. Only the edges of the view soften now; the gun, sight and target stay sharp.
- **Sharp textures everywhere:** the best texture filtering (16x) now reaches models that load after the start too (soldiers, guns, props); checked: 110 of 110 textures.
- **Motion blur only if you turn it on** (Settings > Motion blur, off by default); the top preset no longer switches it on by itself.

## 2.7.5 — soldiers move and react better

- **Smoother movement:** a soldier only changes gait once their speed is clearly past the walk / run / sprint line (no more flicker when jogging around it), and the animations crossfade over about 0.3 s instead of snapping.
- **Hits you can see:** a hit shoves the torso back and twists it toward the side it came from, peaking in 40 ms and settling by 0.35 s, bigger for heavier hits; a headshot snaps the head back.
- **Bodies stay down** until that soldier respawns (or 8 s where there's no respawn) instead of vanishing at 2.2 s.
- Soldiers pick up a little less sky reflection (cloth and skin read less shiny).

## 2.7.4 — sound you can place

- **3D sound:** other players' shots, footsteps, explosions, flashbangs, smoke, bullet impacts and grenade bounces come from where they happen (HRTF on headphones: left/right, in front or behind, above), and turn with you as you turn. Measured: a shot 20 m to your right is ~5.6 dB louder in the right ear; the same shot behind you is ~3 dB duller than in front. Your own gun, gun handling, menus and announcer stay centred. Distance falloff keeps each sound's own tuned curve.
- **Reverb follows the space:** open streets stay dry; a narrow alley, a walled yard or the gas-station canopy get a tighter, brighter room sound and a quicker slap-back off the near walls. It eases over about a quarter second, so walking in and out never clicks. (Boom Town's buildings can't be entered, so these are its enclosed spaces.)
- **Real footsteps per surface,** for you and the bots: concrete (streets and pavements), grass (lawns), metal (car roofs, containers) and wood (crates), plus landings. Enemy steps through a wall are muffled.
- Boom Town's cars, containers and drums are metal and its crates wood (sparks, footsteps, and rounds get through them like the old maps' containers and crates); the gas-station canopy has a roof.

## 2.7.3 — bug sweep and an honest lobby

- The red/cyan colour fringe on edges is gone (it was still on).
- Boom Town is in maps.json (the online server copy): asking the server for Boom Town opens Boom Town, and a map it doesn't have is refused instead of swapped for another. Its ground exports as concrete.
- Tests now play Boom Town too (84 checks).
- Lobby PLAY tab: Boom Town · Team Deathmatch, 4 v 4 with 7 bots; mode and map are shown, not offered as one-card pickers; a quiet line says online is off instead of live-looking ONLINE / INVITE buttons; your four are labelled a fireteam (4 of 8 in the match); bot difficulty is on the card.
- Key names no longer mention Battle Royale or the island.

## 2.7.2 — bots back, smoother 120 fps

- Bots are back in Boom Town, using the realistic soldier (drawn realistic, like the guns).
- Auto graphics now tunes from street level in the town and re-runs once; soldiers' shadows update every frame on small maps for smooth 120 Hz.

## 2.7.1 — trees in Boom Town

- 17 cartoon trees (green, lime, autumn orange and blossom pink) in the yards, the back gardens and where the yards open onto the streets. Their leaves are solid shapes, not see-through leaf cards, so nothing shimmers. Trunks are solid; you can walk under the leaves. The trees are from "Cartoon City Block" by Jungle Jim (CC-BY-4.0).

## 2.7.0 — cartoon look, crisp picture, and a fresh start on one small map

Sam chose a cartoon world with real guns, and a picture with nothing to notice: no low resolution, grain, jagged edges, shimmering leaves or blocky shadows. Then: start again from one small map and rebuild from there.

- **Boom Town** is the only map for now: a small cartoon town (about 68 × 68 m) for Team Deathmatch. A main street runs from the train station to the supermarket with a crossroads in the middle, an end street at each end where the teams spawn, back alleys and yards behind the shops, and cars, a lorry, a fire engine, containers, crates, drums and barriers as cover. Buildings and props are the CartoCity kit by DevPoly3D (CC-BY-4.0).
Battle Royale and Boom Island are switched off (the code stays). Online play stays off.
- **Cartoon shading:** two-step light and shade, flatter textures on the old realistic materials, ink outlines on edges and silhouettes. Guns keep their realistic look. Settings › Display › Art style switches back to Realistic.
- **Crisp picture:** never drawn below screen resolution on Retina, 4× multisampling, film grain off, leaves and fences with sharp anti-aliased edges, softer-edged shadows on bigger shadow maps.
- The town's own painted textures keep their full detail (only old photo textures are flattened).

## 2.6.0 — clean-up of the worst-looking things

Sam said the game "looks like poop". Screenshots from street level in Central City showed what stood out most; these are fixes to things that were broken or overdone, not new art.

- **Gun in your hands:** 2.4 brightened every first-person gun (colour ×1.7, a glow from its own colour texture, doubled reflections) to rescue one dark M16, which made guns like the M9 chalk-white. Guns keep their authors' finishes again: dark gunmetal and black anodising with real texture, with only a tiny floor under pure-black texels.
- **Windows:** every window held a solid dark "alcove" box with the glass pane buried inside it, so windows were black blocks from both sides. The box is gone; the pane is recessed, reflects the sky, and you can see into and out of the rooms.
- **Towers:** curtain-wall glass is blue-grey glass rather than near-black mirror (which read as a black grid).
- **Trim:** window surrounds, cornices and pilasters are weathered painted stone instead of glossy near-white.
- **Streets:** asphalt reads mid-grey in sun instead of black; road paint is worn, not fresh white.
- **Dust:** a few faint motes near you instead of hundreds of bright specks across the sky.
- **First-person arms:** confirmed the real-finger arms (from 1.2) load and are used.

## 2.5.0 — frame rate and freezes

Sam was getting about 50 fps with freezes. Measured on his M1 Pro at 1080p: the game was limited by the CPU (about 14 ms a frame of JavaScript), not the GPU (about 7 ms), and Auto quality had settled on the bottom preset because its test could never pass.

- **Loot freezes:** ground loot is a copy of a template gun, and three.js copies an object's data through JSON. The gun template's data held its parts, materials and textures, so every gun coming into range turned textures into data URLs: stalls of up to about 2 seconds after landing in a town. The template no longer carries that data (worst frame in the test went from 1.96 s to 0.28 s).
- **Soldiers off screen:** three.js refreshes the bones of every visible soldier before it checks the view; with 99 players that was about 3 ms a frame. Soldiers outside the view (padded so shadows don't pop) now skip their skeleton and bone updates, and hidden ones skip the per-frame matrix pass entirely.
- **Still objects stay still:** an object's matrices are only rebuilt when its position, rotation or scale changes (most of the island never moves).
- Together, from the air: 62 → 103 fps on the same preset; CPU time per frame 14 → 7 ms.
- **Auto quality re-tunes once:** the benchmark now looks down a Central City street and a Maple Heights road at eye height (the old raised view over the whole island was about twice as heavy as real play), warms each preset up before timing it (shader compiles used to land in the timed frames) and ignores the slowest tenth of frames. On a 120 Hz screen it can now pick a Cinematic preset locked at a steady 60 instead of Fastest.

## 2.2.0 — terrain, sky and lighting

Layer 3 of the visual overhaul: Boom Island's ground, roads, ocean, sky, and sunlight are upgraded so the island stays readable from the drop plane and up close. Buildings, trees, and VFX are unchanged and come next in Layer 4.

- **No more black island:** Distant terrain no longer falls to a near-black disc from 300 m. A leftover grass AO map was being sampled at a dummy UV for the whole clipmap (crushing indirect light), post SSAO was darkening the island from altitude, and the lighting floor was too weak for ACES. AO is disabled on the land mesh, SSAO fades out with camera height, and a muted olive floor keeps shade readable without washing out splat color.
- **Terrain shading:** Slope-based rock on steep hills, brighter splat mixes (dry ochre, muted olive grass, dusty earth near roads), and a distance albedo lift so the island reads clearly from the C-130. Grass-card mipmaps bleed blade color into transparent neighbors, so close-up gaps show tan earth instead of black fringes.
- **Roads and water:** Dirt-track shoulders sit under the paved strip with stronger polygon offset, so markings stay crisp with no z-fighting. The sea uses a deeper teal, fresnel horizon, shallow/deep mix from the coast map, and a cheap wave so the coastline holds up from the plane and from the hills.
- **Sky and clouds:** A grounded sky dome replaces the pale wash — deeper upper blue, warm/cool horizon scatter, layered multi-scale clouds with lit tops and shaded undersides, and a clean sun disc with a restrained halo. Island sky/HDRI mix is lowered so the procedural clouds show through. Aerial haze still starts past ~80–280 m, so midground stays clear.
- **Sun and bounce:** Warmer, slightly stronger sun, cooler sky-hemisphere fill, and warmer ground bounce, so hills, trees, and buildings keep crisp sunlit highlights and cool, readable (never crushed-black) shadows. No extra bloom or orange cinematic grade.

## 2.1.0 — C-130 drop aircraft

Layer 2 of the visual overhaul: the blocky drop plane is replaced with a C-130 Hercules-style tactical transport. Terrain, sky, buildings, and vegetation are unchanged and come next in Layer 3.

- **In-engine C-130 model:** Tapered cargo fuselage with a stepped radome and multi-pane raked windshield, side portholes, framed paratroop doors, landing-gear sponsons, and an upswept tailcone. High-mounted tapered wings with dihedral, flap/aileron seams, wingtip caps, and underwing fuel pods. Four turboprop nacelles (intakes, exhausts, spinners) with animated 4-blade propellers and translucent motion-blur discs. Tall swept vertical fin with rudder and dorsal fillet, plus horizontal stabilizers.
- **Weathered military PBR:** Gunship-gray / olive-drab albedo with panel lines, rivets, dirt, subdued stencil markings, and exhaust soot streaks. Matte roughness, low metalness, normal maps, and 16x anisotropy — no cartoon colors or plastic shine.
- **Lights and cargo bay:** Red/green wingtip nav lights, a white tail beacon and nose taxi light, a blinking red anti-collision strobe (fin and belly), and a dim warm glow in the slightly open rear cargo ramp. Jump exits via the ramp so you no longer clip through the belly or tail.
- **Drop-camera framing:** A closer 3/4 chase view with gentle bank/pitch, so the aircraft reads at heroic scale over Boom Island. The quieted drop-in audio from 1.8.0 is unchanged (wind loop still capped at 0.08; no engine drone).
- **Budget:** Static skin, metal, and glass are baked into three meshes; four spinning prop groups, discs, soot, and lights stay live (~26 children).

## 2.0.0 — rendering pipeline and image clarity

Layer 1 of the visual overhaul: the image is sharper and less washed-out, without changing aircraft, terrain, or buildings.

- **Sharpen at every density:** Contrast-adaptive sharpening used to turn off at a pixel ratio of 1.4 or higher, so Retina / Sharp / Auto looks (including a 14" M1 Pro at 1.5x) had no sharpening at all. It now stays on, scaled down at higher densities, and is clamped to the local neighbourhood so edges stay crisp without halos.
- **Cleaner tone mapping:** The Cinematic grade no longer pre-exposes midtones so far into the ACES shoulder (1.42 instead of 1.6), stacks fewer contrast curves, uses a lighter split-tone, a much weaker vignette, and less film grain. The result is punchier midtones and less milky haze in the sky and on sunlit streets, with a slight shadow lift so dark surfaces keep texture.
- **Haze only in the distance:** Scene fog is thinner, and the height-aware haze pass now fades in past about 80–280 m, so near and midground stay contrasty. Aerial perspective is reserved for the horizon and far ridges.
- **Tighter bloom:** Higher threshold, lower strength and a smaller radius, so only bright highlights glow instead of smearing midtones.
- **Crisper textures and shadows:** Anisotropic filtering uses the GPU's max (up to 16, including Apple Silicon; it was capped at 8 on Macs, and some props/trees/foliage were stuck at 4 or 8). A missed `normalBias` assignment in the quality preset is restored, and contact shadows use a tighter PCF radius.
- **Auto resolution starts sharper:** On a Retina Mac, Auto no longer starts at 1x and climbs slowly; it starts around 1.25x and can still drop if frames run long, so the first impression is sharper while the 120 Hz target on Sharp/Auto is preserved.

Aircraft, terrain shaders, and buildings are unchanged and come next (Layer 2 and Layer 3). Distant island ground can still fall to black from the air; that is a terrain-lighting issue for Layer 3, not this pass.

## 1.9.0 — playtest glitch sweep

Sam played 1.8.0 and did not notice the changes; interiors, stairs and the 3D trees still looked wrong. A start-to-finish playtest on the box confirmed he was already on the real 1.8.0 build — the upgrades were too subtle, and several glitches were still obvious.

- **Stairs:** Every stair run (hotels, houses, towers, exterior flights) now has closed stringers and a soffit, so you can no longer see through the steps. Windows that sat in the stair run are skipped, so a flight no longer punches through a window.
- **Interior walls:** Exterior walls get a plaster liner on the inside, so rooms are painted plaster instead of outdoor clapboard or brick. All `building()` / `isleRoom` / `isleHouse` / `isleGenBuilding` types share this.
- **Floors and foundations:** A concrete skirt buries each building 1.2 m so doors don't hang on a slope or over tall grass. The skirt stops at ground level so it does not cover the wood floor.
- **Trees you actually notice:** Town and forest oaks no longer use the stylized Grab3D oak (it looked like the old puff-ball placeholders). Close trees use Poly Haven photogrammetry models (Small Tree 02, Island Tree 01, fir and pine). High-detail range is 95 m with a 420-tree cap per kind, to keep draw cost in check on an M1 Pro.
- **Grass and ground:** Island terrain is lifted (lighter olive tint, weaker contact AO, an emissive fill so shade cannot fall to black) and grass cards are denser and more olive, so yards and woods don't read as bright blades on a black void.
- **Ceiling lights:** A dark fixture frame around a warm, dimmer panel — no more raw white rectangles in the ceiling.
- **Fresh installs always load:** HTML and JS are served `Cache-Control: no-store`. On a version bump the desktop app clears Electron's HTTP cache and leftover service-worker / CacheStorage (not your loadouts or settings) before the first load.

## 1.8.0 — interiors, drop-in audio, real trees

Sam's notes after playing 1.7.1: glitched walls and stairs inside buildings, an annoying drop-in sound, and weak 3D renders (trees and building graphics).

- **Building interiors:** Walls now stop at the underside of the next floor / roof slab, so interior wall/floor junctions no longer z-fight. Staircases are separate treads and risers instead of a stacked solid prism; the last tread sits a hair under the landing, and the stairwell hole is padded so treads do not clip the slab. Plaster undersides sit 3 cm under each slab (and the roof), and the extra ceiling plane that sat 1 cm under the roof (and flickered when you looked up) is gone. Windows have a recessed glass pane. Some upper windows have an AC unit, and flat roofs can have a radio mast as well as HVAC.
- **Drop-in audio:** The harsh looping plane drone is gone. Freefall and parachute use a very soft low wind whisper (gain capped at 0.08) that fades to silence when you land. The parachute-open sting is quieter.
- **Real 3D trees:** The procedural card/clump oaks, pines and birches are swapped for instanced CC0 models — Poly Haven fir and pine saplings, Small Tree 02, Island Tree 01, and a Grab3D oak — with a lighter LOD mesh past ~110 m, still one draw call per kind.
- **Palette:** Island grass is retinted toward muted olive, dirt roads toward dusty earth, and asphalt toward worn gray, closer to a Verdansk / Urzikstan look. Existing scanned PBR sets (weathered concrete, brick, stucco, wood floors, tar/gravel roofs, asphalt, gravel) are unchanged.

## 1.7.1 — loading screen hang

- **Loading no longer hangs on Boom Island.** After the world was built, a leftover interior-prop scan walked every half-metre of the whole island against every collision box (tens of billions of tests) and never finished, so the game stayed on LOADING. That scan now only runs on the small arenas it was written for.


## 1.7 — one Battle Royale map, real props

- **One map: Boom Island.** The separate small maps are gone; their best layouts are now areas on the island: **The Yard** (north), **Outpost** (east), **Container Depot** (south, the old Dockyard) and **Suburbia** (west), each on its own levelled pad with loot spots and supply boxes, alongside Central City, Westgate Mall, the towns, airfield and port. The game starts in Battle Royale (100 players with bots); the map and mode pickers only offer that. Online play is off for now (Battle Royale is bots only).
- **Real models instead of boxes:** photo-scanned Poly Haven props (CC0) on the island: street lamps, fire hydrants, street bins, covered cars, two kinds of jersey barrier, wooden and military crates, cardboard boxes, oil drums, fallen trunks and stumps in the woods, rock faces on the steep hills, and scanned boulders in place of the round placeholder rocks. Each is 0.6–5k triangles with 1K textures, drawn instanced (one draw call per model per 40 m cell, far cells hidden by distance, all in the cached shadows). Collision boxes match the models.
- **Fewer draw calls:** the island's static buildings are merged in 96 m blocks (was 48 m), 30–45% fewer draw calls in the towns.
- **Less glare:** the coloured lens-flare blobs are gone; just a soft glow round the sun and a fainter streak.
- **Outpost:** the derrick ladder's rungs no longer stick out past the mast (the floating yellow bars).

## 1.6 — frame rate, input lag, brighter

- **Auto graphics fixed on Macs:** the start-up benchmark timed each preset with a GPU readback after every frame. On Apple's Metal driver that readback costs about 10 ms by itself, so every preset looked twice as slow and Auto always fell to Fastest (no glow, no haze, small shadows: why the model and lighting upgrades were hard to see). It now shows each preset for real, paced by the screen, and keeps the best one that holds your refresh rate. On a 14" M1 Pro at 1920×1080 / 120 Hz the "Sharp" preset (full resolution, 4096 shadows) holds 120 FPS (99% of frames under 9.5 ms).
- **Less input lag:** the full post-processing chain (Extreme / Cinematic) runs at ~85 FPS on that Mac with the GPU flat out and several frames queued behind it, so the screen trailed the mouse. Auto no longer picks a preset that can't keep up, and if you had set Extreme by hand it goes back to Auto once (you can still choose Extreme). The refresh rate now comes from macOS instead of a timing guess (which sometimes read 60 on a 120 Hz screen), and the gun pass skips a costly depth copy.
- **Brighter:** exposure up (post .88 → 1.08, direct 0.86 → 1.05), sky fill back up (0.12 → 0.34), sun a touch lower so lit walls don't clip. Shade, grass and the fronts of crates read clearly; no extra glare or blur.
- **Perf log (for testing):** `BOOM_PERFLOG=<file.json>` plays a bot match on its own and writes FPS, frame-time percentiles, CPU/GPU time, draws/triangles and the benchmark results.

No new maps or modes.

## 1.5 — sharper models

- **Your gun:** the gun in your hands now uses the original artists' full-resolution textures (4096 px colour and surface detail, was 2048), so engraving, wear, screws and grip texture stay crisp up close and when you aim down sights. M16, M9, G18, MP5, 870, M24 and Python; the M249 and Mk 14 had nothing sharper to use. Only the two guns you last held keep the big textures in memory.
- **Soldiers up close:** the close-range soldier (and the lobby squad) uses the source model's full 4096 px colour and surface-detail maps, so faces, gloves, boots, pouches and seams are sharper. The thin dark lines that could show along texture seams are gone.
- **Shipping containers are solid:** the closed end and the corrugated roof of every container faced inward, so from outside you could see through the end, and from a roof or the tower you could see into the box. Both now face out: closed doors end, ribbed steel roof.
- **Rocks:** the faceted grey placeholder rocks outside the walls are replaced with photo-scanned boulders (Poly Haven, CC0).

Frame rate unchanged from 1.4 (the extra detail is only on things that are close, and the new rocks are culled and in the cached shadow map). No new maps or modes.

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
