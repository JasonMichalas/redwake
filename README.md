# REDWAKE · Salt Pass

**[Play in your browser](https://jasonmichalas.github.io/redwake/)**   /   [Source](src/)   /   [Production prompt](PROMPT.md)   /   [Controls and credits](GUIDE.md)

[![A skater racing under a breaching sandworm in Salt Pass](cover.jpg)](https://jasonmichalas.github.io/redwake/)

Around 300 metres in, the road disappears into a sandworm. Carve through the green water, pass the other skateboards it swallowed and catch the launch back into the sun.

Choose **Ride** to race the pass. Dodge five rockfalls, skim the water, ride the spine and keep the board on the broken trestle. Miss a jump and the skater bursts into 292 pieces. You get a second chance, but the clock keeps running. Choose **Watch** for a one-minute tour in the game.

## Ride

- Carve with **A / D** or the arrow keys. Hold **S** to tuck or **B** to coast.
- Hit **Space** for an ollie, **X** for a kickflip or **Z** for a shove-it. Press **C** for a higher camera.
- On a phone, turn to landscape and drag to steer. Swipe up to jump. Hold down to tuck. Tap with a second finger to kickflip.
- Your best time stays in your browser. **R** restarts the run and **T** plays the tour.

## Under 10 MB

The whole playable game lives in [index.html](index.html), including Three.js, the score, effects and textures. Save that file to play offline. The project also contains the separate assets and source for editing.

## Build

Use Node.js 22 or 24 with a current desktop Chrome browser.

```sh
npm ci
npm run build
npm test
```

Open the regenerated index.html directly. No server or account is required. The [guide](GUIDE.md) covers the optional film tools and asset credits.
