// Fogharbor Post — landmarkLore.js
// Every landmark has a name plate in the world and a one-line story when you
// walk up to it (or click it). The town explains itself as you cross it.

'use strict';

const LANDMARK_LORE = {
  postoffice: 'Fogharbor Post Office — eight parcels, one foggy day, no excuses.',
  clocktower: 'The Clocktower chimes for the ferry, the market, and lost postmen.',
  fisharch:   'Fish Market Arch — mind the gulls, they inspect every parcel.',
  bakery:     'Mabel\'s Bakery — the queue forms before the fog lifts.',
  ferris:     'Lantern Hill Wheel — on festival night it carries a hundred lights.',
  teahouse:   'Hilltop Tea House — the keeper orders storms in a teapot.',
  lighthouse: 'Gullwing Light — keeper Bram has not missed a dusk in forty years.',
  ferrydock:  'Ferry Dock — the little ferry crosses whenever a postman rings.',
  netloft:    'The Net Loft — nets, knots, and every harbour rumour since 1962.',
  boatyard:   'Pip\'s Boatyard — if it floats, Pip has patched it twice.',
  library:    'Square Library — overdue books return by parcel, eventually.',
  florist:    'Noor\'s Flower Stall — festival bouquets, wrapped in yesterday\'s news.',
};

// District welcome lines, shown the first time you enter each district.
const DISTRICT_WELCOME = {
  quay:   'Fisher\'s Quay — salt air, tar, and yesterday\'s catch.',
  market: 'Market Row — stalls, shouting, and the smell of oranges.',
  square: 'Clocktower Square — the heart of Fogharbor.',
  hill:   'Lantern Hill — the whole harbour fits in one look.',
  ferry:  'Ferry Dock — mind the rope, ring for the crossing.',
  light:  'Gullwing Light — the fog ends here.',
};

function loreFor(landmarkId) {
  return LANDMARK_LORE[landmarkId] || '';
}
function nearestLandmark(x, y, maxDist) {
  let best = null, bestD = maxDist;
  for (const l of LANDMARKS) {
    const d = Math.hypot(l.x - x, l.y - y);
    if (d < bestD) { bestD = d; best = l; }
  }
  return best;
}
function districtAt(x, y) {
  let best = null, bestD = 1e9;
  for (const d of DISTRICTS) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < bestD) { bestD = dist; best = d; }
  }
  return best;
}
