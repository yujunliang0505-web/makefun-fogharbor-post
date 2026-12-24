# Fogharbor Post

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/yujunliang0505-web/makefun-fogharbor-post/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/yujunliang0505-web/makefun-fogharbor-post/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An entry for the [make.fun bounty](https://make.fun/bounty/best-open-world-game-20261224-0000)
"Make the best open world game".

## The game

**Fogharbor Post** is an open-world delivery round on one compact, foggy
island town. You are the postman. Between dawn fog and festival night you
carry a chain of **eight parcels** across five districts — Fisher's Quay,
Market Row, Clocktower Square, Lantern Hill and Ferry Dock, plus the
Gullwing Lighthouse islet across the water.

Everything is drawn and sounded by the game's own code; there are no image,
audio or font files, and nothing is fetched from the network.

- **One system the whole town answers to** — the parcel chain. Each parcel
  exists because of the last delivery (yeast → saffron buns → storm teapot
  → sailcloth → lamp oil → logbooks → night seeds → the festival bouquet),
  and each delivery changes Fogharbor: shop windows light district by
  district, bunting goes up over Market Row, the lighthouse beam starts
  sweeping, and finally every townsfolk gathers in the square as the
  Lantern Hill Wheel lights.
- **A world you cross three ways** — on foot through alleys, by post bike
  down Market Street (bell included), and by the little ferry across the
  harbour to the lighthouse islet.
- **Navigation that teaches the town** — a golden route ribbon follows real
  named streets (and the ferry crossing), a labelled minimap shows
  districts, landmarks, the route and your parcel pin, and the task card
  names the next streets and the distance.
- **Landmarks with names and stories** — the Clocktower (its hands keep the
  day), Fish Market Arch, Mabel's Bakery, the Lantern Hill Wheel, the
  Hilltop Tea House, Gullwing Lighthouse, the Net Loft, Pip's Boatyard,
  the Library and Noor's Flower Stall. Walk up or click for their lore.
- **A living day** — dawn fog that thins as districts wake, market morning,
  golden afternoon, lamplit dusk and festival night; twelve named
  townsfolk wander their districts, chat, and gather for the finale;
  gulls, moored boats, street lamps and drifting fog banks.
- **Sound, synthesized live** — harbour waves, gulls, the bike bell, the
  ferry horn, parcel chimes, clock chimes and a festival fanfare.

Original name, town, art, neighbours and rules; no commercial game copied.

Controls: **W A S D / arrows** move, **Shift** hurry, **E** collect /
deliver / board the ferry, **F** ride or park the post bike, **click the
ground** to walk there, **click a landmark** for its story, **M** sound,
**P** pause, **R** restart the day, **Enter** start.

## Run it

Open `game/index.html` in a desktop browser, or hand the entry in:

    node main.ts

which copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library. Outside the
grader, set `MAKEFUN_OUTPUT_DIR` to stand in for `/output`.

Screenshot scenes are built in: open `game/index.html?shot=cover`,
`?shot=market`, `?shot=ferry` or `?shot=festival` to render each fixed
state of the real game.

## Layout

- `main.ts` - entrypoint (Node 22+, standard library only)
- `vendor/makefun-game.ts` - the kit's library, unchanged
- `game/index.html` - the page shell
- `game/src/worldMap.js` - the island: districts, streets, landmarks, buildings
- `game/src/parcelChain.js` - the eight-parcel chain and how the town reacts
- `game/src/routeRibbon.js` - street-graph route finding and the golden ribbon
- `game/src/minimapHud.js` - labelled minimap, task card, satchel, prompts
- `game/src/landmarkLore.js` - landmark stories and district welcomes
- `game/src/townLife.js` - the twelve townsfolk and the festival gathering
- `game/src/dayNightFog.js` - dawn-to-festival palettes, fog banks, the beam
- `game/src/renderTown.js` - the town painter: harbour, streets, landmarks
- `game/src/postAudio.js` - synthesized waves, bells, horn and fanfare
- `game/src/fogharborGame.js` - the postman's day: movement, bike, ferry, quests
- `screenshots/` - island cover, Market Row ride, ferry crossing, festival night
- `LICENSE` - MIT
