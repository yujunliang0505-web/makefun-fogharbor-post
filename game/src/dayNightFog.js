// Fogharbor Post — dayNightFog.js
// One day, start to festival: dawn fog over the harbour, a bright market
// morning, golden afternoon on Lantern Hill, and a lamplit night finale.
// The clock is tied to the parcel chain, so the town visibly lives the day
// you are delivering through. Fog drifts, thins as districts wake, and the
// lighthouse beam cuts it once the lamp oil lands.

'use strict';

// dayT: 0 = 07:00 dawn, 1 = 21:00 festival night.
function clockLabel(dayT) {
  const mins = 7 * 60 + dayT * 14 * 60;
  const h = Math.floor(mins / 60), m = Math.floor(mins % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
function dayPhaseName(dayT) {
  if (dayT < 0.14) return 'Dawn fog';
  if (dayT < 0.42) return 'Market morning';
  if (dayT < 0.66) return 'Golden afternoon';
  if (dayT < 0.86) return 'Lamplit dusk';
  return 'Festival night';
}
// Sky/water/land palettes keyed through the day; lerp between stops.
const DAY_STOPS = [
  { t: 0.00, water: '#7fa8b8', deep: '#5d8a9c', grass: '#8fae7d', sand: '#e6d7ae', tint: 'rgba(255,214,170,0.16)', fog: 0.55 },
  { t: 0.30, water: '#5da8c4', deep: '#3d84a4', grass: '#7db56a', sand: '#eeddac', tint: 'rgba(255,255,255,0)',    fog: 0.28 },
  { t: 0.62, water: '#4f96b8', deep: '#35748f', grass: '#74a860', sand: '#ecd9a4', tint: 'rgba(255,180,90,0.10)',  fog: 0.16 },
  { t: 0.84, water: '#35607f', deep: '#264a63', grass: '#55794f', sand: '#cdb98f', tint: 'rgba(70,60,140,0.20)',   fog: 0.24 },
  { t: 1.00, water: '#1d3d56', deep: '#152f44', grass: '#3d5c42', sand: '#a8946f', tint: 'rgba(24,28,80,0.34)',    fog: 0.18 },
];
function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mixHex(a, b, k) {
  const A = hexRgb(a), B = hexRgb(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')';
}
function paletteAt(dayT) {
  let i = 0;
  while (i + 1 < DAY_STOPS.length && DAY_STOPS[i + 1].t < dayT) i++;
  const a = DAY_STOPS[i], b = DAY_STOPS[Math.min(i + 1, DAY_STOPS.length - 1)];
  const k = b.t === a.t ? 0 : Math.max(0, Math.min(1, (dayT - a.t) / (b.t - a.t)));
  return {
    water: mixHex(a.water, b.water, k), deep: mixHex(a.deep, b.deep, k),
    grass: mixHex(a.grass, b.grass, k), sand: mixHex(a.sand, b.sand, k),
    tint: k < 0.5 ? a.tint : b.tint, fog: a.fog + (b.fog - a.fog) * k,
    night: Math.max(0, (dayT - 0.72) / 0.28),
  };
}

// Drifting fog banks: soft ellipses that slide over the harbour and thin
// out as more districts wake — progress you can see from across the map.
const FOG_BANKS = [];
(function seedFog() {
  let seed = 99;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 26; i++) {
    FOG_BANKS.push({
      x: rnd() * WORLD.w, y: rnd() * WORLD.h,
      rx: 180 + rnd() * 320, ry: 46 + rnd() * 70,
      speed: 7 + rnd() * 13, phase: rnd() * 9,
    });
  }
})();
function drawFog(ctx, cam, view, palette, awakeCount, time) {
  const density = palette.fog * Math.max(0.25, 1 - awakeCount * 0.11);
  if (density <= 0.02) return;
  ctx.save();
  for (const f of FOG_BANKS) {
    const x = ((f.x + time * f.speed) % (WORLD.w + 700)) - 350;
    const y = f.y + Math.sin(time * 0.11 + f.phase) * 26;
    if (x + f.rx < cam.x || x - f.rx > cam.x + view.w / cam.scale) continue;
    if (y + f.ry < cam.y || y - f.ry > cam.y + view.h / cam.scale) continue;
    const g = ctx.createRadialGradient(x, y, 10, x, y, f.rx);
    g.addColorStop(0, 'rgba(240,246,248,' + (density * 0.62) + ')');
    g.addColorStop(1, 'rgba(240,246,248,0)');
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, f.ry / f.rx); ctx.translate(-x, -y);
    ctx.beginPath(); ctx.arc(x, y, f.rx, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// The Gullwing beam: two sweeping cones once the lamp oil is delivered.
function drawLighthouseBeam(ctx, town, time, palette) {
  if (!town.beamOn) return;
  const l = landmarkById('lighthouse');
  const a = time * 0.45;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const off of [0, Math.PI]) {
    const ang = a + off;
    const grad = ctx.createLinearGradient(l.x, l.y - 90, l.x + Math.cos(ang) * 900, l.y - 90 + Math.sin(ang) * 900);
    grad.addColorStop(0, 'rgba(255,240,180,' + (0.34 + palette.night * 0.3) + ')');
    grad.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.beginPath();
    ctx.moveTo(l.x, l.y - 90);
    ctx.lineTo(l.x + Math.cos(ang - 0.09) * 900, l.y - 90 + Math.sin(ang - 0.09) * 900);
    ctx.lineTo(l.x + Math.cos(ang + 0.09) * 900, l.y - 90 + Math.sin(ang + 0.09) * 900);
    ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
  }
  ctx.restore();
}
