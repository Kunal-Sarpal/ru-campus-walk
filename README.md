# Rishihood Campus World

Walk around Rishihood University, Sonipat, in your browser. There is a first-day story, side quests, a guided tour, a fest and scooters to race around on, and it works on phones.

**[Play it](https://ru-campus-walk.vercel.app)**

![The start screen, with the fountain and the front academic blocks behind it](docs/screenshot.jpg)

This is an unofficial student project. Rishihood University does not run or approve it. Rooms we are unsure about are marked "Best guess" in the game. The scooters, ramps and samosa lap are made up for fun: you will not find them on campus.

## Run it

You need Node 22 or newer.

```bash
git clone https://github.com/sshivanshg/ru-campus-walk.git
cd ru-campus-walk
npm install
npm run dev
```

Then open http://localhost:5183.

## Help out

You don't need to code. If you know the campus, tell us what is wrong or missing: [open a campus fix](https://github.com/sshivanshg/ru-campus-walk/issues/new?template=campus-fix.yml), or answer one of the [open questions](docs/OPEN-QUESTIONS.md).

If you do code, start with [CONTRIBUTING.md](CONTRIBUTING.md).

## How it is built

React, three.js (through react-three-fiber), Rapier physics, zustand and Vite. Every building, tree and sign is made in code, so there are no model or photo files. There is no server either: progress is saved on the visitor's own device.

| Folder | What is in it |
|---|---|
| `src/world` | Buildings, grounds, and where each room is |
| `src/interiors` | The insides of the rooms |
| `src/kit` | Shared walls, doors, furniture and materials |
| `src/game` | Story, quests, people, map and menus |
| `src/player` | Walking, cycling, scooters, camera and touch controls |
| `src/env`, `src/stage` | Time of day, weather, light and sound |

## Licence

The code is under the [MIT licence](LICENSE).

The map data is separate. `docs/research/campus.geo.json` and `public/campus-outlines.json` are under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). They contain data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), and the building outlines were traced with reference to Esri World Imagery (Esri, Vantor, Earthstar Geographics, and the GIS User Community). [How the map was made](docs/research/map.md) lists the limits on that imagery, so read it before any commercial use.

University and building names belong to their owners. The licence does not cover them.
