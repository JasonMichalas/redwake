# REDWAKE • Salt Pass

Open **index.html** or the offline **Play.html** in a WebGL 2 browser with hardware acceleration. No server, account or network is required. Choose **Ride** for the timed run or **Watch** for a one-minute demonstration.

### Taking the pass

The board rolls forward automatically. Carve between the shoulders of the road, clear the five rockfalls and stay near the centre of the animal's back. You can tuck for extra speed. Use the extra width on the outside of the turns to set up a landing.

The course starts on asphalt. The worm dives at the rider near the 300 m mark. Steer between the swallowed objects and use the same jump and trick inputs on the green water. You launch automatically and land on the spine. The ridge leads back to asphalt and a timber trestle. The right-hand railing is broken halfway along the crossing. Stay on the deck. Leaving the rideable line or hitting a rock costs you a fall, a burst of blocks and a short rewind. Keep your time low and cross the checkered line at 1,125 course metres. The browser stores your best time locally when available. The overhead worms, birds and spacecraft are scenery. The survey fleet makes three low passes. Listen for the engines as you approach the first arch.

| Control | Action |
| --- | --- |
| A / D or ← / → | Steer continuously. Release to straighten. |
| S, left Shift or ↓ | Hold a tuck for extra speed. |
| B | Hold to coast at the tour pace. |
| Space, W or ↑ | Ollie |
| X / Z | Kickflip / shove-it |
| C | Change chase height |
| P / M | Pause / toggle sound |
| R or Enter | Restart timed ride |
| T | Replay the 60-second run |

On touchscreens use landscape mode. Drag sideways from your touch point to steer, swipe up for an ollie, drag down and hold to tuck, or tap with a second finger for a kickflip. Lift your finger to straighten. Desktop controls offer all moves.

### How it works

The board starts at 27 course metres per second (97.2 km/h). Hold a tuck to reach 36 m/s (129.6 km/h) or hold B to coast at 20 m/s (72 km/h). Speed measures progress down the course. The true path also curves and climbs. Use roughly 13 m of lead for a jump or 17 m in a tuck. Your jump window stays around 0.65 seconds at either speed. The camera opens up as you accelerate. There is no need to wait for a prompt.

Watch mode is a continuous 60-second run with scripted steering. The camera moves around the skater for the worm, the bridge and the last trick. At the line the clock stops at 56.25 seconds and the camera swings alongside. The time trial uses the same course. It starts faster and the timer includes the time lost to restarts at checkpoints. The time trial and Watch mode both show the finish board.



The camera follows the rider for about seven seconds inside the worm in Watch mode. Tucking in a timed run makes this passage shorter. Water uses a mirrored render pass, a rippling surface, foam sheets and spray particles. It simulates the look of a wake. Steering still follows the course coordinates. The wreck, vending machine and lost boards are scenery. The stomach and jaw are animated geometry. The game places the expulsion jump at a fixed point in the route.

The rider uses procedural joint animation, foot targets and two-bone inverse kinematics. The sandworm overhead deforms along a ballistic arc. The long ridged back you skate on is a fixed part of the course. The canyon uses stylized realtime lighting and haze. The game shares the rider, board, worm, rock scans, close terrain, materials and lighting with the film. The capture uses a 4,096 px sun map. Integrated and touch devices use a 2,048 px shadow map and lighter tessellation for gravel, vegetation and the creature while keeping the main display resolution and material textures intact. The game uses fewer triangles on distant cliffs and at the far edges of the terrain, batches gear by joint and skips off-screen geometry. These changes do not affect steering, timing or the line you can skate. Live resolution follows the display up to 3,840 px on the long edge. Actual performance depends on your hardware.

### Amber lighting

The dry pass ends at a shallow salt pool. The timber bridge has reflective shallows, an animated light pattern on the submerged bed and visible fasteners. The realtime water uses a mirrored camera, depth colour and a moving surface approximation. Cloth and teeth use a thin-surface scattering approximation. Both approaches are designed for real-time WebGL. The film uses a 1,280 × 720 planar reflection texture. The live game uses 640 × 360 for that reflection only. The main view retains its display resolution.

### Source build

Use Node.js 22 or 24. Run `npm ci`, then `npm run build` and open index.html. With desktop Chrome installed, `npm test` exercises steering, touch input, tuck, pause, recovery and two complete no-fall runs. Use `node tools/view.cjs 61 345 1335 2460 3522` to capture previews. The test scripts use Playwright Core.

For optional native capture, start in a clean checkout. Install Python with NumPy and make FFmpeg available on PATH. Use desktop Chrome with hardware WebGL 2 and H.264 WebCodecs. Run `npm run tour` after building the HTML file. The tool simulates the tour, mixes the supplied recordings and captures 3,600 frames. It writes Redwake 4K60.mp4 and refuses to overwrite an existing master. The public source uses the compact release assets. The original film uses a higher bitrate music file and less compressed texture maps.

### Credits

Original rider, terrain, worm and course built for REDWAKE. The offline bundler, shape helpers, capture workflow, cube effect, Kestrel spacecraft geometry and recorded skate and jet sounds adapt work from the local SKYRAIL project. The instrumental score and the gulp, water and ejection effects were generated with Sound. The terrain uses [Poly Haven's CC0 assets](https://polyhaven.com/license).

- [Asphalt 02](https://polyhaven.com/a/asphalt_02) and [Road Damaged 2](https://polyhaven.com/a/road_damaged_2) provide road aggregate, normal detail and weathering variation.
- [Sand 01](https://polyhaven.com/a/sand_01) and [Gravelly Sand](https://polyhaven.com/a/gravelly_sand) provide dune and surface detail.
- [Rock 07](https://polyhaven.com/a/rock_07) supplies the scanned boulder mesh and material. [Rock Face 03](https://polyhaven.com/a/rock_face_03) supplies fracture detail on the cliffs and shell.
- [Wood Planks](https://polyhaven.com/a/wood_planks) supplies the bridge timber, normal detail and surface response.

Three.js and its Reflector helper are distributed under the MIT license. See Three-LICENSE.txt.
