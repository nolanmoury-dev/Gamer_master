// Snake — damier vert, serpent bleu, pommes rouges.
const COLS = 20, ROWS = 12, CELL = 48;
const W = COLS * CELL, H = ROWS * CELL;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function mount(screen, ctx) {
  const tr = ctx.tr;
  screen.style.aspectRatio = W + ' / ' + H;
  screen.style.background = '#A8D857';
  screen.innerHTML = `
    <canvas width="${W}" height="${H}" aria-label="Snake"></canvas>
    <div class="hud">
      <div class="grp"><div class="chipw" id="sn-score"></div><div class="chipw" id="sn-best" style="font-weight:500;color:#43506B"></div></div>
      <button class="chipw pausebtn" id="sn-pause" aria-label="${tr('pause')}">II</button>
    </div>
    <div class="dpad" aria-hidden="true">
      <button class="u" data-d="up">▲</button><button class="l" data-d="left">◀</button>
      <button class="d" data-d="down">▼</button><button class="r" data-d="right">▶</button>
    </div>
    <div class="overlay" id="sn-overlay"></div>`;
  const cv = screen.querySelector('canvas');
  const g = cv.getContext('2d');
  const elScore = screen.querySelector('#sn-score');
  const elBest = screen.querySelector('#sn-best');
  const elOver = screen.querySelector('#sn-overlay');
  const btnPause = screen.querySelector('#sn-pause');

  let best = ctx.best;
  let snake, prev, dir, queue, apples, score, state, tickMs, last, acc, raf, alive = true;

  const bestText = () => best ? `${tr('record')} : ${best.pseudo}, ${best.score}` : '';

  function reset() {
    const y = Math.floor(ROWS / 2);
    snake = [{ x: 5, y }, { x: 4, y }, { x: 3, y }, { x: 2, y }];
    prev = snake.map((s) => ({ ...s }));
    dir = 'right'; queue = []; apples = []; score = 0; tickMs = 140; acc = 0;
    while (apples.length < 3) addApple();
    updateHud();
  }
  function free(x, y) {
    return !snake.some((s) => s.x === x && s.y === y) && !apples.some((a) => a.x === x && a.y === y);
  }
  function addApple() {
    for (let i = 0; i < 200; i++) {
      const x = Math.floor(Math.random() * COLS), y = 1 + Math.floor(Math.random() * (ROWS - 1));
      if (free(x, y)) { apples.push({ x, y }); return; }
    }
  }
  function updateHud() {
    elScore.textContent = `${tr('score')} : ${score}`;
    elBest.textContent = bestText();
  }
  function showOverlay(html) { elOver.innerHTML = html; elOver.style.display = 'flex'; }
  function hideOverlay() { elOver.style.display = 'none'; elOver.innerHTML = ''; }

  function showStart() {
    state = 'ready';
    showOverlay(`<h2>Snake</h2><p>${tr('start')}</p><div class="actions"><button class="btn green big" id="sn-go">${tr('restart') === 'Rejouer' ? 'Jouer' : 'Play'}</button></div>`);
    elOver.querySelector('#sn-go').onclick = start;
  }
  function start() {
    reset(); hideOverlay(); state = 'running'; last = performance.now();
  }
  function pause() {
    if (state === 'running') {
      state = 'paused';
      showOverlay(`<h2>${tr('pause')}</h2><div class="actions"><button class="btn green big" id="sn-res">${tr('resume')}</button></div>`);
      elOver.querySelector('#sn-res').onclick = resume;
    } else if (state === 'paused') resume();
  }
  function resume() { hideOverlay(); state = 'running'; last = performance.now(); }

  async function gameOver() {
    state = 'over';
    const final = score;
    const prevBest = best ? best.score : 0;
    showOverlay(`<h2>${tr('gameover')}</h2><p>${tr('score')} : ${final}</p><div class="actions"><button class="btn green big" id="sn-again">${tr('restart')}</button></div>`);
    elOver.querySelector('#sn-again').onclick = start;
    if (final > 0) {
      const b = await ctx.submit(final);
      if (!alive) return;
      if (b) best = b;
      updateHud();
      if (final > prevBest && state === 'over') {
        const h = elOver.querySelector('h2'); if (h) h.textContent = tr('newrecord');
      }
    }
  }

  function turn(d) {
    const last = queue.length ? queue[queue.length - 1] : dir;
    const [lx, ly] = DIRS[last], [nx, ny] = DIRS[d];
    if (lx + nx === 0 && ly + ny === 0) return; // pas de demi-tour
    if (d === last) return;
    if (queue.length < 2) queue.push(d);
  }

  function tick() {
    if (queue.length) dir = queue.shift();
    prev = snake.map((s) => ({ ...s }));
    const [dx, dy] = DIRS[dir];
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS) return gameOver();
    const eating = apples.findIndex((a) => a.x === head.x && a.y === head.y);
    const body = eating >= 0 ? snake : snake.slice(0, -1);
    if (body.some((s) => s.x === head.x && s.y === head.y)) return gameOver();
    snake.unshift(head);
    if (eating >= 0) {
      apples.splice(eating, 1); addApple();
      score++; tickMs = Math.max(80, 140 - Math.floor(score / 4) * 6);
      prev.push({ ...prev[prev.length - 1] });
      updateHud();
    } else {
      snake.pop();
    }
  }

  /* ---------- dessin ---------- */
  function drawBoard() {
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      g.fillStyle = (x + y) % 2 ? '#9CCF4D' : '#A8D857';
      g.fillRect(x * CELL, y * CELL, CELL, CELL);
    }
  }
  function drawApple(a) {
    const cx = a.x * CELL + CELL / 2, cy = a.y * CELL + CELL / 2 + 2;
    g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(cx, cy + 14, 14, 5, 0, 0, 7); g.fill();
    g.fillStyle = '#E02424'; g.beginPath(); g.arc(cx - 5, cy, 12, 0, 7); g.arc(cx + 5, cy, 12, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(cx - 6, cy - 5, 4, 0, 7); g.fill();
    g.strokeStyle = '#6B3F1D'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy - 9); g.lineTo(cx + 2, cy - 17); g.stroke();
    g.fillStyle = '#166534'; g.beginPath(); g.ellipse(cx + 8, cy - 15, 7, 3.5, -0.5, 0, 7); g.fill();
  }
  function lerpPts(alpha) {
    return snake.map((s, i) => {
      const p = prev[i] || s;
      return { x: (p.x + (s.x - p.x) * alpha) * CELL + CELL / 2, y: (p.y + (s.y - p.y) * alpha) * CELL + CELL / 2 };
    });
  }
  function drawSnake(alpha) {
    const pts = lerpPts(alpha);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = CELL * 0.8;
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y + 4) : g.moveTo(p.x, p.y + 4))); g.stroke();
    g.strokeStyle = '#1E40AF'; g.lineWidth = CELL * 0.8;
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke();
    g.strokeStyle = '#3B6FE8'; g.lineWidth = CELL * 0.34;
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y - 4) : g.moveTo(p.x, p.y - 4))); g.stroke();
    // tête
    const h = pts[0];
    const [dx, dy] = DIRS[dir];
    g.fillStyle = '#2563EB'; g.beginPath(); g.arc(h.x, h.y, CELL * 0.42, 0, 7); g.fill();
    const px = -dy, py = dx;
    for (const s of [-1, 1]) {
      const ex = h.x + dx * 8 + px * s * 9, ey = h.y + dy * 8 + py * s * 9;
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 7, 0, 7); g.fill();
      g.fillStyle = '#0F1B33'; g.beginPath(); g.arc(ex + dx * 2.5, ey + dy * 2.5, 3.5, 0, 7); g.fill();
    }
  }
  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    let alpha = 1;
    if (state === 'running') {
      acc += now - last; last = now;
      while (acc >= tickMs && state === 'running') { acc -= tickMs; tick(); }
      alpha = Math.min(1, acc / tickMs);
    }
    drawBoard();
    apples.forEach(drawApple);
    if (snake) drawSnake(state === 'running' ? alpha : 1);
  }

  /* ---------- commandes ---------- */
  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', z: 'up', q: 'left', W: 'up', S: 'down', A: 'left', D: 'right', Z: 'up', Q: 'left' };
  function onKey(e) {
    if (e.key === ' ' || e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      e.preventDefault();
      if (state === 'ready') start(); else if (state === 'over') start(); else pause();
      return;
    }
    const d = KEYS[e.key];
    if (!d) return;
    e.preventDefault();
    if (state === 'ready') { start(); }
    if (state === 'running') turn(d);
  }
  window.addEventListener('keydown', onKey);
  btnPause.onclick = pause;
  screen.querySelectorAll('.dpad button').forEach((b) => {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'ready') start(); if (state === 'running') turn(b.dataset.d); });
  });
  let sx = 0, sy = 0, touching = false;
  const onTS = (e) => { const t0 = e.touches[0]; sx = t0.clientX; sy = t0.clientY; touching = true; };
  const onTM = (e) => {
    if (!touching) return;
    const t0 = e.touches[0], dx = t0.clientX - sx, dy = t0.clientY - sy;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    touching = false;
    if (state === 'ready') start();
    if (state === 'running') turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  };
  screen.addEventListener('touchstart', onTS, { passive: true });
  screen.addEventListener('touchmove', onTM, { passive: true });

  reset();
  showStart();
  raf = requestAnimationFrame(frame);

  return {
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    },
  };
}
