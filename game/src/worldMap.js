// Fogharbor Post — worldMap.js
// One compact island town, drawn dense on purpose: five districts stitched
// by roads, alleys, a pier and a ferry crossing, so every street corner is
// a reason to cross the map. Density over acreage.

'use strict';

const WORLD = { w: 2600, h: 1600 };

// The two landmasses. A superellipse test keeps the shoreline soft while
// letting collision stay a single cheap question: isLand(x, y)?
const MAIN_ISLAND = { cx: 1080, cy: 800, rx: 920, ry: 640 };
const LIGHT_ISLET = { cx: 2330, cy: 800, rx: 215, ry: 320 };
const PIER = { x: 1880, y: 782, w: 190, h: 76 };        // ferry pier, east shore
const LIGHT_PIER = { x: 2070, y: 782, w: 150, h: 76 };  // landing on the islet
const QUAY = { x: 300, y: 1210, w: 620, h: 90 };        // fishing quay, south-west

function insideBlob(x, y, b) {
  const dx = (x - b.cx) / b.rx, dy = (y - b.cy) / b.ry;
  return Math.pow(Math.abs(dx), 3.2) + Math.pow(Math.abs(dy), 3.2) <= 1;
}
function insideRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
function isLand(x, y) {
  return insideBlob(x, y, MAIN_ISLAND) || insideBlob(x, y, LIGHT_ISLET) ||
         insideRect(x, y, PIER) || insideRect(x, y, LIGHT_PIER) || insideRect(x, y, QUAY);
}
function isWater(x, y) { return !isLand(x, y); }

// Five districts, each with its own roof palette, sign and reason to visit.
const DISTRICTS = [
  { id: 'quay',    name: "Fisher's Quay",    x: 520,  y: 1120, sign: 'FISHER\'S QUAY',  roofs: ['#b5523c', '#c96f4a', '#9c4a3a'] },
  { id: 'market',  name: 'Market Row',       x: 790,  y: 800,  sign: 'MARKET ROW',      roofs: ['#c98a2d', '#b5523c', '#7d8c4f'] },
  { id: 'square',  name: 'Clocktower Square',x: 1210, y: 770,  sign: 'CLOCKTOWER SQ.',  roofs: ['#5d7d9c', '#b5523c', '#8a6aa8'] },
  { id: 'hill',    name: 'Lantern Hill',     x: 1270, y: 380,  sign: 'LANTERN HILL',    roofs: ['#7d8c4f', '#c98a2d', '#5d7d9c'] },
  { id: 'ferry',   name: 'Ferry Dock',       x: 1810, y: 800,  sign: 'FERRY DOCK',      roofs: ['#4f7d8c', '#b5523c', '#c98a2d'] },
  { id: 'light',   name: 'Gullwing Light',   x: 2330, y: 800,  sign: 'GULLWING LIGHT',  roofs: ['#e8e2d4', '#b5523c'] },
];

// Road network: named streets the route ribbon can follow, and the graph
// nodes where they meet. Walking, cycling and the ferry all share it.
const ROADS = [
  { name: 'Harbour Road',   pts: [[360, 1180], [760, 1180], [1180, 1180], [1560, 1180], [1840, 1040]] },
  { name: 'Market Street',  pts: [[420, 820], [790, 820], [1210, 820], [1560, 820], [1900, 820]] },
  { name: 'Bell Lane',      pts: [[1210, 1180], [1210, 820], [1210, 560], [1270, 380]] },
  { name: 'Quay Steps',     pts: [[520, 1180], [560, 1000], [700, 900], [790, 820]] },
  { name: 'Stall Alley',    pts: [[790, 820], [860, 660], [1020, 640], [1210, 700]] },
  { name: 'Hill Path',      pts: [[1210, 560], [1420, 470], [1560, 560], [1560, 820]] },
  { name: 'Dock Road',      pts: [[1560, 820], [1560, 1180]] },
  { name: 'West Shore Path',pts: [[420, 820], [400, 1000], [360, 1180]] },
  { name: 'Dock Link',      pts: [[1840, 1040], [1900, 820]] },
  { name: 'Ferry Crossing', pts: [[1900, 820], [1970, 820], [2070, 820], [2150, 820]], water: true },
  { name: 'Light Path',     pts: [[2150, 820], [2280, 820], [2330, 740]], water: false },
];

// Graph nodes for route finding: every road vertex, edges between neighbours.
const ROAD_NODES = [];
const ROAD_EDGES = [];
(function buildRoadGraph() {
  const key = (x, y) => x + ',' + y;
  const seen = new Map();
  function nodeId(x, y) {
    const k = key(x, y);
    if (!seen.has(k)) { seen.set(k, ROAD_NODES.length); ROAD_NODES.push({ x, y }); ROAD_EDGES.push([]); }
    return seen.get(k);
  }
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.pts.length; i++) {
      const a = nodeId(road.pts[i][0], road.pts[i][1]);
      const b = nodeId(road.pts[i + 1][0], road.pts[i + 1][1]);
      const d = Math.hypot(road.pts[i][0] - road.pts[i + 1][0], road.pts[i][1] - road.pts[i + 1][1]);
      ROAD_EDGES[a].push({ to: b, d, water: !!road.water, street: road.name });
      ROAD_EDGES[b].push({ to: a, d, water: !!road.water, street: road.name });
    }
  }
})();

// Landmarks: named, signed in the world, and each one anchors a parcel.
const LANDMARKS = [
  { id: 'postoffice', name: 'Fogharbor Post Office', short: 'Post Office', x: 1210, y: 905, district: 'square', icon: '✉' },
  { id: 'clocktower', name: 'The Clocktower',        short: 'Clocktower',  x: 1210, y: 640, district: 'square', icon: '◷' },
  { id: 'fisharch',   name: 'Fish Market Arch',      short: 'Fish Arch',   x: 700,  y: 820, district: 'market', icon: '🐟' },
  { id: 'bakery',     name: 'Mabel\'s Bakery',       short: 'Bakery',      x: 860,  y: 745, district: 'market', icon: '🥐' },
  { id: 'ferris',     name: 'Lantern Hill Wheel',    short: 'The Wheel',   x: 1400, y: 350, district: 'hill',   icon: '🎡' },
  { id: 'teahouse',   name: 'Hilltop Tea House',     short: 'Tea House',   x: 1130, y: 360, district: 'hill',   icon: '🍵' },
  { id: 'lighthouse', name: 'Gullwing Lighthouse',   short: 'Lighthouse',  x: 2330, y: 700, district: 'light',  icon: '🗼' },
  { id: 'ferrydock',  name: 'Ferry Dock',            short: 'Ferry Dock',  x: 1900, y: 820, district: 'ferry',  icon: '⛴' },
  { id: 'netloft',    name: 'The Net Loft',          short: 'Net Loft',    x: 520,  y: 1090, district: 'quay',   icon: '⚓' },
  { id: 'boatyard',   name: 'Pip\'s Boatyard',       short: 'Boatyard',    x: 1560, y: 1010, district: 'ferry', icon: '⛵' },
  { id: 'library',    name: 'Square Library',        short: 'Library',     x: 1330, y: 900, district: 'square', icon: '📚' },
  { id: 'florist',    name: 'Noor\'s Flower Stall',  short: 'Flower Stall',x: 960,  y: 880, district: 'market', icon: '💐' },
];
function landmarkById(id) { return LANDMARKS.find(l => l.id === id); }

// Buildings: hand-placed rows along the streets (x, y, w, h, district, label).
// Labels show on the awning once the parcel chain wakes that shop up.
const BUILDINGS = [];
(function placeBuildings() {
  const rows = [
    // Market Row, north side of Market Street
    [470, 700, 'market', ''], [560, 695, 'market', 'SPICES'], [640, 700, 'market', ''],
    [760, 690, 'market', 'FISH'], [920, 700, 'market', 'CHEESE'], [1010, 695, 'market', ''],
    // Market Row, south side
    [500, 900, 'market', ''], [600, 905, 'market', 'POTS'], [700, 900, 'market', ''],
    [1040, 905, 'market', 'BOOKS'], [1120, 900, 'market', ''],
    // Clocktower Square
    [1060, 660, 'square', ''], [1330, 660, 'square', 'TOWN HALL'], [1400, 760, 'square', ''],
    [1060, 1010, 'square', ''], [1210, 1030, 'square', 'INN'], [1360, 1020, 'square', ''],
    // Fisher's Quay
    [360, 1010, 'quay', ''], [430, 990, 'quay', 'SMOKEHOUSE'], [640, 1010, 'quay', ''],
    [720, 990, 'quay', ''], [380, 1300, 'quay', ''], [560, 1310, 'quay', 'CHANDLERY'],
    [760, 1300, 'quay', ''], [940, 1290, 'quay', ''],
    // Harbour Road south
    [1120, 1300, 'square', ''], [1320, 1305, 'square', ''], [1500, 1290, 'ferry', ''],
    // Lantern Hill
    [1010, 430, 'hill', ''], [1180, 470, 'hill', ''], [1330, 480, 'hill', ''],
    [1490, 430, 'hill', ''], [1080, 560, 'hill', ''], [1430, 580, 'hill', ''],
    // Ferry Dock / Dock Road
    [1640, 700, 'ferry', 'TICKETS'], [1740, 700, 'ferry', ''], [1640, 920, 'ferry', ''],
    [1740, 930, 'ferry', 'CAFE'], [1460, 920, 'ferry', ''], [1460, 700, 'ferry', ''],
    // Lighthouse keeper's cottage
    [2240, 920, 'light', 'KEEPER'],
  ];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const [x, y, district, label] of rows) {
    const d = DISTRICTS.find(v => v.id === district);
    BUILDINGS.push({
      x, y, w: 74 + Math.floor(rnd() * 26), h: 58 + Math.floor(rnd() * 20),
      district, label,
      roof: d.roofs[Math.floor(rnd() * d.roofs.length)],
      wall: ['#f2e4c8', '#e8d8b8', '#f6ecd8', '#e2d2ae'][Math.floor(rnd() * 4)],
      lit: false, // the parcel chain lights windows shop by shop
    });
  }
})();

// Market stalls, crates, lamps, trees: the street furniture that makes a
// screenshot read as a lived-in town rather than a diagram.
const STALLS = [
  [660, 790, '#c94f4f'], [740, 855, '#4f7dc9'], [820, 790, '#4fae62'], [900, 855, '#c98a2d'],
  [980, 790, '#8a6aa8'], [600, 855, '#4fae9c'], [1060, 855, '#c94f7d'],
  [460, 1140, '#4f7dc9'], [620, 1140, '#c94f4f'], [1150, 790, '#4fae62'], [1290, 855, '#c98a2d'],
];
const LAMPS = [];
(function placeLamps() {
  for (const road of ROADS) {
    if (road.water) continue;
    for (let i = 0; i + 1 < road.pts.length; i++) {
      const [ax, ay] = road.pts[i], [bx, by] = road.pts[i + 1];
      const len = Math.hypot(bx - ax, by - ay), steps = Math.floor(len / 170);
      for (let s = 1; s <= steps; s++) {
        LAMPS.push({ x: ax + (bx - ax) * s / (steps + 1) + 26, y: ay + (by - ay) * s / (steps + 1) - 26 });
      }
    }
  }
})();
const TREES = [];
(function placeTrees() {
  let seed = 1234;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let guard = 0;
  while (TREES.length < 130 && guard++ < 4000) {
    const x = 220 + rnd() * 2300, y = 200 + rnd() * 1200;
    if (!isLand(x, y)) continue;
    if (BUILDINGS.some(b => x > b.x - 30 && x < b.x + b.w + 30 && y > b.y - 30 && y < b.y + b.h + 30)) continue;
    if (ROADS.some(r => r.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < 70))) continue;
    TREES.push({ x, y, r: 16 + rnd() * 16, pine: rnd() < 0.45 });
  }
})();

// Where the three ways of crossing the world begin.
const POST_OFFICE_DOOR = { x: 1210, y: 960 };
const BIKE_RACK = { x: 1275, y: 955 };   // the post bike, outside the office
const FERRY_BERTH = { x: 1995, y: 820 }; // the little ferry, end of the pier
const LIGHT_BERTH = { x: 2045, y: 820 }; // same boat, other shore
