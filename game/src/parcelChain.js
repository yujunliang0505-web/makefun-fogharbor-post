// Fogharbor Post — parcelChain.js
// The one system the whole town answers to: a chain of eight parcels.
// Each delivery changes Fogharbor — shop windows light, townsfolk move,
// flags go up, the wheel wakes — and the next sender is already waiting
// because of what you just delivered. No parcel, no festival.

'use strict';

const PARCEL_CHAIN = [
  {
    id: 'yeast', from: 'postoffice', to: 'bakery',
    item: 'a sack of festival yeast', sender: 'Postmistress Wren', receiver: 'Mabel the baker',
    hint: 'Ride the post bike west down Market Street — faster than the fog.',
    reaction: 'Mabel fires the big oven. Market Row windows glow.',
    wakes: 'market',
  },
  {
    id: 'buns', from: 'bakery', to: 'teahouse',
    item: 'a warm box of saffron buns', sender: 'Mabel the baker', receiver: 'Old Suki at the Tea House',
    hint: 'Bell Lane climbs north to Lantern Hill. The buns must arrive warm.',
    reaction: 'Suki hangs lanterns along Hill Path. Lantern Hill wakes.',
    wakes: 'hill',
  },
  {
    id: 'teapot', from: 'teahouse', to: 'netloft',
    item: 'a teapot that whistles before storms', sender: 'Old Suki', receiver: 'Captain Noor at the Net Loft',
    hint: 'Down through the square, then Quay Steps to Fisher\'s Quay.',
    reaction: 'The teapot whistles: clear skies tonight. The quay strings its flags.',
    wakes: 'quay',
  },
  {
    id: 'sailcloth', from: 'netloft', to: 'boatyard',
    item: 'a bolt of festival sailcloth', sender: 'Captain Noor', receiver: 'Pip at the Boatyard',
    hint: 'Harbour Road runs the whole south shore to Dock Road.',
    reaction: 'Pip rigs the little ferry with a festival sail. Ferry Dock wakes.',
    wakes: 'ferry',
  },
  {
    id: 'lampoil', from: 'boatyard', to: 'lighthouse',
    item: 'a can of lighthouse lamp oil', sender: 'Pip', receiver: 'Keeper Bram at Gullwing Light',
    hint: 'Take the ferry from the pier — walk aboard and press E to cast off.',
    reaction: 'Bram lights Gullwing early. Its beam sweeps the fog away.',
    wakes: 'light',
  },
  {
    id: 'logbook', from: 'lighthouse', to: 'library',
    item: 'forty years of lighthouse logbooks', sender: 'Keeper Bram', receiver: 'Felix at the Library',
    hint: 'Ferry back, then Market Street west to Clocktower Square.',
    reaction: 'Felix opens the logbooks in the square. The whole town reads its own story.',
    wakes: 'square',
  },
  {
    id: 'seeds', from: 'library', to: 'florist',
    item: 'a catalogue of night-blooming seeds', sender: 'Felix the librarian', receiver: 'Noor at the Flower Stall',
    hint: 'A short hop west — but the market crowd is thick by now.',
    reaction: 'Noor wraps festival bouquets in logbook pages. Bunting goes up over Market Row.',
    wakes: 'market',
  },
  {
    id: 'bouquet', from: 'florist', to: 'clocktower',
    item: 'the festival bouquet', sender: 'Noor', receiver: 'everyone, at the Clocktower',
    hint: 'Last parcel of the day. Carry it to the square as the lights come on.',
    reaction: 'The bouquet is raised, the wheel turns, and Fogharbor lights the fog itself.',
    wakes: 'square',
  },
];

// Town state the chain drives. The renderer and the townsfolk read this;
// only deliverParcel() writes it, one parcel at a time.
function freshTownState() {
  return {
    parcelIndex: 0,          // which link of the chain we are on
    carrying: false,         // picked up, not yet delivered
    delivered: [],           // ids of finished parcels
    awakeDistricts: {},      // district id -> true once its windows light
    buntingUp: false,        // festival bunting over Market Row
    wheelLit: false,         // Lantern Hill Wheel carries its lights
    beamOn: false,           // Gullwing beam sweeping
    festival: false,         // final gathering in the square
    finished: false,
    startedAt: 0,
    finishedAt: 0,
  };
}

function currentParcel(town) {
  return town.parcelIndex < PARCEL_CHAIN.length ? PARCEL_CHAIN[town.parcelIndex] : null;
}
// Where the player should head right now: the sender, then the receiver.
function currentTarget(town) {
  const p = currentParcel(town);
  if (!p) return null;
  return landmarkById(town.carrying ? p.to : p.from);
}
function currentTaskText(town) {
  const p = currentParcel(town);
  if (!p) return 'All eight parcels delivered. Fogharbor is lit.';
  const target = currentTarget(town);
  if (!town.carrying) {
    return 'Parcel ' + (town.parcelIndex + 1) + '/8 — collect ' + p.item +
           ' from ' + p.sender + ' at the ' + target.short + '.';
  }
  return 'Parcel ' + (town.parcelIndex + 1) + '/8 — deliver ' + p.item +
         ' to ' + p.receiver + ' at the ' + target.short + '.';
}

// Apply one delivery to the town: light the district, raise the flags,
// and hand the story to the next sender.
function applyDelivery(town, parcel) {
  town.delivered.push(parcel.id);
  town.awakeDistricts[parcel.wakes] = true;
  for (const b of BUILDINGS) if (b.district === parcel.wakes) b.lit = true;
  if (parcel.id === 'seeds') town.buntingUp = true;
  if (parcel.id === 'lampoil') town.beamOn = true;
  if (parcel.id === 'bouquet') {
    town.festival = true;
    town.wheelLit = true;
    town.finished = true;
  }
  town.carrying = false;
  town.parcelIndex += 1;
  return parcel.reaction;
}
