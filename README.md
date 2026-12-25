# Rickshaw Raja: Ek Din Ka Raja

**Play:** https://sanh2o.github.io/rickshaw-raja/

![The view from the driver's seat](docs/picture.webp)

You drive an auto-rickshaw through one working day in a small Indian town, seen from the driver's seat. Eight passengers want eight different things: Aaji wants no horn and no bumps, the school kids want plenty of both, and Gupta-ji has a train to catch. You haggle before every ride, and at night the rent and the CNG come off your earnings.

It runs in the browser on a computer, phone or tablet. Once the page has loaded it needs no connection.

## Controls

| Key | Action |
|---|---|
| Up or W | Go |
| Down or S | Brake, then reverse |
| Left, Right or A, D | Steer. Let go and the auto straightens itself |
| Space or H | Horn |
| 1, 2, 3 | Haggling choices |
| C | Driver's seat, or behind the auto |
| P or Esc | Pause, and how much the steering helps |

A gamepad works too. Phones and tablets get buttons on the screen.

## What is in here

- `site/index.html`: the whole game in one file. The link above opens it.
- `source/src/`: the code. `rides.js` holds every passenger, joke and fare, `drive.js` the steering, `town.js` the street map.
- `source/tests/`: a steering test (`npm test`) and a bot that plays whole days (`python3 tests/botrun.py 1`, needs Playwright and Chrome).

To rebuild the game, run `npm install` and then `npm run build` in `source/`.

## Licences

The code is under the MIT License. The page contains [three.js](https://threejs.org/) (MIT) and the typefaces Baloo 2 and Mukta (SIL Open Font License 1.1); their licences are at the end of `site/index.html`. The pictures of shops and houses were made with an image generator. The people, shops and advertisements in the game are made up.
