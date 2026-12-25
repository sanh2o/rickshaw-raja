# Rickshaw Raja v4 source

Version 4, written from scratch. The shop and house pictures were made with an image generator.

| File | What to change there |
|---|---|
| `src/rides.js` | **Start here.** Passengers, jokes, haggling, fares, time limits, street comments. Only words and numbers. |
| `src/drive.js` | Steering, brakes, steering help, sliding along walls |
| `src/town.js` | Street map (30 junctions, 11 streets), route finding |
| `src/places.js` | Landmarks, potholes, speed breakers |
| `src/signs.js` | Shop boards, Puneri patya, film poster, road markings |
| `src/city.js` | Buildings, stalls, trees, wires, temple, station, school |
| `src/life.js` | Traffic, people, cows, dogs |
| `src/cockpit.js` | Handlebar, meter, mirror, garland |
| `src/people.js`, `src/vehicles.js` | The 3D figures and vehicles |
| `src/sound.js` | Engine, horn, voices, radio (all generated, no audio files) |
| `src/main.js` | Game loop, day order, light and weather, cameras |

Rebuild: `npm install`, then `npm run build` (writes `../site/index.html`).
Test steering: `npm test`. Test whole days with a bot: `python3 tests/botrun.py 3` (needs Playwright and Chrome).
