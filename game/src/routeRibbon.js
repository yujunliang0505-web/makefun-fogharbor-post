// Fogharbor Post — routeRibbon.js
// The golden route ribbon: a dashed line that follows real streets (and the
// ferry crossing) from the postman to the current parcel target, drawn both
// in the world and on the minimap. It re-plans as you move, and it names
// the next street so the town teaches its own geography.

'use strict';

function nearestRoadNode(x, y) {
  let best = 0, bestD = 1e18;
  for (let i = 0; i < ROAD_NODES.length; i++) {
    const d = (ROAD_NODES[i].x - x) ** 2 + (ROAD_NODES[i].y - y) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}

// Dijkstra over the street graph. Water edges (the ferry crossing) cost
// extra on foot — the ribbon still shows them, because the boat is the way.
function planRoute(fromX, fromY, toX, toY) {
  const start = nearestRoadNode(fromX, fromY);
  const goal = nearestRoadNode(toX, toY);
  const dist = new Array(ROAD_NODES.length).fill(Infinity);
  const prev = new Array(ROAD_NODES.length).fill(-1);
  const prevStreet = new Array(ROAD_NODES.length).fill('');
  const done = new Array(ROAD_NODES.length).fill(false);
  dist[start] = 0;
  for (let iter = 0; iter < ROAD_NODES.length; iter++) {
    let u = -1, best = Infinity;
    for (let i = 0; i < dist.length; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
    if (u < 0 || u === goal) break;
    done[u] = true;
    for (const e of ROAD_EDGES[u]) {
      const w = e.d * (e.water ? 1.6 : 1);
      if (dist[u] + w < dist[e.to]) {
        dist[e.to] = dist[u] + w;
        prev[e.to] = u;
        prevStreet[e.to] = e.street;
      }
    }
  }
  const pts = [{ x: fromX, y: fromY }];
  const chain = [];
  let cur = goal;
  while (cur !== -1) { chain.unshift(cur); cur = prev[cur]; }
  for (const id of chain) pts.push({ x: ROAD_NODES[id].x, y: ROAD_NODES[id].y });
  pts.push({ x: toX, y: toY });
  const streets = [];
  for (const id of chain) {
    const s = prevStreet[id];
    if (s && streets[streets.length - 1] !== s) streets.push(s);
  }
  let length = 0;
  for (let i = 0; i + 1 < pts.length; i++) length += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
  return { pts, streets, length };
}

// Draw the ribbon in world space: a soft gold underlay, animated dashes,
// and a bobbing parcel pin over the target.
function drawRouteRibbon(ctx, route, target, time, scale) {
  if (!route || route.pts.length < 2) return;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  route.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.strokeStyle = 'rgba(255,196,64,0.35)';
  ctx.lineWidth = 13 / Math.max(scale, 0.55);
  ctx.stroke();
  ctx.beginPath();
  route.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.strokeStyle = '#ffc440';
  ctx.lineWidth = 5 / Math.max(scale, 0.55);
  ctx.setLineDash([16, 13]);
  ctx.lineDashOffset = -time * 46;
  ctx.stroke();
  ctx.setLineDash([]);
  if (target) {
    const bob = Math.sin(time * 3.2) * 7;
    ctx.beginPath();
    ctx.ellipse(target.x, target.y + 4, 26, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,196,64,0.45)';
    ctx.fill();
    ctx.font = '34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('📦', target.x, target.y - 34 + bob);
    ctx.beginPath();
    ctx.moveTo(target.x, target.y - 26 + bob);
    ctx.lineTo(target.x - 8, target.y - 8 + bob);
    ctx.lineTo(target.x + 8, target.y - 8 + bob);
    ctx.closePath();
    ctx.fillStyle = '#ffc440';
    ctx.fill();
  }
  ctx.restore();
}
