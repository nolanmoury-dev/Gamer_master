// Monster Climb — camion bleu en 3D, niveau par niveau.
// Rendu 3D maison sur un <canvas> (vraie perspective, faces triées), physique dans physics.js.
import {
  STEP, WHEEL_R, LEVEL_COUNT, buildLevel, createTruck, stepTruck, groundAt, wheelWorld,
} from './physics.js';

const W = 960, H = 576, FOCAL = 760;
const LIGHT = norm([-0.45, 0.8, 0.55]);

/* ------------------------------ maths 3D ------------------------------ */
function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function makeCam(p, t) {
  const f = norm([t[0] - p[0], t[1] - p[1], t[2] - p[2]]);
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  return { p, f, r, u };
}
function proj(c, x, y, z) {
  const rx = x - c.p[0], ry = y - c.p[1], rz = z - c.p[2];
  const zc = rx * c.f[0] + ry * c.f[1] + rz * c.f[2];
  if (zc < 0.5) return null;
  const xc = rx * c.r[0] + ry * c.r[1] + rz * c.r[2];
  const yc = rx * c.u[0] + ry * c.u[1] + rz * c.u[2];
  return [W / 2 + (FOCAL * xc) / zc, H / 2 - (FOCAL * yc) / zc];
}
function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
const CLR = {
  chassis: hex('#1E3A8A'), cab: hex('#2563EB'), hood: hex('#3B6FE8'), bumper: hex('#9CA3AF'), glass: hex('#BFDBFE'),
  tire: hex('#111827'), tire2: hex('#1F2937'), rim: hex('#4B5563'), spoke: hex('#D1D5DB'),
  grass: hex('#4CC463'), grassSide: hex('#3AA352'), earth: hex('#F5C9B5'), cliff: hex('#C96B86'),
  signPost: hex('#8C3F58'), signBoard: hex('#C96B86'), signLight: hex('#F5C9B5'),
};

// Ajoute une face (polygone 3D) à la liste, avec son orientation pour l'éclairage et la face cachée.
function addPoly(list, cam, pts, normal, color, bias = 0, flat = false) {
  const cx = (pts[0][0] + pts[2][0]) / 2, cy = (pts[0][1] + pts[2][1]) / 2, cz = (pts[0][2] + pts[2][2]) / 2;
  const to = [cam.p[0] - cx, cam.p[1] - cy, cam.p[2] - cz];
  if (dot(normal, to) <= 0) return;                      // tournée de dos
  const sp = [];
  for (const q of pts) { const s = proj(cam, q[0], q[1], q[2]); if (!s) return; sp.push(s); }
  const shade = flat ? 1 : 0.55 + 0.45 * Math.max(0, dot(normal, LIGHT));
  const col = `rgb(${Math.round(color[0] * shade)},${Math.round(color[1] * shade)},${Math.round(color[2] * shade)})`;
  list.push({ sp, col, d: Math.hypot(to[0], to[1], to[2]) - bias });
}
function drawList(g, list) {
  list.sort((a, b) => b.d - a.d);
  for (const p of list) {
    g.fillStyle = p.col;
    g.strokeStyle = p.col;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(p.sp[0][0], p.sp[0][1]);
    for (let i = 1; i < p.sp.length; i++) g.lineTo(p.sp[i][0], p.sp[i][1]);
    g.closePath();
    g.fill();
    g.stroke(); // fine bordure de la même couleur : évite les petites fentes entre faces
  }
}

// Boîte 3D dans le repère du camion (tf transforme un point et une direction)
function addBox(list, cam, tf, b, color) {
  const [x0, x1, y0, y1, z0, z1] = b;
  const faces = [
    [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]],
    [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [-1, 0, 0]],
    [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]],
    [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]],
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]],
    [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]],
  ];
  for (const f of faces) addPoly(list, cam, f.slice(0, 4).map(tf.p), tf.n(f[4]), color);
}
// Petit rectangle collé sur une face (vitres, calandre…)
function addDecal(list, cam, tf, pts, normal, color) {
  addPoly(list, cam, pts.map(tf.p), tf.n(normal), color, 0.08);
}

/* ------------------------------ le jeu ------------------------------ */
export function mount(screen, ctx) {
  const tr = ctx.tr;
  screen.style.aspectRatio = W + ' / ' + H;
  screen.style.background = '#8FD3FF';
  screen.innerHTML = `
    <canvas width="${W}" height="${H}" aria-label="Monster Climb"></canvas>
    <div class="hud">
      <button class="chipw pausebtn" id="mc-pause" aria-label="${tr('pause')}">II</button>
      <div class="grp"><div class="chipw" id="mc-level" style="color:#1E3A8A"></div><div class="chipw" id="mc-best" style="font-weight:500"></div></div>
    </div>
    <div class="controls"><button class="pad" id="mc-brake">${tr('brake')}</button><button class="pad" id="mc-gas">${tr('gas')}</button></div>
    <div class="overlay" id="mc-overlay"></div>`;
  const cv = screen.querySelector('canvas');
  const g = cv.getContext('2d');
  const elLevel = screen.querySelector('#mc-level');
  const elBest = screen.querySelector('#mc-best');
  const elOver = screen.querySelector('#mc-overlay');

  let best = ctx.best;
  let unlocked = 1;
  try { unlocked = Math.min(LEVEL_COUNT, Math.max(1, parseInt(localStorage.getItem(ctx.storageKey) || '1', 10))); } catch (e) {}
  let levelNo = unlocked, level, truck, state = 'ready';
  let alive = true, raf = 0, last = 0;
  const input = { gas: false, brake: false };
  const cam = { x: 0, y: 0 };
  let dust = [];

  const bestText = () => best ? `${tr('record')} : ${best.pseudo}, ${tr('level').toLowerCase()} ${best.score}` : '';
  function hud() { elLevel.textContent = `${tr('level')} ${levelNo}`; elBest.textContent = bestText(); }
  function show(html) { elOver.innerHTML = html; elOver.style.display = 'flex'; }
  function hide() { elOver.style.display = 'none'; elOver.innerHTML = ''; }

  function load(n) {
    levelNo = n; level = buildLevel(n); truck = createTruck(level);
    cam.x = truck.x + 4; cam.y = truck.y; dust = []; hud();
  }
  function showReady() {
    state = 'ready';
    show(`<h2>${tr('level')} ${levelNo}</h2><p>${tr('start')}</p><div class="actions"><button class="btn green big" id="mc-go">${tr('level')} ${levelNo} ▶</button></div>`);
    elOver.querySelector('#mc-go').onclick = go;
  }
  function go() { hide(); state = 'running'; last = performance.now(); }
  function pause() {
    if (state === 'running') {
      state = 'paused';
      show(`<h2>${tr('pause')}</h2><div class="actions"><button class="btn green big" id="mc-res">${tr('resume')}</button></div>`);
      elOver.querySelector('#mc-res').onclick = () => { hide(); state = 'running'; last = performance.now(); };
    } else if (state === 'paused') { hide(); state = 'running'; last = performance.now(); }
  }
  async function onWon() {
    state = 'won';
    const finished = levelNo >= LEVEL_COUNT;
    const next = finished ? 1 : levelNo + 1;
    try { if (!finished) localStorage.setItem(ctx.storageKey, String(Math.max(unlocked, next))); } catch (e) {}
    unlocked = Math.max(unlocked, next);
    const prevBest = best ? best.score : 0;
    show(`<h2>${tr(finished ? 'alldone' : 'done')}</h2><p>${tr('level')} ${levelNo} · ${truck.time.toFixed(1)} s</p>
      <div class="actions"><button class="btn green big" id="mc-next">${finished ? tr('restart') : tr('next')}</button><button class="btn ghost big" id="mc-again">${tr('retry')}</button></div>`);
    elOver.querySelector('#mc-next').onclick = () => { load(next); showReady(); };
    elOver.querySelector('#mc-again').onclick = () => { load(levelNo); go(); };
    const b = await ctx.submit(levelNo);
    if (!alive) return;
    if (b) best = b;
    hud();
    if (levelNo > prevBest && state === 'won') {
      const p = elOver.querySelector('p'); if (p) p.textContent = tr('newrecord') + ' · ' + p.textContent;
    }
  }
  function onDead() {
    state = 'dead';
    show(`<h2>${tr(truck.reason === 'fell' ? 'fell' : 'flipped')}</h2><div class="actions"><button class="btn green big" id="mc-retry">${tr('retry')}</button></div>`);
    elOver.querySelector('#mc-retry').onclick = () => { load(levelNo); go(); };
  }

  /* ---------- dessin ---------- */
  function drawBackground(camX, camY) {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#6CC4FF'); gr.addColorStop(1, '#C9ECFF');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const horizon = H * 0.62 + (camY - 2) * 6;
    const px = camX * 7;
    const mt = [[0, 260, 200, '#3B8EE8', '#2B76CC'], [330, 380, 300, '#2F82DF', '#1F66BA'], [720, 240, 180, '#3B8EE8', '#2B76CC'], [1010, 330, 260, '#2F82DF', '#1F66BA'], [1330, 220, 170, '#3B8EE8', '#2B76CC']];
    const span = 1700;
    for (let rep = -1; rep <= 1; rep++) {
      for (const m of mt) {
        const x = m[0] - ((px % span) + span) % span + rep * span + 180;
        const w = m[1], h = m[2];
        g.fillStyle = m[3]; g.beginPath(); g.moveTo(x - w / 2, horizon); g.lineTo(x, horizon - h); g.lineTo(x + w / 2, horizon); g.fill();
        g.fillStyle = m[4]; g.beginPath(); g.moveTo(x, horizon - h); g.lineTo(x + w / 2, horizon); g.lineTo(x + w * 0.08, horizon); g.fill();
      }
    }
    g.fillStyle = 'rgba(255,255,255,.85)';
    const cx = (camX * 3) % 1400;
    for (const [bx, by, bw] of [[200, 90, 90], [620, 60, 120], [980, 120, 80], [1300, 80, 110]]) {
      const x = ((bx - cx) % 1400 + 1400) % 1400 - 100;
      g.beginPath(); g.ellipse(x, by, bw, 22, 0, 0, 7); g.ellipse(x + bw * 0.5, by - 12, bw * 0.6, 20, 0, 0, 7); g.fill();
    }
  }

  function drawWorld(c) {
    // mer au loin
    const sea = [];
    const sx0 = c.p[0] - 90, sx1 = c.p[0] + 90;
    const seaPts = [[sx0, -3, -70], [sx1, -3, -70], [sx1, -3, 4], [sx0, -3, 4]].map((q) => proj(c, q[0], q[1], q[2]));
    if (seaPts.every(Boolean)) {
      g.fillStyle = '#19B0F5'; g.beginPath(); g.moveTo(seaPts[0][0], seaPts[0][1]);
      for (let i = 1; i < 4; i++) g.lineTo(seaPts[i][0], seaPts[i][1]);
      g.fill();
    }

    // terrain, du plus loin au plus proche
    const hts = level.heights;
    const i0 = Math.max(0, Math.floor((c.p[0] - 8 - 30) / STEP)), i1 = Math.min(hts.length - 2, Math.ceil((c.p[0] + 60) / STEP));
    const idx = [];
    for (let i = i0; i <= i1; i++) if (hts[i] > -12 || hts[i + 1] > -12) idx.push(i);
    idx.sort((a, b) => Math.abs((b + 0.5) * STEP - c.p[0]) - Math.abs((a + 0.5) * STEP - c.p[0]));
    const ZF = 3.2, ZB = -3.2;
    for (const i of idx) {
      const xa = i * STEP, xb = xa + STEP;
      const ya = Math.max(hts[i], -14), yb = Math.max(hts[i + 1], -14);
      const slope = (yb - ya) / STEP;
      const list = [];
      const n = norm([-slope, 1, 0]);
      const cliff = Math.abs(slope) > 1.6;
      // dessus
      addPoly(list, c, [[xa, ya, ZB], [xb, yb, ZB], [xb, yb, ZF], [xa, ya, ZF]], cliff ? norm([-Math.sign(slope), 0.3, 0]) : n, cliff ? CLR.cliff : CLR.grass);
      // face avant : bande d'herbe puis terre
      if (!cliff) {
        const lip = 0.5;
        addPoly(list, c, [[xa, ya, ZF], [xb, yb, ZF], [xb, yb - lip, ZF], [xa, ya - lip, ZF]], [0, 0, 1], CLR.grassSide);
        addPoly(list, c, [[xa, ya - lip, ZF], [xb, yb - lip, ZF], [xb, -14, ZF], [xa, -14, ZF]], [0, 0, 1], CLR.earth);
      } else {
        addPoly(list, c, [[xa, ya, ZF], [xb, yb, ZF], [xb, -14, ZF], [xa, -14, ZF]], [0, 0, 1], CLR.cliff);
      }
      drawList(g, list);
    }
  }

  function boxTf(tk) {
    const cs = Math.cos(tk.a), sn = Math.sin(tk.a);
    return {
      p: (q) => [tk.x + q[0] * cs - q[1] * sn, tk.y + q[0] * sn + q[1] * cs, q[2]],
      n: (v) => [v[0] * cs - v[1] * sn, v[0] * sn + v[1] * cs, v[2]],
    };
  }

  function drawTruckAndSign(c) {
    const list = [];
    const tk = truck;
    const tf = boxTf(tk);
    // camion
    addBox(list, c, tf, [-1.7, 1.7, -0.35, 0.45, -0.85, 0.85], CLR.chassis);
    addBox(list, c, tf, [-1.0, 0.75, 0.45, 1.15, -0.8, 0.8], CLR.cab);
    addBox(list, c, tf, [0.75, 1.7, 0.45, 0.8, -0.8, 0.8], CLR.hood);
    addBox(list, c, tf, [1.7, 1.86, -0.3, 0.3, -0.8, 0.8], CLR.bumper);
    addBox(list, c, tf, [-1.86, -1.7, -0.3, 0.3, -0.8, 0.8], CLR.bumper);
    for (const zs of [1, -1]) {
      const z = zs * 0.805;
      addDecal(list, c, tf, [[-0.85, 0.62, z], [-0.1, 0.62, z], [-0.1, 1.05, z], [-0.85, 0.62 + 0.43, z]], [0, 0, zs], CLR.glass);
      addDecal(list, c, tf, [[0.05, 0.62, z], [0.6, 0.62, z], [0.5, 1.05, z], [0.05, 1.05, z]], [0, 0, zs], CLR.glass);
    }
    addDecal(list, c, tf, [[0.76, 0.62, -0.6], [0.76, 0.62, 0.6], [0.76, 1.05, 0.5], [0.76, 1.05, -0.5]], [1, 0, 0], CLR.glass);
    addDecal(list, c, tf, [[1.705, -0.15, -0.55], [1.705, -0.15, 0.55], [1.705, 0.2, 0.55], [1.705, 0.2, -0.55]], [1, 0, 0], CLR.tire);

    // roues (positions réelles données par la physique)
    for (let i = 0; i < 2; i++) {
      const wl = tk.wheels[i];
      const w = wheelWorld(tk, i);
      for (const zs of [1, -1]) addWheel(list, c, w.x, w.y, zs * 1.0, wl.spin);
    }

    // panneau d'arrivée
    const fx = level.finishX, fy = groundAt(level, fx);
    const sf = { p: (q) => [q[0], q[1], q[2]], n: (v) => v };
    addBox(list, c, sf, [fx - 0.12, fx + 0.12, fy, fy + 3.3, -0.12, 0.12], CLR.signPost);
    addBox(list, c, sf, [fx - 0.95, fx + 0.95, fy + 2.6, fy + 4.5, -0.15, 0.15], CLR.signBoard);
    for (const zs of [1, -1]) {
      const z = zs * 0.16;
      addDecal(list, c, sf, [[fx - 0.7, fy + 2.8, z], [fx + 0.7, fy + 2.8, z], [fx + 0.7, fy + 4.3, z], [fx - 0.7, fy + 4.3, z]], [0, 0, zs], CLR.signLight);
      addDecal(list, c, sf, [[fx - 0.45, fy + 3.05, z * 1.1], [fx + 0.45, fy + 3.05, z * 1.1], [fx + 0.45, fy + 4.05, z * 1.1], [fx - 0.45, fy + 4.05, z * 1.1]], [0, 0, zs], CLR.signBoard);
      addDecal(list, c, sf, [[fx - 0.2, fy + 3.3, z * 1.2], [fx + 0.2, fy + 3.3, z * 1.2], [fx + 0.2, fy + 3.8, z * 1.2], [fx - 0.2, fy + 3.8, z * 1.2]], [0, 0, zs], CLR.signLight);
    }
    drawList(g, list);
  }

  function addWheel(list, c, wx, wy, wz, spin) {
    const N = 14, hw = 0.28;
    const ring = [];
    for (let k = 0; k < N; k++) {
      const a = spin + (k / N) * Math.PI * 2;
      ring.push([Math.cos(a), Math.sin(a)]);
    }
    for (let k = 0; k < N; k++) {
      const a = ring[k], b = ring[(k + 1) % N];
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0];
      addPoly(list, c, [
        [wx + a[0] * WHEEL_R, wy + a[1] * WHEEL_R, wz - hw], [wx + b[0] * WHEEL_R, wy + b[1] * WHEEL_R, wz - hw],
        [wx + b[0] * WHEEL_R, wy + b[1] * WHEEL_R, wz + hw], [wx + a[0] * WHEEL_R, wy + a[1] * WHEEL_R, wz + hw],
      ], norm(mid), k % 2 ? CLR.tire : CLR.tire2);
    }
    for (const zs of [1, -1]) {
      const z = wz + zs * hw;
      const capN = [0, 0, zs];
      const cap = ring.map((r) => [wx + r[0] * WHEEL_R * 0.98, wy + r[1] * WHEEL_R * 0.98, z]);
      addCap(list, c, cap, capN, CLR.tire2, 0);
      const rim = ring.map((r) => [wx + r[0] * WHEEL_R * 0.55, wy + r[1] * WHEEL_R * 0.55, z + zs * 0.005]);
      addCap(list, c, rim, capN, CLR.rim, 0.05);
      for (let s = 0; s < 2; s++) {
        const a = spin + s * Math.PI / 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const r1 = WHEEL_R * 0.5, tw = 0.05;
        addPoly(list, c, [
          [wx - ca * r1 - sa * tw, wy - sa * r1 + ca * tw, z + zs * 0.01], [wx + ca * r1 - sa * tw, wy + sa * r1 + ca * tw, z + zs * 0.01],
          [wx + ca * r1 + sa * tw, wy + sa * r1 - ca * tw, z + zs * 0.01], [wx - ca * r1 + sa * tw, wy - sa * r1 - ca * tw, z + zs * 0.01],
        ], capN, CLR.spoke, 0.1);
      }
    }
  }
  // polygone à N côtés (le test de face cachée utilise les points opposés)
  function addCap(list, c, pts, normal, color, bias) {
    const n = pts.length;
    const mid = pts[0], opp = pts[n >> 1];
    const center = [(mid[0] + opp[0]) / 2, (mid[1] + opp[1]) / 2, (mid[2] + opp[2]) / 2];
    const to = [c.p[0] - center[0], c.p[1] - center[1], c.p[2] - center[2]];
    if (dot(normal, to) <= 0) return;
    const sp = [];
    for (const q of pts) { const s = proj(c, q[0], q[1], q[2]); if (!s) return; sp.push(s); }
    const shade = 0.55 + 0.45 * Math.max(0, dot(normal, LIGHT));
    list.push({ sp, col: `rgb(${Math.round(color[0] * shade)},${Math.round(color[1] * shade)},${Math.round(color[2] * shade)})`, d: Math.hypot(to[0], to[1], to[2]) - bias });
  }

  function drawWaterTint(c) {
    // l'eau devant le décor : tout ce qui passe sous la ligne d'eau est teinté de bleu
    const x0 = c.p[0] - 60, x1 = c.p[0] + 60, z = 3.4;
    const pts = [[x0, -3, z], [x1, -3, z], [x1, -30, z], [x0, -30, z]].map((q) => proj(c, q[0], q[1], q[2]));
    if (!pts.every(Boolean)) return;
    g.fillStyle = 'rgba(25,176,245,.62)';
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < 4; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); g.stroke();
  }

  function drawDust() {
    for (const d of dust) {
      g.fillStyle = `rgba(255,255,255,${Math.max(0, d.life) * 0.6})`;
      g.beginPath(); g.arc(d.sx, d.sy, 4 + (1 - d.life) * 8, 0, 7); g.fill();
    }
  }

  function render() {
    const tx = truck.x + 3.5 + Math.max(0, truck.vx) * 0.12;
    const camPos = [cam.x - 6.5, cam.y + 5.2, 19];
    const target = [cam.x + 1.5, cam.y + 0.2, 0];
    const c = makeCam(camPos, target);
    drawBackground(cam.x, cam.y);
    drawWorld(c);
    drawTruckAndSign(c);
    drawWaterTint(c);
    drawDust();
    cam._tx = tx;
  }

  function updateCamera(dt) {
    const tx = truck.x + 3.5 + Math.max(0, truck.vx) * 0.12;
    const ty = truck.y + 0.5;
    const k = Math.min(1, dt * 5);
    cam.x += (tx - cam.x) * k;
    cam.y += (Math.max(ty, -2) - cam.y) * Math.min(1, dt * 3);
  }

  function updateDust(dt) {
    for (const d of dust) { d.life -= dt * 1.8; d.sy -= 14 * dt; d.sx += d.vx * dt; }
    dust = dust.filter((d) => d.life > 0);
    if (state === 'running' && input.gas) {
      for (let i = 0; i < 2; i++) {
        const w = truck.wheels[0];
        if (!w.touch) continue;
        const pr = proj(makeCam([cam.x - 6.5, cam.y + 5.2, 19], [cam.x + 1.5, cam.y + 0.2, 0]), w.x, w.y - WHEEL_R * 0.7, 1.0);
        if (pr && Math.random() < 0.35) dust.push({ sx: pr[0], sy: pr[1], vx: -60 - Math.random() * 40, life: 1 });
      }
    }
  }

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const dtReal = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (state === 'running') {
      const n = Math.max(1, Math.ceil(dtReal / (1 / 240)));
      for (let i = 0; i < n && truck.status === 'run'; i++) stepTruck(level, truck, input, dtReal / n);
      if (truck.status === 'won' && state === 'running') onWon();
      else if (truck.status === 'dead' && state === 'running') onDead();
      updateDust(dtReal);
    }
    updateCamera(dtReal);
    render();
  }

  /* ---------- commandes ---------- */
  function onKey(e, down) {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'd' || k === 'D' || k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'z' || k === 'Z') { input.gas = down; e.preventDefault(); markPads(); }
    else if (k === 'ArrowLeft' || k === 'a' || k === 'A' || k === 'ArrowDown' || k === 's' || k === 'S' || k === 'q' || k === 'Q') { input.brake = down; e.preventDefault(); markPads(); }
    else if (down && (k === ' ' || k === 'p' || k === 'P' || k === 'Escape')) {
      e.preventDefault();
      if (state === 'ready') go(); else if (state === 'dead') { load(levelNo); go(); } else pause();
    } else if (down && k === 'Enter') {
      if (state === 'ready') go(); else if (state === 'dead') { load(levelNo); go(); }
      else if (state === 'won') { const b = elOver.querySelector('#mc-next'); if (b) b.click(); }
    }
  }
  const kd = (e) => onKey(e, true), ku = (e) => onKey(e, false);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);
  const gasBtn = screen.querySelector('#mc-gas'), brakeBtn = screen.querySelector('#mc-brake');
  function markPads() { gasBtn.classList.toggle('on', input.gas); brakeBtn.classList.toggle('on', input.brake); }
  function bindPad(btn, key) {
    const on = (e) => { e.preventDefault(); if (state === 'ready') go(); input[key] = true; markPads(); try { btn.setPointerCapture(e.pointerId); } catch (x) {} };
    const off = (e) => { e.preventDefault(); input[key] = false; markPads(); };
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointercancel', off);
    btn.addEventListener('lostpointercapture', off);
  }
  bindPad(gasBtn, 'gas'); bindPad(brakeBtn, 'brake');
  screen.querySelector('#mc-pause').onclick = pause;
  const blur = () => { input.gas = false; input.brake = false; markPads(); if (state === 'running') pause(); };
  window.addEventListener('blur', blur);

  load(levelNo);
  hud();
  showReady();
  raf = requestAnimationFrame(frame);

  return {
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', blur);
    },
  };
}
