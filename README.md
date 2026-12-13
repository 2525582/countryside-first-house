# COUNTRYSIDE : THE FIRST HOUSE

Three.js + Vite starter project for a first-person Japanese countryside house scene.

## Included in this first prototype
- First-person camera
- PC: WASD + mouse look + Shift
- Touch: left virtual stick + drag to look
- Room, tatami floor, beams, engawa, garden path and trees
- Sliding-door interaction and room/garden threshold
- Remote CC0 Japanese wooden house GLB as a distant environmental model

## Run locally
Requires Node.js 20.19+ or 22.12+ (use a current LTS release).

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal. For iPhone testing, open the same LAN URL from Safari while the phone and development computer are on the same Wi-Fi.

## 3D house model
The scene attempts to load this real Japanese Wooden House GLB from Mint:
https://mint.gg/free-3d-models/japanese-wooden-house

The model is CC0 1.0. The page describes it as a realistic GLB with 19,660 triangles and embedded PBR textures. If the remote host blocks cross-origin loading, download the GLB from the model page and place it here:

`public/models/japanese-wooden-house.glb`

Then change `modelUrl` in `src/main.js` to:

`/models/japanese-wooden-house.glb`

Model page / license:
https://mint.gg/free-3d-models/japanese-wooden-house

## Important prototype notes
- The room and garden are currently assembled from Three.js meshes and materials; they are not yet a final architectural interior asset.
- The downloaded Japanese house model is a static exterior mesh. It is currently used as a neighboring house landmark, not as the traversable interior.
- The sliding door is an early interaction prototype. Its collision/animation and the room-to-garden transition need refinement in the next build.
- Next production step: replace the simple room surfaces with high-quality modular interior GLBs and PBR material textures, then add proper collision volumes and a physically correct doorway.

## Folder structure
- `src/main.js` - scene, camera, movement, interactions
- `src/style.css` - mobile / desktop UI
- `public/models/` - place GLB assets here
