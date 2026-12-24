// Fogharbor Post — renderTown.js
// The town painter: harbour water, two islands, named streets, market
// stalls, roofed houses with waking windows, and every landmark drawn as
// itself — clocktower, fish arch, ferris wheel, lighthouse. All code,
// no image files; the screenshots are this renderer, unedited.

'use strict';

function blobPath(ctx, b, grow) {
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = i / 72 * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const r = Math.pow(Math.pow(Math.abs(c), 3.2) + Math.pow(Math.abs(s), 3.2), -1 / 3.2);
    const x = b.cx + c * (b.rx + (grow || 0)) * r;
    const y = b.cy + s * (b.ry + (grow || 0)) * r;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function signPlate(ctx, x, y, text, scale) {
  ctx.save();
  ctx.font = 'bold ' + Math.round(17 * Math.max(scale, 0.7)) + 'px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  roundRectPath(ctx, x - w / 2, y - 15, w, 30, 9);
  ctx.fillStyle = 'rgba(84,54,32,0.94)'; ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9bd'; ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 6);
  ctx.restore();
}
function drawBoat(ctx, x, y, angle, hull, sail, time, withSail) {
  ctx.save(); ctx.translate(x, y + Math.sin(time * 1.7 + x * 0.02) * 3); ctx.rotate(angle);
  ctx.beginPath(); ctx.ellipse(0, 8, 44, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-46, 0); ctx.quadraticCurveTo(0, 26, 50, 0); ctx.quadraticCurveTo(30, -12, -30, -12);
  ctx.closePath(); ctx.fillStyle = hull; ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f2e4c8'; ctx.fillRect(-24, -14, 40, 9);
  if (withSail) {
    ctx.strokeStyle = '#6a4a2d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(2, -8); ctx.lineTo(2, -74); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -72); ctx.lineTo(5, -14); ctx.lineTo(40, -14); ctx.closePath();
    ctx.fillStyle = sail; ctx.fill(); ctx.strokeStyle = 'rgba(20,30,40,0.3)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, -66); ctx.lineTo(-1, -14); ctx.lineTo(-30, -14); ctx.closePath();
    ctx.fillStyle = '#fff6e0'; ctx.fill(); ctx.stroke();
    ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✉', 17, -34);
  }
  ctx.restore();
}
function drawBuilding(ctx, b, palette, time) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, b.y + b.h + 8, b.w * 0.58, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,40,30,0.22)'; ctx.fill();
  ctx.fillStyle = b.wall;
  ctx.fillRect(b.x, b.y + 16, b.w, b.h - 8);
  ctx.strokeStyle = 'rgba(70,50,30,0.45)'; ctx.lineWidth = 2;
  ctx.strokeRect(b.x, b.y + 16, b.w, b.h - 8);
  // roof: a fat gable with a ridge line and chimney
  ctx.beginPath();
  ctx.moveTo(b.x - 7, b.y + 22); ctx.lineTo(b.x + b.w / 2, b.y - 16); ctx.lineTo(b.x + b.w + 7, b.y + 22);
  ctx.closePath(); ctx.fillStyle = b.roof; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(b.x + b.w / 2, b.y - 16); ctx.lineTo(b.x + b.w / 2, b.y + 22);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.stroke();
  ctx.fillStyle = '#8a7a68'; ctx.fillRect(b.x + b.w - 22, b.y - 14, 11, 20);
  // windows: dark until the parcel chain wakes this district, then lamplit
  const cols = Math.max(2, Math.floor(b.w / 26));
  for (let i = 0; i < cols; i++) {
    const wx = b.x + 10 + i * (b.w - 20) / Math.max(1, cols - 1) - 6;
    ctx.fillStyle = b.lit ? '#ffd76a' : '#9fc4d4';
    ctx.fillRect(wx, b.y + 30, 13, 16);
    ctx.strokeStyle = 'rgba(70,50,30,0.5)'; ctx.lineWidth = 1.4; ctx.strokeRect(wx, b.y + 30, 13, 16);
    if (b.lit && palette.night > 0.15) {
      const g = ctx.createRadialGradient(wx + 6, b.y + 38, 2, wx + 6, b.y + 38, 42);
      g.addColorStop(0, 'rgba(255,205,100,' + 0.4 * palette.night + ')');
      g.addColorStop(1, 'rgba(255,205,100,0)');
      ctx.fillStyle = g; ctx.fillRect(wx - 36, b.y - 2, 84, 84);
    }
  }
  ctx.fillStyle = '#6a4a2d'; ctx.fillRect(b.x + b.w / 2 - 8, b.y + b.h - 24, 16, 32);
  if (b.label) {
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(b.label).width + 14;
    roundRectPath(ctx, b.x + b.w / 2 - w / 2, b.y + 12, w, 17, 6);
    ctx.fillStyle = b.lit ? '#7d4a1d' : 'rgba(84,54,32,0.88)'; ctx.fill();
    ctx.fillStyle = '#ffe9bd'; ctx.fillText(b.label, b.x + b.w / 2, b.y + 24.5);
  }
  ctx.restore();
}
function drawLandmark(ctx, l, town, palette, time, scale) {
  ctx.save(); ctx.translate(l.x, l.y);
  if (l.id === 'clocktower') {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-30, -128, 60, 140);
    ctx.strokeStyle = 'rgba(70,50,30,0.5)'; ctx.lineWidth = 2.4; ctx.strokeRect(-30, -128, 60, 140);
    ctx.beginPath(); ctx.moveTo(-40, -126); ctx.lineTo(0, -186); ctx.lineTo(40, -126); ctx.closePath();
    ctx.fillStyle = '#5d7d9c'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -96, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6e0'; ctx.fill(); ctx.stroke();
    const mins = 7 * 60 + (town.dayT || 0) * 14 * 60;
    const ha = (mins / 720) * Math.PI * 2 - Math.PI / 2, ma = (mins / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#33404f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(Math.cos(ha) * 13, -96 + Math.sin(ha) * 13); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(Math.cos(ma) * 19, -96 + Math.sin(ma) * 19); ctx.stroke();
    ctx.fillStyle = '#6a4a2d'; ctx.fillRect(-11, -34, 22, 46);
    if (town.festival) { // bunting ring for the finale
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 118, 118 + Math.sin(a) * 92, 6, 0, Math.PI * 2);
        ctx.fillStyle = ['#ffc440', '#ff8a5c', '#7dd4a8', '#8ab8ff'][i % 4]; ctx.fill();
      }
    }
  } else if (l.id === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#c94f4f' : '#f6ecd8';
      const w = 54 - i * 6;
      ctx.fillRect(-w / 2, -i * 34 - 34, w, 34);
      ctx.strokeStyle = 'rgba(70,50,30,0.4)'; ctx.lineWidth = 1.8; ctx.strokeRect(-w / 2, -i * 34 - 34, w, 34);
    }
    ctx.fillStyle = '#33404f'; ctx.fillRect(-17, -196, 34, 28);
    ctx.beginPath(); ctx.arc(0, -182, 11, 0, Math.PI * 2);
    ctx.fillStyle = town.beamOn ? '#ffe98a' : '#bfe0ee'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-24, -196); ctx.lineTo(0, -224); ctx.lineTo(24, -196); ctx.closePath();
    ctx.fillStyle = '#c94f4f'; ctx.fill();
    ctx.fillStyle = '#6a4a2d'; ctx.fillRect(-9, -30, 18, 30);
  } else if (l.id === 'ferris') {
    const R = 96, cy = -104;
    ctx.strokeStyle = '#5d7d9c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-52, 14); ctx.lineTo(0, cy); ctx.lineTo(52, 14); ctx.stroke();
    const spin = time * (town.wheelLit ? 0.22 : 0.07);
    ctx.beginPath(); ctx.arc(0, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = town.wheelLit ? '#ffd76a' : '#8ab8d4'; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = spin + i / 10 * Math.PI * 2;
      const gx = Math.cos(a) * R, gy = cy + Math.sin(a) * R;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(gx, gy);
      ctx.strokeStyle = 'rgba(90,120,150,0.75)'; ctx.lineWidth = 3; ctx.stroke();
      roundRectPath(ctx, gx - 15, gy - 4, 30, 24, 7);
      ctx.fillStyle = ['#c94f4f', '#c98a2d', '#4fae62', '#4f7dc9', '#c94f7d'][i % 5]; ctx.fill();
      ctx.strokeStyle = 'rgba(20,30,40,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
      if (town.wheelLit) {
        ctx.beginPath(); ctx.arc(gx, gy - 8, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffe98a'; ctx.fill();
      }
    }
    ctx.beginPath(); ctx.arc(0, cy, 12, 0, Math.PI * 2); ctx.fillStyle = '#ffd76a'; ctx.fill();
  } else if (l.id === 'fisharch') {
    ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-78, -86, 16, 100); ctx.fillRect(62, -86, 16, 100);
    ctx.beginPath(); ctx.arc(0, -78, 78, Math.PI, 0); ctx.lineWidth = 17;
    ctx.strokeStyle = '#a87d52'; ctx.stroke();
    ctx.font = '44px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🐟', 0, -128);
    signPlate(ctx, 0, -98, 'FISH MARKET', scale);
  } else if (l.id === 'postoffice') {
    ctx.fillStyle = '#f6ecd8'; ctx.fillRect(-58, -52, 116, 66);
    ctx.strokeStyle = 'rgba(70,50,30,0.5)'; ctx.lineWidth = 2.4; ctx.strokeRect(-58, -52, 116, 66);
    ctx.beginPath(); ctx.moveTo(-68, -50); ctx.lineTo(0, -96); ctx.lineTo(68, -50); ctx.closePath();
    ctx.fillStyle = '#c94f4f'; ctx.fill(); ctx.stroke();
    ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✉', 0, -58);
    ctx.fillStyle = '#6a4a2d'; ctx.fillRect(-12, -26, 24, 40);
    ctx.fillStyle = '#ffd76a'; ctx.fillRect(-46, -34, 18, 20); ctx.fillRect(28, -34, 18, 20);
    signPlate(ctx, 0, 34, 'POST OFFICE', scale);
  } else if (l.id === 'bakery' || l.id === 'teahouse' || l.id === 'library' || l.id === 'netloft' || l.id === 'boatyard') {
    const roofs = { bakery: '#c98a2d', teahouse: '#7d8c4f', library: '#8a6aa8', netloft: '#4f7dc9', boatyard: '#4fae9c' };
    ctx.fillStyle = '#f2e4c8'; ctx.fillRect(-52, -44, 104, 58);
    ctx.strokeStyle = 'rgba(70,50,30,0.5)'; ctx.lineWidth = 2.4; ctx.strokeRect(-52, -44, 104, 58);
    ctx.beginPath(); ctx.moveTo(-62, -42); ctx.lineTo(0, -84); ctx.lineTo(62, -42); ctx.closePath();
    ctx.fillStyle = roofs[l.id]; ctx.fill(); ctx.stroke();
    ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(l.icon, 0, -48);
    ctx.fillStyle = '#6a4a2d'; ctx.fillRect(-11, -24, 22, 38);
    const lit = town.awakeDistricts[l.district];
    ctx.fillStyle = lit ? '#ffd76a' : '#9fc4d4';
    ctx.fillRect(-42, -30, 17, 19); ctx.fillRect(25, -30, 17, 19);
    signPlate(ctx, 0, 34, l.short.toUpperCase(), scale);
  } else if (l.id === 'florist') {
    ctx.beginPath(); ctx.moveTo(-56, -58); ctx.lineTo(56, -58); ctx.lineTo(42, -22); ctx.lineTo(-42, -22); ctx.closePath();
    ctx.fillStyle = '#c94f7d'; ctx.fill();
    ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-46, -22, 92, 34);
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.arc(-38 + i * 9.5, -14 + (i % 3) * 8, 7, 0, Math.PI * 2);
      ctx.fillStyle = ['#ff8ab0', '#ffd76a', '#c9a8ff', '#ff8a5c'][i % 4]; ctx.fill();
    }
    signPlate(ctx, 0, 34, 'FLOWER STALL', scale);
  } else if (l.id === 'ferrydock') {
    ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-8, -96, 16, 110);
    ctx.font = '36px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⛴', 0, -104);
    signPlate(ctx, 0, -66, 'FERRY → LIGHT', scale);
    ctx.beginPath(); ctx.arc(34, -38, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd76a'; ctx.fill(); ctx.strokeStyle = '#7d4a1d'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}

function drawTown(ctx, cam, view, state) {
  const { town, player, folk, time, route, target } = state;
  const palette = paletteAt(player.dayT);
  const scale = cam.scale;
  ctx.save();
  ctx.fillStyle = palette.deep;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.translate(view.w / 2, view.h / 2);
  ctx.scale(scale, scale);
  ctx.translate(-cam.x, -cam.y);
  const vx0 = cam.x - view.w / 2 / scale - 80, vx1 = cam.x + view.w / 2 / scale + 80;
  const vy0 = cam.y - view.h / 2 / scale - 80, vy1 = cam.y + view.h / 2 / scale + 80;
  const visible = (x, y, m) => x > vx0 - (m || 0) && x < vx1 + (m || 0) && y > vy0 - (m || 0) && y < vy1 + (m || 0);

  // harbour water: gradient wash + drifting wave flecks
  const wg = ctx.createLinearGradient(vx0, vy0, vx1, vy1);
  wg.addColorStop(0, palette.water); wg.addColorStop(1, palette.deep);
  ctx.fillStyle = wg; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const wx = ((i * 337 + Math.floor(time * 14)) % 2900) - 150;
    const wy = (i * 521) % 1700 - 50;
    if (!visible(wx, wy, 40) || isLand(wx, wy)) continue;
    ctx.beginPath(); ctx.arc(wx, wy, 15, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  // moored boats around the quay and dock
  const moored = [[430, 1330, 0.2], [640, 1360, -0.15], [880, 1340, 0.1], [1760, 700, 1.2], [1840, 960, -1.1], [330, 900, 1.45]];
  for (const [bx, by, ba] of moored) if (visible(bx, by, 90)) drawBoat(ctx, bx, by, ba, '#7d5a3a', '#f2e4c8', time, true);

  // islands: sand rim, grass, meadow patches
  for (const blob of [MAIN_ISLAND, LIGHT_ISLET]) {
    blobPath(ctx, blob, 34); ctx.fillStyle = palette.sand; ctx.fill();
    blobPath(ctx, blob, 0); ctx.fillStyle = palette.grass; ctx.fill();
    ctx.strokeStyle = 'rgba(90,120,70,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,230,0.13)';
  for (let i = 0; i < 26; i++) {
    const gx = 320 + (i * 613) % 1900, gy = 280 + (i * 389) % 1080;
    if (!visible(gx, gy, 120) || !isLand(gx, gy)) continue;
    ctx.beginPath(); ctx.ellipse(gx, gy, 90 + (i % 5) * 22, 44 + (i % 4) * 14, i, 0, Math.PI * 2); ctx.fill();
  }
  // piers and quay planks
  for (const pier of [PIER, LIGHT_PIER, QUAY]) {
    ctx.fillStyle = '#a87d52'; ctx.fillRect(pier.x, pier.y, pier.w, pier.h);
    ctx.strokeStyle = 'rgba(70,50,30,0.55)'; ctx.lineWidth = 2.4; ctx.strokeRect(pier.x, pier.y, pier.w, pier.h);
    ctx.strokeStyle = 'rgba(70,50,30,0.35)'; ctx.lineWidth = 1.6;
    for (let px = pier.x + 22; px < pier.x + pier.w; px += 22) {
      ctx.beginPath(); ctx.moveTo(px, pier.y); ctx.lineTo(px, pier.y + pier.h); ctx.stroke();
    }
  }
  // streets: cobbled bands, centre dashes, name labels on the big ones
  for (const road of ROADS) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    road.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.strokeStyle = road.water ? 'rgba(170,220,245,0.5)' : '#d9c49a';
    ctx.lineWidth = road.water ? 30 : 52; ctx.stroke();
    ctx.beginPath();
    road.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.strokeStyle = road.water ? 'rgba(255,255,255,0.65)' : 'rgba(255,250,235,0.8)';
    ctx.lineWidth = 3.4; ctx.setLineDash([18, 16]); ctx.stroke(); ctx.setLineDash([]);
  }
  if (scale > 0.5) {
    ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    const streetLabels = [['MARKET STREET', 1010, 806], ['HARBOUR ROAD', 980, 1166], ['BELL LANE', 1186, 700], ['DOCK ROAD', 1532, 1000]];
    for (const [text, x, y] of streetLabels) {
      if (!visible(x, y, 60)) continue;
      ctx.fillStyle = 'rgba(90,66,40,0.85)'; ctx.fillText(text, x, y);
    }
  }
  // town square paving
  ctx.beginPath(); ctx.ellipse(1210, 778, 168, 128, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e2d0a8'; ctx.fill();
  ctx.strokeStyle = 'rgba(140,110,70,0.6)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(1210, 778, 112, 82, 0, 0, Math.PI * 2); ctx.stroke();

  // festival bunting over Market Row once the seeds land
  if (town.buntingUp) {
    for (let span = 0; span < 6; span++) {
      const x0 = 560 + span * 110;
      ctx.beginPath(); ctx.moveTo(x0, 752); ctx.quadraticCurveTo(x0 + 55, 800, x0 + 110, 752);
      ctx.strokeStyle = 'rgba(60,44,30,0.7)'; ctx.lineWidth = 2.2; ctx.stroke();
      for (let i = 1; i < 7; i++) {
        const k = i / 7, bx = x0 + k * 110, by = 752 + Math.sin(k * Math.PI) * 34;
        ctx.beginPath(); ctx.moveTo(bx - 8, by); ctx.lineTo(bx + 8, by); ctx.lineTo(bx, by + 17); ctx.closePath();
        ctx.fillStyle = ['#c94f4f', '#ffc440', '#4fae62', '#4f7dc9'][i % 4]; ctx.fill();
      }
    }
  }
  // market stalls with striped awnings and produce
  for (const [sx, sy, color] of STALLS) {
    if (!visible(sx, sy, 80)) continue;
    ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-34, -6, 68, 30);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#fff6e0' : color;
      ctx.beginPath();
      ctx.moveTo(-40 + i * 16, -34); ctx.lineTo(-24 + i * 16, -34); ctx.lineTo(-20 + i * 16, -6); ctx.lineTo(-36 + i * 16, -6);
      ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.arc(-26 + i * 9, 4 + (i % 2) * 9, 6, 0, Math.PI * 2);
      ctx.fillStyle = ['#ff9a3c', '#c94f4f', '#7db56a', '#ffd76a'][i % 4]; ctx.fill();
    }
    ctx.restore();
  }
  // trees
  for (const t of TREES) {
    if (!visible(t.x, t.y, 60)) continue;
    ctx.beginPath(); ctx.ellipse(t.x + 5, t.y + t.r * 0.75, t.r * 0.9, t.r * 0.34, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20,40,30,0.2)'; ctx.fill();
    ctx.fillStyle = '#6a4a2d'; ctx.fillRect(t.x - 3, t.y, 6, t.r * 0.7);
    if (t.pine) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(t.x - t.r * (1 - i * 0.24), t.y + 4 - i * t.r * 0.52);
        ctx.lineTo(t.x, t.y - t.r * (0.9 + i * 0.52));
        ctx.lineTo(t.x + t.r * (1 - i * 0.24), t.y + 4 - i * t.r * 0.52);
        ctx.closePath(); ctx.fillStyle = ['#3d6b4a', '#47805a', '#548f66'][i]; ctx.fill();
      }
    } else {
      for (const [ox, oy, rr] of [[0, -t.r * 0.7, t.r], [-t.r * 0.55, -t.r * 0.35, t.r * 0.7], [t.r * 0.55, -t.r * 0.35, t.r * 0.7]]) {
        ctx.beginPath(); ctx.arc(t.x + ox, t.y + oy, rr, 0, Math.PI * 2);
        ctx.fillStyle = '#5d9455'; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(t.x - t.r * 0.3, t.y - t.r * 0.95, t.r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,240,180,0.35)'; ctx.fill();
    }
  }
  // buildings and landmarks, painter-sorted with the folk and player
  const drawables = [];
  for (const b of BUILDINGS) if (visible(b.x + b.w / 2, b.y + b.h / 2, 130)) drawables.push({ y: b.y + b.h, draw: () => drawBuilding(ctx, b, palette, time) });
  for (const l of LANDMARKS) if (visible(l.x, l.y, 260)) drawables.push({ y: l.y + 16, draw: () => drawLandmark(ctx, l, town, palette, time, scale) });
  for (const f of folk) if (visible(f.x, f.y, 70)) drawables.push({ y: f.y, draw: () => {
    drawPerson(ctx, f.x, f.y, f.color, f.hat, time + f.phase, f.moving, scale, f.name);
    if (f.lineTimer > 0 && f.lineTimer < 4.5 && scale > 0.62) {
      ctx.save(); ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
      const w = ctx.measureText(f.line).width + 18;
      roundRectPath(ctx, f.x - w / 2, f.y - 92, w, 24, 10);
      ctx.fillStyle = 'rgba(255,250,238,0.95)'; ctx.fill();
      ctx.fillStyle = '#33404f'; ctx.fillText(f.line, f.x, f.y - 76);
      ctx.restore();
    }
  }});
  // the post bike, parked or ridden
  drawables.push({ y: state.bike.y + 4, draw: () => drawBike(ctx, state.bike, time, player.mode === 'bike') });
  // the ferry
  drawables.push({ y: state.ferry.y + 20, draw: () => drawBoat(ctx, state.ferry.x, state.ferry.y, state.ferry.angle, '#c94f4f', town.delivered.includes('sailcloth') ? '#ffc440' : '#f2e4c8', time, true) });
  // the postman
  drawables.push({ y: player.y + 6, draw: () => drawPostman(ctx, player, town, time, scale) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  // street lamps, glowing as dusk falls
  for (const lamp of LAMPS) {
    if (!visible(lamp.x, lamp.y, 70)) continue;
    ctx.strokeStyle = '#33404f'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lamp.x, lamp.y + 16); ctx.lineTo(lamp.x, lamp.y - 22); ctx.stroke();
    const glow = 0.25 + palette.night * 0.75;
    const g = ctx.createRadialGradient(lamp.x, lamp.y - 27, 2, lamp.x, lamp.y - 27, 46);
    g.addColorStop(0, 'rgba(255,220,140,' + 0.75 * glow + ')');
    g.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = g; ctx.fillRect(lamp.x - 46, lamp.y - 73, 92, 92);
    ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 27, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe98a'; ctx.fill();
  }
  // district signs at each district heart
  for (const d of DISTRICTS) {
    if (visible(d.x, d.y - 120, 90) && scale > 0.42) signPlate(ctx, d.x, d.y - 118, d.sign, scale);
  }
  // gulls wheeling over the harbour
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const gx = 500 + i * 260 + Math.sin(time * 0.24 + i * 2.1) * 90;
    const gy = 300 + (i % 3) * 330 + Math.cos(time * 0.31 + i) * 46;
    if (!visible(gx, gy, 40)) continue;
    const flap = Math.sin(time * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
  drawLighthouseBeam(ctx, town, time, palette);
  // route ribbon above the streets, below the fog
  drawRouteRibbon(ctx, route, target, time, scale);
  drawFog(ctx, { x: vx0, y: vy0, scale }, { w: view.w, h: view.h }, palette,
          Object.keys(town.awakeDistricts).length, time);
  ctx.restore();
  // day tint wash over the whole frame
  if (palette.tint !== 'rgba(255,255,255,0)') {
    ctx.fillStyle = palette.tint; ctx.fillRect(0, 0, view.w, view.h);
  }
}

function drawBike(ctx, bike, time, ridden) {
  ctx.save(); ctx.translate(bike.x, bike.y); ctx.rotate(bike.angle);
  ctx.beginPath(); ctx.ellipse(0, 10, 34, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,30,40,0.25)'; ctx.fill();
  ctx.strokeStyle = '#33404f'; ctx.lineWidth = 4;
  for (const wx of [-24, 24]) {
    ctx.beginPath(); ctx.arc(wx, 6, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx - 11, 6); ctx.lineTo(wx + 11, 6); ctx.moveTo(wx, -5); ctx.lineTo(wx, 17);
    ctx.lineWidth = 1.8; ctx.stroke(); ctx.lineWidth = 4;
  }
  ctx.strokeStyle = '#c94f4f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, 6); ctx.lineTo(-4, -12); ctx.lineTo(18, -12); ctx.lineTo(24, 6);
  ctx.moveTo(-4, -12); ctx.lineTo(2, 6); ctx.lineTo(-24, 6);
  ctx.stroke();
  ctx.strokeStyle = '#33404f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(18, -12); ctx.lineTo(22, -20); ctx.moveTo(14, -21); ctx.lineTo(28, -19); ctx.stroke();
  ctx.fillStyle = '#6a4a2d'; ctx.fillRect(-14, -18, 15, 6); // saddle
  // parcel crate on the back — this is a post bike, after all
  ctx.fillStyle = '#a87d52'; ctx.fillRect(-38, -22, 24, 20);
  ctx.strokeStyle = 'rgba(70,50,30,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(-38, -22, 24, 20);
  ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✉', -26, -7);
  ctx.restore();
}

function drawPostman(ctx, player, town, time, scale) {
  if (player.mode === 'ferry') return; // aboard: the boat carries the story
  const riding = player.mode === 'bike';
  const lift = riding ? -26 : 0;
  drawPerson(ctx, player.x, player.y + lift, '#2d6a8a', '#c94f4f', time, player.moving && !riding, scale, 'YOU · POSTMAN');
  ctx.save(); ctx.translate(player.x, player.y + lift);
  // satchel, fat with the current parcel
  ctx.fillStyle = '#8a5a33';
  roundRectPath(ctx, 8, -16, 20, 17, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(50,32,16,0.6)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✉', 18, -3);
  if (town.carrying) {
    ctx.font = '19px sans-serif';
    ctx.fillText('📦', -16, -26 + Math.sin(time * 3.4) * 2.4);
  }
  ctx.restore();
}
