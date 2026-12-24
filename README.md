# Fire season

A fighter jet game that runs in the browser. Raiders are burning a village among limestone islands: shoot them down,
put out the fires, and keep the 54 homes standing.

[![Flying between the towers, a dogfight, the airship going down and a fire being put out](media/preview.webp)](https://fire-season.pages.dev)

**[Play it now](https://fire-season.pages.dev)**, free, with nothing to install, or [watch the 37 second video](media/gameplay.mp4) with sound.

The whole game is one HTML file. There is no engine, no library and no build step, and it loads nothing from anywhere
else: the islands, the jet, the clouds, the fire and every sound are made by code when the page opens.

## Controls

| | Mouse and keyboard | Controller | Phone |
|---|---|---|---|
| Fly and aim | Mouse, or WASD and the arrow keys to steer | Left stick | Drag anywhere |
| Guns | Left click | RT | Guns |
| Missiles | Right click | LT | Missiles |
| Boost | Shift | A | Boost |
| Drop water | Space | X | Water |
| Big bomb | F | D-pad | Bomb, once it is charged |
| Roll | Q and E, hold to keep rolling | LB and RB, hold to keep rolling | Flick sideways |
| Flip | Z | B | Flip |
| Turn back | X | Y | Turn |
| Camera | C | Select |  |
| Sound | M | In the pause menu | In the pause menu |
| Pause | Esc | Start | Pause button, top left |
| Invert vertical | In Controls and the pause menu | In Controls and the pause menu | In Controls and the pause menu |

## How to play

- **Boost is a weapon.** At full speed the jet smashes straight through drones and raiders.
- **Keep the multiplier alive.** Every kill raises it, up to 20 times the points, until you go five seconds without one.
- **Water runs out.** Fly low over the sea to fill the tank again.
- **Rolls, flips and turns dodge fire.**
- **Kills drop power-ups:** Overdrive, Triple guns, Missile storm, Slow time and Shield.
- **The airship** arrives with six engines. Shoot those out before you go for the hull.
- **Cliffs are solid.** Graze one and you lose hull. Hit it square and you lose the jet.

## How it works

Everything is in [`index.html`](index.html), in eight numbered parts.

- **World.** The islands and towers are generated in web workers as a height map, along with baked long shadows and a
  pyramid of maximum heights. The shader ray-marches that map and uses the pyramid to skip empty space.
- **Rendering.** Raw WebGL 2. Clouds are marched at half resolution, and many jittered low-resolution frames are
  combined into one clean full-resolution picture. Resolution follows the frame rate, so slower machines stay smooth.
- **Fire.** It spreads live across a grid of 12 metre cells and can be put out cell by cell.
- **Aircraft.** The jet, the raiders and the village are built from code, with no model files.
- **Sound.** Web Audio only, with no recordings. The cannon fires 96 rounds a second, which is a note and not a rattle.

## Run it

Open `index.html` in a browser. That is all. It needs WebGL 2, which current versions of Chrome, Edge, Firefox and
Safari have.

`window.game` in the console is the running game. Once you are flying, this drops you straight into the
airship wave:

```js
game.sim.G.wave = 4; game.sim.foes.length = 0; game.sim.wave()
```

## Tests

They drive the real page in headless Chrome with real mouse, keyboard and touch input, and with made-up
controllers. You need Node 22 or later and
Chrome, and there is nothing to `npm install`.

```sh
npm test              # controls on a desktop, on a phone both ways up, and on five kinds of controller
npm run bot           # an automatic player fights for five minutes of game time
npm run fps           # frame rate in a real fight
```

Set `CHROME` to use another Chromium browser, or `GAME_URL` to test a hosted copy.

It has been tested in desktop Chrome and in Chrome's phone emulation, but not yet on a range of real phones. If
something is off on yours, please open an issue and say which phone it is.

## In this repo

| | |
|---|---|
| `index.html` | The game |
| `tests/` | The tests above, and tools for taking pictures of every screen |
| `film/` | The scripted pilot that flew the video, and the tool that records it frame by frame with sound |
| `deploy/` | Adds the share card and icons, and deploys to Cloudflare Pages |
| `media/` | The video and the preview |

The video is real gameplay, flown by a script through scenes set up for it.

## Licence

[MIT](LICENSE), copyright Nikhil Dhaliya. The lettering is cut down from
[Hubot Sans](https://github.com/github/hubot-sans) and stays under the
[SIL Open Font License](licenses/HubotSans-OFL.txt).
