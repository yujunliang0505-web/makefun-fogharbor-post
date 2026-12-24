// Fogharbor Post — townLife.js
// The townsfolk: named neighbours who walk their districts, react to each
// delivery, and gather in Clocktower Square for the festival finale.
// A town that moves is a world; a town that gathers is a story ending.

'use strict';

const TOWNSFOLK = [
  { name: 'Wren',  role: 'Postmistress', home: 'postoffice', color: '#c94f4f', hat: '#7d2d2d' },
  { name: 'Mabel', role: 'Baker',        home: 'bakery',     color: '#e8e2d4', hat: '#c98a2d' },
  { name: 'Suki',  role: 'Tea keeper',   home: 'teahouse',   color: '#7d8c4f', hat: '#4f5d33' },
  { name: 'Noor',  role: 'Captain & florist', home: 'netloft', color: '#4f7dc9', hat: '#2d4a7d' },
  { name: 'Pip',   role: 'Boatwright',   home: 'boatyard',   color: '#4fae9c', hat: '#c94f4f' },
  { name: 'Bram',  role: 'Lighthouse keeper', home: 'lighthouse', color: '#e8c832', hat: '#333' },
  { name: 'Felix', role: 'Librarian',    home: 'library',    color: '#8a6aa8', hat: '#4a3560' },
  { name: 'Otto',  role: 'Ferryman',     home: 'ferrydock',  color: '#5d7d9c', hat: '#e8e2d4' },
  { name: 'Ivy',   role: 'Gull-feeder',  home: 'fisharch',   color: '#c94f7d', hat: '#7d2d4a' },
  { name: 'Hugo',  role: 'Clock winder', home: 'clocktower', color: '#8a6a4a', hat: '#4a3560' },
  { name: 'Ana',   role: 'Wheel operator', home: 'ferris',   color: '#c98a2d', hat: '#7d4a1d' },
  { name: 'Tom',   role: 'Net mender',   home: 'quay' === 'quay' ? 'netloft' : 'netloft', color: '#6a8a6a', hat: '#33502d' },
];

const FOLK_LINES = [
  'Fog\'s thinning, postman!', 'Mind the gulls by the arch!',
  'Festival tonight — if the parcels land!', 'Mabel\'s buns, worth the climb.',
  'The ferry bell means business.', 'Bram never misses a dusk.',
  'Eight parcels, one day. You\'ve got this.', 'Lantern Hill at dusk, trust me.',
];

function makeTownsfolk() {
  return TOWNSFOLK.map((t, i) => {
    const home = landmarkById(t.home);
    const angle = i * 2.39996; // golden angle scatter around home
    return {
      ...t,
      x: home.x + Math.cos(angle) * 46,
      y: home.y + Math.sin(angle) * 46,
      tx: home.x, ty: home.y,
      wait: i * 0.7,
      phase: i * 1.37,
      line: FOLK_LINES[i % FOLK_LINES.length],
      lineTimer: 4 + i * 2.3,
      gathering: false,
    };
  });
}

// Wander near home; when the festival starts, everyone walks to the square
// and forms a ring around the clocktower — the chain's final picture.
function updateTownsfolk(folk, town, dt, time) {
  for (let i = 0; i < folk.length; i++) {
    const f = folk[i];
    f.lineTimer -= dt;
    if (f.lineTimer < -6) { f.lineTimer = 9 + (i * 3.1) % 7; }
    let goalX, goalY;
    if (town.festival) {
      const a = (i / folk.length) * Math.PI * 2;
      goalX = 1210 + Math.cos(a) * 120;
      goalY = 760 + Math.sin(a) * 96;
      f.gathering = true;
    } else {
      if (f.wait > 0) { f.wait -= dt; continue; }
      const home = landmarkById(f.home);
      if (Math.hypot(f.tx - f.x, f.ty - f.y) < 8) {
        const a = Math.sin(time * 0.13 + f.phase * 7) * Math.PI * 2;
        const r = 40 + 55 * Math.abs(Math.sin(time * 0.07 + f.phase));
        f.tx = home.x + Math.cos(a) * r;
        f.ty = home.y + Math.sin(a) * r * 0.8;
        f.wait = 1.2 + (i % 4);
        continue;
      }
      goalX = f.tx; goalY = f.ty;
    }
    const dx = goalX - f.x, dy = goalY - f.y;
    const d = Math.hypot(dx, dy);
    if (d > 4) {
      const speed = town.festival ? 92 : 52;
      const nx = f.x + dx / d * speed * dt;
      const ny = f.y + dy / d * speed * dt;
      if (isLand(nx, ny)) { f.x = nx; f.y = ny; }
      else if (isLand(nx, f.y)) f.x = nx;
      else if (isLand(f.x, ny)) f.y = ny;
      else f.wait = 0.6;
      f.moving = true;
    } else f.moving = false;
  }
}

function drawPerson(ctx, x, y, color, hat, time, moving, scale, name) {
  const bob = moving ? Math.abs(Math.sin(time * 9 + x * 0.05)) * 3 : Math.sin(time * 2 + x * 0.05) * 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 10, 13, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,30,40,0.28)'; ctx.fill();
  // legs
  ctx.strokeStyle = '#33404f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const step = moving ? Math.sin(time * 9 + x * 0.05) * 7 : 0;
  ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-4 + step, 12); ctx.moveTo(0, 2); ctx.lineTo(4 - step, 12); ctx.stroke();
  // coat
  ctx.beginPath();
  ctx.moveTo(-10, 6 - bob); ctx.quadraticCurveTo(-12, -14 - bob, 0, -16 - bob);
  ctx.quadraticCurveTo(12, -14 - bob, 10, 6 - bob); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
  // head + hat
  ctx.beginPath(); ctx.arc(0, -23 - bob, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#f2c9a0'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -28 - bob, 11, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = hat; ctx.fill();
  ctx.fillRect(-7, -36 - bob, 14, 8);
  if (name && scale > 0.62) {
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(16,34,46,0.72)';
    const w = ctx.measureText(name).width + 10;
    ctx.beginPath(); ctx.roundRect(-w / 2, -56 - bob, w, 17, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(name, 0, -43 - bob);
  }
  ctx.restore();
}
