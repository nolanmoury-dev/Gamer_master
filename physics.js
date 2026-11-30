// Monster Climb — niveaux et physique du camion (aucun affichage ici, juste les calculs).
// Le monde est en 2D (x vers la droite, y vers le haut) ; l'affichage 3D est dans monster.js.

export const STEP = 0.5;          // espacement des points du terrain
export const GRAVITY = 22;
export const WHEEL_R = 0.62;
export const WHEELS = [{ x: -1.35, y: -0.45 }, { x: 1.35, y: -0.45 }]; // centres des roues (repère du camion)
// points du camion qui "tuent" s'ils touchent le sol (camion retourné ou écrasé)
const CRASH_PTS = [
  { x: -0.5, y: 1.05 }, { x: 0.85, y: 1.05 },   // toit de la cabine
  { x: -1.7, y: 0.45 }, { x: 1.7, y: 0.45 },    // coins hauts du châssis
  { x: -1.7, y: -0.35 }, { x: 1.7, y: -0.35 },  // coins bas du châssis
];
const MASS = 1, INERTIA = 1.6;
const K = 95, C = 9.5;            // ressort et amortisseur des roues
const MU = 1.25;                  // adhérence
const ENGINE = 14, VMAX = 21;   // force moteur par roue, vitesse max
const BRAKE = 12;                 // freinage par roue
const AIR_TORQUE = 15;            // rotation en l'air

/* ------------------------------ niveaux ------------------------------ */
// ['flat', longueur] ['hill', longueur, hauteur] ['up', longueur, hauteur] ['down', longueur, hauteur]
// ['bumps', nombre, hauteur, longueur] ['kickgap', longueur de la rampe, hauteur, largeur du trou]
export const LEVELS = [
  [['flat', 18], ['hill', 14, 1.8], ['flat', 10], ['hill', 16, 2.4], ['flat', 12]],
  [['flat', 16], ['hill', 12, 2.4], ['bumps', 3, 0.6, 18], ['flat', 8], ['up', 12, 3], ['flat', 10], ['down', 12, 3], ['flat', 10]],
  [['flat', 16], ['hill', 14, 3], ['kickgap', 6, 1.8, 3], ['flat', 12], ['bumps', 4, 0.7, 24], ['flat', 10]],
  [['flat', 14], ['up', 16, 4], ['flat', 6], ['hill', 12, 2.6], ['down', 16, 4], ['kickgap', 6, 1.8, 4], ['flat', 12], ['hill', 20, 4], ['flat', 10]],
  [['flat', 14], ['bumps', 4, 0.8, 24], ['kickgap', 6, 1.8, 4.5], ['flat', 8], ['up', 14, 4.5], ['hill', 10, 2], ['down', 14, 4.5], ['flat', 10]],
  [['flat', 16], ['kickgap', 6, 1.8, 4], ['flat', 8], ['kickgap', 6, 1.8, 5], ['flat', 8], ['kickgap', 6, 2, 6], ['flat', 12]],
  [['flat', 12], ['up', 18, 5.5], ['flat', 8], ['bumps', 3, 0.7, 18], ['down', 16, 3], ['flat', 6], ['hill', 18, 3], ['flat', 8], ['kickgap', 6, 1.9, 5], ['flat', 8], ['up', 16, 3.5], ['down', 16, 3.5], ['flat', 10]],
  [['flat', 12], ['hill', 12, 3], ['flat', 10], ['kickgap', 6, 1.9, 5], ['bumps', 5, 0.8, 30], ['up', 16, 5], ['flat', 14], ['kickgap', 6, 1.9, 3.5], ['flat', 8], ['hill', 16, 4], ['down', 16, 5], ['flat', 8], ['kickgap', 6, 2, 6], ['flat', 12]],
];
export const LEVEL_COUNT = LEVELS.length;
const smooth = (t) => t * t * (3 - 2 * t);

export function buildLevel(n) {
  const segs = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, n - 1))];
  const pts = [];
  let base = 0;
  const push = (v) => pts.push(v);
  // départ : un peu de plat avant le point de départ
  for (let i = 0; i < 30; i++) push(0);
  for (const s of segs) {
    const type = s[0];
    if (type === 'flat') {
      for (let i = 0; i < s[1] / STEP; i++) push(base);
    } else if (type === 'hill') {
      const m = Math.round(s[1] / STEP);
      for (let i = 0; i < m; i++) { const u = Math.sin(Math.PI * i / m); push(base + s[2] * u * u); }
    } else if (type === 'up' || type === 'down') {
      const m = Math.round(s[1] / STEP), d = type === 'up' ? s[2] : -s[2];
      for (let i = 0; i < m; i++) push(base + d * smooth(i / m));
      base += d;
    } else if (type === 'bumps') {
      const m = Math.round(s[3] / STEP);
      for (let i = 0; i < m; i++) { const u = Math.sin(Math.PI * s[1] * i / m); push(base + s[2] * u * u); }
    } else if (type === 'kickgap') {
      const m = Math.round(s[1] / STEP);
      for (let i = 0; i < m; i++) push(base + s[2] * (i / m));
      const gcount = Math.round(s[3] / STEP);
      for (let i = 0; i < gcount; i++) push(-30);
    }
  }
  const finishIndex = pts.length - 10;
  for (let i = 0; i < 16; i++) push(base);
  return { n, heights: Float32Array.from(pts), startX: 13, finishX: finishIndex * STEP, length: pts.length * STEP };
}

export function groundAt(level, x) {
  const f = x / STEP;
  const h = level.heights;
  if (f <= 0) return h[0];
  if (f >= h.length - 1) return h[h.length - 1];
  const i = Math.floor(f), u = f - i;
  return h[i] * (1 - u) + h[i + 1] * u;
}
function slopeAt(level, x) {
  const s = (groundAt(level, x + 0.5) - groundAt(level, x - 0.5)) / 1.0;
  return Math.max(-2, Math.min(2, s));
}

/* ------------------------------ camion ------------------------------ */
export function createTruck(level) {
  const x = level.startX;
  return {
    x, y: groundAt(level, x) + WHEEL_R + 0.45 + 0.15, a: 0, vx: 0, vy: 0, w: 0,
    status: 'run', reason: '', time: 0,
    wheels: [{ x: 0, y: 0, spin: 0, touch: false }, { x: 0, y: 0, spin: 0, touch: false }],
    air: false,
  };
}

export function wheelWorld(tk, i) {
  const c = Math.cos(tk.a), s = Math.sin(tk.a), lw = WHEELS[i];
  return { x: tk.x + lw.x * c - lw.y * s, y: tk.y + lw.x * s + lw.y * c };
}

// input : { gas: bool, brake: bool }
export function stepTruck(level, tk, input, dt) {
  if (tk.status !== 'run') return;
  tk.time += dt;
  let fx = 0, fy = -GRAVITY * MASS, tq = 0;
  let touching = 0;

  for (let i = 0; i < 2; i++) {
    const wc = wheelWorld(tk, i);
    const wl = tk.wheels[i];
    wl.x = wc.x; wl.y = wc.y; wl.touch = false;
    const g = groundAt(level, wc.x);
    const p = g - (wc.y - WHEEL_R);
    if (p <= 0 || p > 1.3) continue;
    const s = slopeAt(level, wc.x);
    const L = Math.hypot(s, 1);
    const nx = -s / L, ny = 1 / L;      // normale du sol
    const tx = ny, ty = -nx;            // tangente (vers l'avant)
    const rx = wc.x - tk.x, ry = wc.y - tk.y;
    const vwx = tk.vx - tk.w * ry, vwy = tk.vy + tk.w * rx;
    const vn = vwx * nx + vwy * ny;
    const vt = vwx * tx + vwy * ty;
    const Fn = Math.max(0, K * Math.min(p, 0.9) - C * vn);
    wl.touch = true; touching++;

    let Ft = 0;
    if (input.gas) Ft += ENGINE * Math.max(0, 1 - vt / VMAX);
    if (input.brake) {
      if (vt > 0.6) Ft -= BRAKE;
      else Ft -= ENGINE * 0.45 * Math.max(0, 1 + vt / 6);   // marche arrière douce
    }
    Ft -= 0.08 * vt;                                          // frottement de roulement
    if (!input.gas && !input.brake && Math.abs(vt) < 0.5) Ft -= 6 * vt; // le camion se "pose" à l'arrêt
    const lim = MU * Fn;
    Ft = Math.max(-lim, Math.min(lim, Ft));

    const Fx = nx * Fn + tx * Ft, Fy = ny * Fn + ty * Ft;
    fx += Fx; fy += Fy;
    tq += rx * Fy - ry * Fx;
    wl.spin += (vt / WHEEL_R) * dt;
  }
  tk.air = touching === 0;
  if (tk.air) {
    if (input.gas) tq += AIR_TORQUE;
    if (input.brake) tq -= AIR_TORQUE;
    for (const wl of tk.wheels) wl.spin += (input.gas ? 12 : 0) * dt;
  }

  tk.vx += (fx / MASS) * dt;
  tk.vy += (fy / MASS) * dt;
  tk.w += (tq / INERTIA) * dt;
  tk.w *= 1 - 0.7 * dt;
  tk.x += tk.vx * dt;
  tk.y += tk.vy * dt;
  tk.a += tk.w * dt;

  if (tk.x < 6) { tk.x = 6; tk.vx = Math.max(0, tk.vx); }

  // fin de partie
  const c = Math.cos(tk.a), s = Math.sin(tk.a);
  for (const q of CRASH_PTS) {
    const px = tk.x + q.x * c - q.y * s, py = tk.y + q.x * s + q.y * c;
    if (py < groundAt(level, px) + 0.02) { tk.status = 'dead'; tk.reason = 'flipped'; return; }
  }
  if (tk.y < -5) { tk.status = 'dead'; tk.reason = 'fell'; return; }
  if (tk.x >= level.finishX) { tk.status = 'won'; }
}
