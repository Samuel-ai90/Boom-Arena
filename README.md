# Boom Arena

A fast first-person shooter for Mac and Windows with real guns in a cartoon world. Since 2.7 it is being rebuilt from one small map, Boom Town (Team Deathmatch).

## ⬇ Download (Mac)

**[Download Boom Arena for Mac](https://github.com/Samuel-ai90/Boom-Arena/releases/latest/download/BoomArena-mac.dmg)** (Apple silicon: M1 or newer)

1. Open `BoomArena-mac.dmg` and drag **Boom Arena** into **Applications**.
2. Open Boom Arena from Applications or Launchpad. It runs full screen in its own window, no browser and no internet needed.
3. The first time, macOS may say it can't verify the app (it isn't signed with a paid Apple developer account). Go to **System Settings › Privacy & Security**, scroll down and click **Open Anyway**. You only do this once.

## ⬇ Download (Windows)

**[Download Boom Arena for Windows](https://github.com/Samuel-ai90/Boom-Arena/releases/latest/download/BoomArena-windows.zip)** (64-bit Windows 10 or 11)

1. Right-click `BoomArena-windows.zip` → **Extract All…**, and put the **Boom Arena** folder anywhere you like (Documents, Desktop…).
2. Open the folder and double-click **Boom Arena.exe**. Right-click it → **Show more options** → **Send to** → **Desktop (create shortcut)** for a desktop icon.
3. The first time, Windows SmartScreen may say it "protected your PC" (the app isn't signed with a paid certificate). Click **More info** → **Run anyway**. You only do this once.

All releases: https://github.com/Samuel-ai90/Boom-Arena/releases

## Controls

| Action | Key |
| --- | --- |
| Move | W A S D |
| Look / shoot / aim | Mouse / left click / right click |
| Jump / crouch / sprint | Space / C / Shift |
| Reload / swap weapon | R / Q |
| Grenade / tactical | G / T |
| Melee / armor plate | V / X |
| Scoreboard / map | Tab / M |
| FPS counter | F3 |
| Full screen on / off | F11 |
| Quit | Cmd+Q, or the power button in the lobby |

Every key can be changed in **Settings › Controls**. Controllers work too.

## Graphics

Boom Arena is an installed app, not a web page: it draws straight on the GPU (Metal on a Mac), always uses the fast GPU, keeps full speed when a notification covers the screen, and loads every texture and model from inside the app (no downloads while you play).

The game tests your computer the first time it loads and picks the best look that holds your screen's refresh rate. With the render scale on Auto it also adjusts resolution on the fly (it starts at 1x on Retina Macs) to hold the frame rate before changing anything else, and far soldiers, guns and bushes switch to lighter models. You can choose a preset yourself in **Settings › Display**. On the Cinematic presets the picture is graded like a camera: an ACES film curve, real distance haze that thickens near the ground and glows toward the sun, contact shadows where things meet the ground, and patchy, sun-dried meadows instead of one flat green.

## Building the app

`desktop/build-mac.sh` builds `dist/Boom Arena.app` and `dist/BoomArena-mac.dmg` from this folder (it needs Electron 33: `npm install electron@33.4.11` in any folder, then point `ELECTRON_APP` at its `node_modules/electron/dist/Electron.app`). `--install` also copies the app to Applications. `desktop/build-win.sh` builds `dist/BoomArena-windows.zip` on a Mac (with electron-builder and resedit; see the script).

## Online match server

`node server.js` (Node.js 22 or newer) runs the online match server on its own; see `render.yaml` to host it on Render.

## Credits

- Gunshot recordings: [Snake's Authentic Gun Sounds](https://f8studios.itch.io/snakes-authentic-gun-sounds) and [Snake's SECOND Authentic Gun Sounds](https://f8studios.itch.io/snakes-second-authentic-gun-sounds-pack) by SnakeF8 (public domain).
- MP5 model: ["MP5 Submachine Gun"](https://sketchfab.com/3d-models/mp5-submachine-gun-a73b61932a0e4eecb5db5c63c158aa24) by [Rotuma](https://sketchfab.com/Rotuma), licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) (textures resized for the game).
- M16A4 model: ["M16 Assault Rifle"](https://sketchfab.com/3d-models/m16-assault-rifle-339d0f7b21024387853dd926a5d51b50) by Mateusz Woliński ([jeandiz](https://sketchfab.com/jeandiz)), CC-BY-4.0 (carry handle hidden, textures resized).
- M9 model: ["Beretta M9"](https://sketchfab.com/3d-models/beretta-m9-d1200d9aa28f466484f7d3fdd7724e76) by [emran.bayati](https://sketchfab.com/emran.bayati), CC-BY-4.0 (spare magazine hidden, textures resized).
- M870 model: ["Remington 870 Police Magnum 12 Gauge Shotgun"](https://sketchfab.com/3d-models/remington-870-police-magnum-12-gauge-shotgun-eea11de7e9d24b6683962b8388c319eb) by 8sianDude ([haoliu95](https://sketchfab.com/haoliu95)), CC-BY-4.0 (loose shells removed, textures resized).
- M249 model: ["M249"](https://sketchfab.com/3d-models/m249-9b4c19512e6749248704ff5a5b6d4421) by [Chipotle0303](https://sketchfab.com/Chipotle0303), CC-BY-4.0 (textures resized).
- M24 model: ["Sniper Rifle M24"](https://sketchfab.com/3d-models/sniper-rifle-m24-952aa885201649c9992f893e31a0beb3) by [Ivan.Konrad](https://sketchfab.com/Ivan.Konrad), CC-BY-4.0 (bipod, lens caps and loose round removed, a sticker painted out of the scope texture, magazine / bolt / silencer split into moving parts, textures resized).
- Python model: ["357 Python Revolver (Rigged/Game Ready)"](https://sketchfab.com/3d-models/357-python-revolver-riggedgame-ready-3b81c991e9c84236a5c03895f9ca0aa3) by Erai ([InfuriatingScholar](https://sketchfab.com/InfuriatingScholar)), CC-BY-4.0 (speed loader and loose rounds removed, rig baked into moving cylinder and hammer, textures resized).
- G18 model: ["G18"](https://sketchfab.com/3d-models/g18-fdd5cdd7b31c49f2b16a868ebdf4a75f) by IVA ([dxmhl](https://sketchfab.com/dxmhl)), CC-BY-4.0 (rig baked into a moving slide and magazine, textures resized).
- Mk 14 model: ["M14 eBR"](https://sketchfab.com/3d-models/m14-ebr-c2f9be5c343242bba8791067768906b9) by [gergilin](https://sketchfab.com/gergilin), CC-BY-4.0 (rear sight removed, original texture replaced with the game's own gun finishes).
- Soldier: infantry soldier model by Grab3D (CC0, AI-assisted mesh cleaned up by hand), on the skeleton and idle / walk / jog / sprint animations of the [Universal Animation Library](https://quaternius.com) by Quaternius (CC0).
- Footsteps and landings (2.7.4): concrete, grass and wood from [Fantozzi's Footsteps](https://opengameart.org/content/fantozzis-footsteps-grasssand-stone) by Fantozzi and [Kenney](https://kenney.nl/assets/impact-sounds) Impact Sounds (CC0); metal from ["Footsteps on different surfaces"](https://opengameart.org/content/footsteps-on-different-surfaces) by congusbongus, from ["fboots on aluminum ladder 01"](https://freesound.org/people/Eelke/sounds/462598/) by Eelke, licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) (trimmed, levelled and layered).
- Hit, headshot, kill, explosion and bullet-impact sounds: [Kenney](https://kenney.nl) Impact Sounds and Sci-fi Sounds (CC0).
- World props (ammo crates, oil drums, jersey barriers, tyres, gas bottles, generator, utility box): photo-scanned models from [Poly Haven](https://polyhaven.com/models) (CC0), simplified and resized for the game: wooden_military_crate, old_military_crate, concrete_road_barrier, Barrel_01, Barrel_02, barrel_03, old_tyre, propane_tank, utility_box_02, portable_generator.
- Island props added in 1.7 (street lamps, fire hydrants, street bins, covered cars, a second jersey barrier, cardboard boxes, wooden crates, fallen trunks, stumps, rock faces): photo-scanned models from [Poly Haven](https://polyhaven.com/models) (CC0), simplified to 0.6-5k triangles with 1K textures by tools/make-props.mjs: Street Lamp 01 (Josh Dean), Fire Hydrant (Gonçalo Felício), Metal Trash Can (GurJas Studios), Covered Car (MP), Concrete Road Barrier 02 (Amal Kumar), Cardboard Box 01 (Rahul Chaudhary), Wooden Crate 02 (James Ray Cock, Jurita Burger), Dead Tree Trunk and Tree Stump 01 (Rob Tuytel), Rock Face 01 (Dario Barresi).
- Trees added in 1.8 (instanced across Boom Island, with a lighter LOD mesh past ~110 m): [Fir Sapling](https://polyhaven.com/a/fir_sapling) and [Pine Sapling Small](https://polyhaven.com/a/pine_sapling_small) (photography by Rob Tuytel, modeling by Rico Cilliers), [Small Tree 02](https://polyhaven.com/a/tree_small_02) (Rico Cilliers), and [Island Tree 01](https://polyhaven.com/a/island_tree_01) (scanning and processing by Rob Tuytel, cleanup by Rico Cilliers), all from [Poly Haven](https://polyhaven.com/models) (CC0), simplified to ~5–6k triangles with 1K WebP textures by tools/pack-trees.mjs; and [Oak Tree (light)](https://grab3d.com/models/nature/oak-tree/) by Grab3D (CC0).
- Island trees in 2.3 (dense full-canopy spruce, pine, oak and birch instanced across Boom Island): bark and twig/needle textures from [Fir Tree 01](https://polyhaven.com/a/fir_tree_01) and [Pine Tree 01](https://polyhaven.com/a/pine_tree_01) on [Poly Haven](https://polyhaven.com) (photography by Rob Tuytel, modeling by Rico Cilliers, CC0), packed into card-canopy GLBs by tools/make-canopy-trees.mjs.
- Island terrain in 2.3 (mossy olive / forest-floor splat): 1K PBR sets [Forest Floor](https://polyhaven.com/a/forest_floor), [Grass Ground](https://polyhaven.com/a/grass_ground), [Brown Mud Leaves 01](https://polyhaven.com/a/brown_mud_leaves_01), [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock), [Cliff Side](https://polyhaven.com/a/cliff_side) and [Mossy Rock](https://polyhaven.com/a/mossy_rock) from [Poly Haven](https://polyhaven.com/textures) (CC0).
- Drop-plane in 2.3: [Military Transport Plane](https://tevy.dev/models/military-transport) (C-130-style) by tevy.dev (CC0, 2026-10-27), transcoded from KTX2/meshopt to PNG for Three.js r128 as props/c130.glb.

- Rocks outside the walls (and the island's boulders since 1.7): photo-scanned boulders from [Poly Haven](https://polyhaven.com/models) by Rico Cilliers, Greg Zaal, Jenelle van Heerden and Dario Barresi (CC0), simplified for the game: namaqualand_boulder_02, namaqualand_boulder_04, namaqualand_boulder_05.
- First-person gun textures (weapons/hd/): the same authors' original full-resolution maps from the models credited above (same CC-BY-4.0 licences; the M24's sticker painted out as before).
- Film tone curve: the ACES RRT/ODT fit by Stephen Hill ([BakingLab](https://github.com/TheRealMJP/BakingLab), MIT licence). All other graphics code (haze, ground patches, contact shadows) is the game's own.
- Boom Town (2.7): buildings, cars and street props from ["Low Poly City | CartoCity Pack | Cartoonsih City"](https://sketchfab.com/3d-models/low-poly-city-cartocity-pack-cartoonsih-city-d56ffa39bb7440afb1d09aa615a743d6) by [DevPoly3D](https://sketchfab.com/DevPoly3D), licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) (textures resized to 1K JPEG, the restaurant mirrored so its sign reads the right way round); see props/town-kit-LICENSE.txt.
- Boom Town trees (2.7.1): cut from ["Cartoon City Block"](https://sketchfab.com/3d-models/cartoon-city-block-ab04780c022a4e96b0757f1b6d1cbb35) by [Jungle Jim](https://sketchfab.com/jungle_jim), licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/) (eight trees taken out of the scene by tools/pack-town-trees.js, textures resized to 256 px); see props/town-trees-LICENSE.txt.
- App shell: [Electron](https://www.electronjs.org) (MIT licence; Electron and Chromium licences are inside the app).
