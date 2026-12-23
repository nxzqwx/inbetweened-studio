# Inbetweened Studio

A small animation studio that runs in your browser and shows how animation principles work, one drawing at a time. Scrub the timeline, change the settings, and see what each principle does to the movement.

Everything on screen is drawn by code with [Remotion](https://www.remotion.dev), Canvas 2D and Three.js. There are no video or audio files in the project.

![Anticipation demo: a grey cube slides at constant speed while a green cube winds up, launches and settles](docs/preview.png)

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer.

```
git clone https://github.com/nxzqwx/inbetweened-studio.git
cd inbetweened-studio
npm install
npm run dev
```

The studio opens in your browser. On Windows you can double-click `open_studio.bat` instead.

## The demos

| Demo | What it shows |
|---|---|
| **Anticipation** | A cube that slides at constant speed, next to one that winds up, launches, overshoots and settles |
| **Squash-Stretch** | A rigid ball and a rubber ball on the same bounce. The rubber one changes shape but keeps its volume |
| **Arcs** | A straight, evenly spaced path against a curved, eased one, with a dot for every drawing |
| **Follow-Through** | A ribbon that arrives with the cube, and one that drags behind and catches up |
| **Frame-Rates** | The same move at 60, 24, 12 and 8 drawings per second |
| **Multiplane-Rig** | A 3D multiplane camera: five painted glass panes at different depths |
| **Flat-vs-Multiplane** | Zooming into one flat painting compared with five separate layers |

## Using the studio

1. Pick a demo in the left sidebar.
2. Press Space to play, and use the left and right arrow keys to step one frame at a time.
3. Change the settings under **Default Props** on the right. The picture updates straight away:

| Setting | What it does |
|---|---|
| `poseFps` | New drawings per second. 24 is "on ones", 12 is "on twos" |
| `onionSkins` | How many earlier drawings stay visible behind the current one |
| `squash` | How soft the ball is in Squash-Stretch |
| `drag` | How far each part of the ribbon lags in Follow-Through |
| `camera` | The camera move in Multiplane-Rig |

## Exporting a video

```
npm run render -- Anticipation out/anticipation.mp4
```

Use any demo name from the table. Exports and other media files are ignored by git.

## Project layout

```
src/
  Root.tsx       list of demos and their default settings
  demos/         one file per demo
  lib/           shared stage, cube, ball, onion skins and timing chart
  multiplane/    3D camera rig and the painted layers
```

## Adding a demo

1. Create a component in `src/demos/`. `Anticipation.tsx` is a good one to copy.
2. Work out the pose from the time `t` alone. Avoid `Math.random()` and timers, because Remotion can draw frames in any order.
3. Add a `<Composition>` for it in `src/Root.tsx`.

`npm run typecheck` checks the code for type errors.

## Licence

The code in this repository is under the [MIT licence](LICENSE).

Remotion, which it runs on, has its own licence. It is free for individuals and small companies, but larger companies need a paid one. See the [Remotion licence](https://www.remotion.dev/license).
