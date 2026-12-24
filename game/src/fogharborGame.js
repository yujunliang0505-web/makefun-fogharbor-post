// Fogharbor Post — fogharborGame.js
// The postman's day: walk the alleys, ride the post bike down Market
// Street, ring the ferry across to Gullwing Light, and land all eight
// parcels of the chain before the festival lights. Keyboard and mouse,
// one compact open-world island, no network, no build step.

'use strict';

const canvas = document.getElementById('town');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';

const view = { w: 1280, h: 720 };
function resize() {
  view.w = window.innerWidth; view.h = window.innerHeight;
  canvas.width = view.w; canvas.height = view.h;
}
window.addEventListener('resize', resize);
resize();

let town, player, folk, bike, ferry, route, routeTimer, toast, toastAge;
let started, paused, elapsed, seenDistricts, lastDistrict, walkTarget, promptText;
let time = 0;

function resetGame() {
  town = freshTownState();
  for (const b of BUILDINGS) b.lit = false;
  player = {
    x: POST_OFFICE_DOOR.x, y: POST_OFFICE_DOOR.y + 26,
    angle: -Math.PI / 2, mode: 'foot', moving: false, dayT: 0.04,
  };
  folk = makeTownsfolk();
  bike = { x: BIKE_RACK.x, y: BIKE_RACK.y, angle: 0.4, parked: true };
  ferry = { x: FERRY_BERTH.x, y: FERRY_BERTH.y, angle: 0, sailing: false, dest: null, atLight: false };
  route = null; routeTimer = 0;
  toast = ''; toastAge = 99;
  started = false; paused = false; elapsed = 0;
  seenDistricts = {}; lastDistrict = null; walkTarget = null; promptText = '';
}
resetGame();

function say(text) { toast = text; toastAge = 0; }
function modeLabel() {
  if (player.mode === 'bike') return '🚲 riding the post bike';
  if (player.mode === 'ferry') return '⛴ aboard the little ferry';
  return '🚶 on foot';
}

// --- screenshot scenes: fixed states of the real game, one per district ---
function applyShot(name) {
  started = true;
  const deliverUpTo = n => {
    for (let i = 0; i < n; i++) { town.carrying = true; applyDelivery(town, PARCEL_CHAIN[i]); }
  };
  if (name === 'cover') {
    deliverUpTo(5);
    player.x = 1720; player.y = 828; player.mode = 'bike'; player.angle = Math.PI;
    bike.x = player.x; bike.y = player.y + 18; bike.angle = Math.PI;
    town.carrying = true; player.dayT = 0.56; time = 14.2;
    say('Eight parcels, five districts, one foggy island — the golden ribbon leads home.');
  } else if (name === 'market') {
    player.x = 768; player.y = 822; player.mode = 'bike'; player.angle = Math.PI;
    bike.x = player.x; bike.y = player.y + 18; bike.angle = Math.PI;
    town.carrying = true; player.dayT = 0.42; time = 22.6;
    say('Market Row by post bike — the yeast must reach Mabel before the oven cools.');
  } else if (name === 'ferry') {
    deliverUpTo(4);
    town.carrying = true;
    player.mode = 'ferry'; player.x = 2022; player.y = 820; player.dayT = 0.7; time = 31.4;
    ferry.x = 2022; ferry.y = 820; ferry.angle = 0; ferry.sailing = true;
    bike.x = 1886; bike.y = 872; bike.angle = 0.3;
    say('The little ferry crosses to Gullwing Light — lamp oil aboard, beam by dusk.');
  } else if (name === 'festival') {
    deliverUpTo(8);
    player.x = 1210; player.y = 806; player.mode = 'foot'; player.dayT = 0.98; time = 47.9;
    bike.x = BIKE_RACK.x; bike.y = BIKE_RACK.y;
    for (let i = 0; i < folk.length; i++) {
      const a = i / folk.length * Math.PI * 2;
      folk[i].x = 1210 + Math.cos(a) * 122;
      folk[i].y = 762 + Math.sin(a) * 98;
      folk[i].gathering = true; folk[i].lineTimer = -9;
    }
    say('All eight parcels delivered — Fogharbor lights the fog itself. 🎆');
  }
  refreshRoute(true);
}
function shotCamera() {
  if (SHOT === 'cover') return { x: 1290, y: 792, scale: Math.min(view.w / 2720, view.h / 1180) };
  if (SHOT === 'market') return { x: 812, y: 818, scale: Math.min(1.02, view.h / 500) };
  if (SHOT === 'ferry') return { x: 2090, y: 788, scale: Math.min(0.84, view.h / 580) };
  if (SHOT === 'festival') return { x: 1210, y: 728, scale: Math.min(0.82, view.h / 600) };
  return null;
}

// --- movement & collision ---
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
  PostAudio.ensure();
  if (!started && (e.key === 'Enter' || e.key === ' ')) startDay();
  if (e.key.toLowerCase() === 'e') interact();
  if (e.key.toLowerCase() === 'f') toggleVehicle();
  if (e.key.toLowerCase() === 'm') say(PostAudio.toggleMute() ? 'Sound off.' : 'Sound on — harbour, gulls and bells.');
  if (e.key.toLowerCase() === 'p' && started) paused = !paused;
  if (e.key.toLowerCase() === 'r') { resetGame(); startDay(); }
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function blocked(x, y) {
  if (!isLand(x, y)) return true;
  for (const b of BUILDINGS) {
    if (x > b.x - 12 && x < b.x + b.w + 12 && y > b.y + 4 && y < b.y + b.h + 14) return true;
  }
  return false;
}
function movePlayer(dt) {
  if (player.mode === 'ferry') { sailFerry(dt); return; }
  let dx = 0, dy = 0;
  if (keys['a'] || keys['arrowleft']) dx -= 1;
  if (keys['d'] || keys['arrowright']) dx += 1;
  if (keys['w'] || keys['arrowup']) dy -= 1;
  if (keys['s'] || keys['arrowdown']) dy += 1;
  if (dx || dy) walkTarget = null;
  if (!dx && !dy && walkTarget) {
    const wx = walkTarget.x - player.x, wy = walkTarget.y - player.y;
    const d = Math.hypot(wx, wy);
    if (d < 14) walkTarget = null;
    else { dx = wx / d; dy = wy / d; }
  }
  player.moving = !!(dx || dy);
  if (!player.moving) return;
  const len = Math.hypot(dx, dy); dx /= len; dy /= len;
  player.angle = Math.atan2(dy, dx);
  const hurry = keys['shift'] ? 1.45 : 1;
  const speed = (player.mode === 'bike' ? 335 : 178) * hurry;
  const nx = player.x + dx * speed * dt, ny = player.y + dy * speed * dt;
  if (!blocked(nx, ny)) { player.x = nx; player.y = ny; }
  else if (!blocked(nx, player.y)) player.x = nx;
  else if (!blocked(player.x, ny)) player.y = ny;
  if (player.mode === 'bike') {
    bike.x = player.x; bike.y = player.y + 18; bike.angle = player.angle;
    if (Math.random() < dt * 0.5) PostAudio.bell();
  } else if (Math.random() < dt * 3.2) PostAudio.step();
}
function sailFerry(dt) {
  if (!ferry.sailing || !ferry.dest) return;
  const dx = ferry.dest.x - ferry.x, dy = ferry.dest.y - ferry.y;
  const d = Math.hypot(dx, dy);
  if (d < 10) {
    ferry.sailing = false;
    ferry.atLight = !ferry.atLight;
    player.mode = 'foot';
    player.x = ferry.atLight ? 2152 : 1906;
    player.y = 820;
    PostAudio.horn(); PostAudio.splash();
    say(ferry.atLight ? 'Gullwing Light landing — mind the gulls, Keeper Bram waits up the path.'
                      : 'Ferry Dock — Market Street runs west to the square.');
    refreshRoute(true);
    return;
  }
  ferry.angle = Math.atan2(dy, dx);
  ferry.x += dx / d * 148 * dt;
  ferry.y += dy / d * 148 * dt;
  player.x = ferry.x; player.y = ferry.y;
  if (Math.random() < dt * 1.6) PostAudio.splash();
}

// --- interactions: collect, deliver, board, mount ---
function near(x, y, r) { return Math.hypot(player.x - x, player.y - y) < r; }
function interact() {
  if (!started || paused) return;
  const target = currentTarget(town);
  if (player.mode === 'ferry') return;
  // board the ferry from either pier
  if (near(ferry.x, ferry.y, 96) && (near(1900, 820, 130) || near(2150, 820, 130))) {
    player.mode = 'ferry';
    ferry.sailing = true;
    ferry.dest = ferry.atLight ? { x: FERRY_BERTH.x, y: FERRY_BERTH.y } : { x: LIGHT_BERTH.x, y: LIGHT_BERTH.y };
    PostAudio.horn();
    say(ferry.atLight ? 'Casting off for Ferry Dock…' : 'Casting off for Gullwing Light…');
    return;
  }
  if (!target || !near(target.x, target.y, 104)) return;
  const parcel = currentParcel(town);
  if (!town.carrying) {
    town.carrying = true;
    PostAudio.pickup();
    say(parcel.sender + ' hands you ' + parcel.item + '. To the ' + landmarkById(parcel.to).short + '!');
  } else {
    const reaction = applyDelivery(town, parcel);
    PostAudio.deliver();
    if (town.finished) {
      town.finishedAt = elapsed;
      PostAudio.fanfare();
      player.dayT = 0.98;
      say('🎆 ' + reaction);
    } else {
      say('✓ Delivered! ' + reaction);
    }
  }
  refreshRoute(true);
}
function toggleVehicle() {
  if (!started || paused || player.mode === 'ferry') return;
  if (player.mode === 'bike') {
    player.mode = 'foot';
    bike.parked = true;
    say('Bike parked. Alleys are for boots.');
  } else if (near(bike.x, bike.y, 84)) {
    player.mode = 'bike';
    bike.parked = false;
    PostAudio.bell();
    say('On the post bike — Shift to hurry, F to hop off.');
  } else if (near(ferry.x, ferry.y, 110)) {
    interact();
  } else {
    say('The post bike is where you left it — follow the minimap home.');
  }
}
function computePrompt() {
  if (!started) return '';
  if (player.mode === 'ferry') return '⛴ Crossing the harbour…';
  const target = currentTarget(town);
  if (near(ferry.x, ferry.y, 96) && (near(1900, 820, 130) || near(2150, 820, 130))) {
    return 'Press E — board the ferry to ' + (ferry.atLight ? 'Ferry Dock' : 'Gullwing Light');
  }
  if (target && near(target.x, target.y, 104)) {
    const parcel = currentParcel(town);
    return town.carrying
      ? 'Press E — deliver ' + parcel.item + ' to ' + parcel.receiver
      : 'Press E — collect ' + parcel.item + ' from ' + parcel.sender;
  }
  if (player.mode === 'foot' && near(bike.x, bike.y, 84)) return 'Press F — ride the post bike 🚲';
  if (player.mode === 'bike') return '🚲 Riding — F to hop off, Shift to hurry';
  return '';
}

// --- mouse: click ground to walk there, click a landmark for its story ---
canvas.addEventListener('click', e => {
  PostAudio.ensure();
  if (!started) { startDay(); return; }
  const cam = currentCamera();
  const wx = cam.x + (e.clientX - view.w / 2) / cam.scale;
  const wy = cam.y + (e.clientY - view.h / 2) / cam.scale;
  const lm = nearestLandmark(wx, wy, 90);
  if (lm) { say(lm.icon + ' ' + loreFor(lm.id)); return; }
  if (player.mode !== 'ferry' && isLand(wx, wy)) {
    walkTarget = { x: wx, y: wy };
    say('Heading that way — the ribbon still points to your parcel.');
  }
});

function startDay() {
  if (started) return;
  started = true;
  town.startedAt = elapsed;
  say('Dawn fog over Fogharbor. Collect parcel 1 at the Post Office — press E.');
  refreshRoute(true);
}
function refreshRoute(force) {
  const target = currentTarget(town);
  route = target ? planRoute(player.x, player.y, target.x, target.y) : null;
  routeTimer = 0.45;
}
function currentCamera() {
  const shot = shotCamera();
  if (shot) return shot;
  const scale = Math.max(0.72, Math.min(1.05, view.h / 640));
  const hw = view.w / 2 / scale, hh = view.h / 2 / scale;
  return {
    x: Math.max(hw - 260, Math.min(WORLD.w - hw + 260, player.x)),
    y: Math.max(hh - 220, Math.min(WORLD.h - hh + 220, player.y)),
    scale,
  };
}

function update(dt) {
  time += dt;
  toastAge += dt;
  if (!started || paused) return;
  elapsed += dt;
  movePlayer(dt);
  updateTownsfolk(folk, town, dt, time);
  PostAudio.update(dt);
  routeTimer -= dt;
  if (routeTimer <= 0) refreshRoute();
  // the day advances with the chain: each parcel moves the sun
  if (!town.finished) {
    player.dayT = Math.min(0.9, 0.04 + town.delivered.length * 0.105 + elapsed / 2400);
  }
  const district = districtAt(player.x, player.y);
  if (district && district.id !== lastDistrict) {
    lastDistrict = district.id;
    if (!seenDistricts[district.id]) {
      seenDistricts[district.id] = true;
      if (started && elapsed > 3) say('📍 ' + DISTRICT_WELCOME[district.id]);
    }
  }
  promptText = computePrompt();
}

function drawOverlays() {
  const target = currentTarget(town);
  drawTaskCard(ctx, view, town, route, player, modeLabel());
  drawMinimap(ctx, view, player, route, target, town, time);
  drawBottomBar(ctx, view, promptText, toast, toastAge);
  if (!started) {
    ctx.fillStyle = 'rgba(10,26,38,0.55)';
    ctx.fillRect(0, 0, view.w, view.h);
    panel(ctx, view.w / 2 - 380, view.h / 2 - 168, 760, 336);
    ctx.textAlign = 'center';
    ctx.font = 'bold 54px Georgia, serif'; ctx.fillStyle = '#ffd76a';
    ctx.fillText('✉ Fogharbor Post', view.w / 2, view.h / 2 - 92);
    ctx.font = '19px Georgia, serif'; ctx.fillStyle = '#ffffff';
    wrapText(ctx, 'One foggy island town. Five districts, a post bike, a little ferry — and eight parcels that wake the whole town, one delivery at a time, before the festival lights.',
             view.w / 2 - 330, view.h / 2 - 48, 660, 26);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#bfe0ee';
    ctx.fillText('Walk · ride · sail — follow the golden route ribbon and the minimap.', view.w / 2, view.h / 2 + 52);
    ctx.font = 'bold 21px sans-serif'; ctx.fillStyle = '#ffc440';
    ctx.fillText('Press Enter or click to start the round', view.w / 2, view.h / 2 + 104);
    ctx.font = '14px sans-serif'; ctx.fillStyle = '#dfeef5';
    ctx.fillText('WASD move · E collect / deliver / board · F bike · click ground to walk there', view.w / 2, view.h / 2 + 136);
  }
  if (paused) {
    ctx.fillStyle = 'rgba(10,26,38,0.5)'; ctx.fillRect(0, 0, view.w, view.h);
    ctx.font = 'bold 40px Georgia, serif'; ctx.fillStyle = '#ffd76a'; ctx.textAlign = 'center';
    ctx.fillText('Paused — the fog waits. P to resume.', view.w / 2, view.h / 2);
  }
  if (town.finished && started && !SHOT) {
    const mins = Math.floor(town.finishedAt / 60), secs = Math.floor(town.finishedAt % 60);
    panel(ctx, view.w / 2 - 320, 196, 640, 168);
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia, serif'; ctx.fillStyle = '#ffd76a';
    ctx.fillText('🎆 Festival night — round complete!', view.w / 2, 248);
    ctx.font = '18px sans-serif'; ctx.fillStyle = '#ffffff';
    ctx.fillText('8/8 parcels · ' + Object.keys(town.awakeDistricts).length + ' districts lit · ' +
                 mins + 'm ' + String(secs).padStart(2, '0') + 's on the round', view.w / 2, 286);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#bfe0ee';
    ctx.fillText('Keep wandering the lamplit town, or press R to run the day again.', view.w / 2, 322);
  }
}

let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  if (!SHOT) update(dt);
  else { toastAge = 0.4; promptText = computePrompt(); }
  town.dayT = player.dayT;
  const cam = currentCamera();
  drawTown(ctx, cam, view, {
    town, player, folk, time, route,
    target: currentTarget(town), bike, ferry,
  });
  drawOverlays();
  requestAnimationFrame(frame);
}
if (SHOT) applyShot(SHOT);
else refreshRoute(true);
requestAnimationFrame(frame);
