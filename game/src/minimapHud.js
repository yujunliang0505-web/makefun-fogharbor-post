// Fogharbor Post — minimapHud.js
// The map you carry: a labelled minimap with districts, landmarks, the
// golden route and your parcel pin, plus the task card, day clock and
// parcel satchel. A screenshot should prove the world is navigable.

'use strict';

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h) {
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(13,32,44,0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
}
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineHeight;
    } else line = test;
  }
  if (line) { ctx.fillText(line, x, yy); yy += lineHeight; }
  return yy;
}

// Minimap: both islands, streets, district names, route ribbon, target pin,
// and the postman as a white-ringed dot with a heading tick.
function drawMinimap(ctx, view, player, route, target, town, time) {
  const mw = 300, mh = 196;
  const mx = view.w - mw - 16, my = 16;
  panel(ctx, mx - 6, my - 6, mw + 12, mh + 34);
  ctx.save();
  roundRectPath(ctx, mx, my, mw, mh, 10);
  ctx.clip();
  ctx.fillStyle = '#2d5a74'; ctx.fillRect(mx, my, mw, mh);
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  const px = x => mx + x * sx, py = y => my + y * sy;
  // land
  for (const blob of [MAIN_ISLAND, LIGHT_ISLET]) {
    ctx.beginPath();
    ctx.ellipse(px(blob.cx), py(blob.cy), blob.rx * sx, blob.ry * sy, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7fae6d'; ctx.fill();
    ctx.strokeStyle = '#e6d7ae'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.fillStyle = '#c9b183';
  ctx.fillRect(px(PIER.x), py(PIER.y), PIER.w * sx, Math.max(3, PIER.h * sy));
  ctx.fillRect(px(LIGHT_PIER.x), py(LIGHT_PIER.y), LIGHT_PIER.w * sx, Math.max(3, LIGHT_PIER.h * sy));
  // streets
  ctx.strokeStyle = 'rgba(240,226,190,0.9)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.pts.forEach((p, i) => i ? ctx.lineTo(px(p[0]), py(p[1])) : ctx.moveTo(px(p[0]), py(p[1])));
    ctx.strokeStyle = road.water ? 'rgba(140,210,240,0.95)' : 'rgba(240,226,190,0.9)';
    ctx.setLineDash(road.water ? [4, 3] : []);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // route ribbon on the map
  if (route && route.pts.length > 1) {
    ctx.beginPath();
    route.pts.forEach((p, i) => i ? ctx.lineTo(px(p.x), py(p.y)) : ctx.moveTo(px(p.x), py(p.y)));
    ctx.strokeStyle = '#ffc440'; ctx.lineWidth = 3.4;
    ctx.setLineDash([6, 4]); ctx.lineDashOffset = -time * 22;
    ctx.stroke(); ctx.setLineDash([]);
  }
  // landmark dots + district names
  for (const l of LANDMARKS) {
    ctx.beginPath(); ctx.arc(px(l.x), py(l.y), 3, 0, Math.PI * 2);
    ctx.fillStyle = town.awakeDistricts[l.district] ? '#ffd76a' : '#dfe9ec';
    ctx.fill();
  }
  ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
  const shortLabels = { quay: "FISHER'S QUAY", market: 'MARKET', square: 'SQUARE', hill: 'LANTERN HILL', ferry: 'FERRY', light: 'LIGHT' };
  const labelOffsets = { quay: [6, 26], market: [-16, -6], square: [26, 30], hill: [0, -8], ferry: [-4, -22], light: [0, 34] };
  for (const d of DISTRICTS) {
    ctx.fillStyle = 'rgba(13,32,44,0.75)';
    const label = shortLabels[d.id] || d.name.toUpperCase();
    const off = labelOffsets[d.id] || [0, 0];
    const w = ctx.measureText(label).width + 8;
    roundRectPath(ctx, px(d.x) + off[0] - w / 2, py(d.y) + off[1] - 20, w, 14, 7); ctx.fill();
    ctx.fillStyle = '#ffe9bd';
    ctx.fillText(label, px(d.x) + off[0], py(d.y) + off[1] - 9.5);
  }
  // target pin
  if (target) {
    const bob = Math.sin(time * 3.2) * 2.5;
    ctx.font = '17px sans-serif';
    ctx.fillText('📦', px(target.x), py(target.y) - 6 + bob);
    ctx.beginPath(); ctx.arc(px(target.x), py(target.y), 7 + Math.sin(time * 4) * 1.6, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffc440'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  // player
  ctx.beginPath(); ctx.arc(px(player.x), py(player.y), 6, 0, Math.PI * 2);
  ctx.fillStyle = '#ff5a4e'; ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px(player.x), py(player.y));
  ctx.lineTo(px(player.x) + Math.cos(player.angle) * 13, py(player.y) + Math.sin(player.angle) * 13);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.restore();
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9bd';
  ctx.fillText('🗺 FOGHARBOR ISLAND', mx + 4, my + mh + 20);
  ctx.textAlign = 'right'; ctx.fillStyle = '#bfe0ee';
  ctx.fillText(town.delivered.length + '/8 parcels', mx + mw - 2, my + mh + 20);
  return { x: mx, y: my, w: mw, h: mh };
}

// Task card (top-left): current parcel, sender/receiver, next streets,
// distance, and how you are crossing the world right now.
function drawTaskCard(ctx, view, town, route, player, modeLabel) {
  const w = 408;
  panel(ctx, 16, 16, w, 140);
  ctx.textAlign = 'left';
  ctx.font = 'bold 21px Georgia, serif'; ctx.fillStyle = '#ffd76a';
  ctx.fillText('✉ Fogharbor Post', 32, 45);
  ctx.font = '13px sans-serif'; ctx.fillStyle = '#bfe0ee';
  const phase = dayPhaseName(player.dayT);
  ctx.fillText('◷ ' + clockLabel(player.dayT) + ' · ' + phase, 262, 45);
  ctx.font = '15px sans-serif'; ctx.fillStyle = '#ffffff';
  let y = wrapText(ctx, currentTaskText(town), 32, 70, w - 32, 19);
  const p = currentParcel(town);
  ctx.font = '13px sans-serif'; ctx.fillStyle = '#ffd9a0';
  if (p && route) {
    const via = route.streets.slice(0, 3).join(' → ');
    const metres = Math.round(route.length / 9);
    ctx.fillText('Route: ' + via + ' · ' + metres + ' m', 32, y + 4);
    ctx.fillStyle = '#bfe0ee';
    ctx.fillText(modeLabel, 250, y + 4);
  }
  // satchel pips: eight parcels, filled as the chain lands
  for (let i = 0; i < 8; i++) {
    const x = 36 + i * 30, yy = 140;
    ctx.beginPath(); ctx.arc(x, yy, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < town.delivered.length ? '#ffc440' : (i === town.parcelIndex ? '#ff8a5c' : 'rgba(255,255,255,0.22)');
    ctx.fill();
    ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#10222e';
    ctx.fillText(i < town.delivered.length ? '✓' : String(i + 1), x, yy + 4);
  }
  ctx.textAlign = 'left'; ctx.font = '12px sans-serif'; ctx.fillStyle = '#bfe0ee';
  ctx.fillText(town.carrying ? 'parcel in your satchel' : 'satchel empty', 282, 144);
}

// Bottom bar: controls, contextual prompt, and the latest town reaction.
function drawBottomBar(ctx, view, prompt, toast, toastAge) {
  panel(ctx, 16, view.h - 58, view.w - 32, 44);
  ctx.textAlign = 'left'; ctx.font = '14px sans-serif'; ctx.fillStyle = '#dfeef5';
  ctx.fillText('WASD / arrows move · Shift hurry · E collect / deliver / board · F bike & ferry · click ground to walk there · M sound · P pause', 32, view.h - 31);
  if (prompt) {
    ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = '#ffd76a'; ctx.textAlign = 'center';
    const w = ctx.measureText(prompt).width + 36;
    panel(ctx, view.w / 2 - w / 2, view.h - 112, w, 38);
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(prompt, view.w / 2, view.h - 87);
  }
  if (toast && toastAge < 6) {
    ctx.globalAlpha = Math.max(0, Math.min(1, (6 - toastAge) / 1.2));
    ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    const w = Math.min(view.w - 80, ctx.measureText(toast).width + 44);
    panel(ctx, view.w / 2 - w / 2, view.h - 166, w, 40);
    ctx.fillStyle = '#ffe9bd';
    ctx.fillText(toast, view.w / 2, view.h - 140);
    ctx.globalAlpha = 1;
  }
}
