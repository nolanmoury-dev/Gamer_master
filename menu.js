// Gamer Master – menu (bas sur téléphone, gauche sur ordinateur)
// Pages : Jeux · Vos créations · Profil · Opérateur
// Fonctionne seul : il repère la session du joueur en écoutant les appels /api du site.
// À charger AVANT app.js dans index.html.

const TOKEN_RE = /^[a-f0-9]{64}$/;
const origFetch = window.fetch.bind(window);
let token = null;
let me = null;          // profil du joueur connecté
let current = 'games';  // page affichée
let pending = 0;        // envois en attente (opérateur)

/* ---------- textes ---------- */
const TXT = {
  fr: {
    games: 'Jeux', crea: 'Vos créations', profile: 'Profil', op: 'Opérateur',
    gameNames: { snake: 'Snake', monster: 'Camion 3D' },
    creaSub: 'Programmes, pages et sites créés par la communauté.',
    noCrea: 'Aucune création publique pour le moment.',
    by: 'par', run: '▶ Exécuter', open: 'Ouvrir ↗', close: 'Fermer',
    types: { python: 'Python', html: 'Page HTML', site: 'Site' },
    warn: 'Création de joueur, exécutée dans une zone isolée du site.',
    pGames: 'Mes jeux', pClicks: 'Mes clics', pBest: 'Mes meilleurs scores',
    played: 'parties', last: 'dernier jeu', noClicks: 'Aucun clic pour le moment.', noScore: 'Pas encore de score',
    clicksUnit: 'clic(s)',
    send: 'Envoyer une création', sendSub: "L'opérateur la regarde et peut la rendre publique dans « Vos créations », avec ton pseudo.",
    type: 'Type', name: 'Nom', desc: 'Description courte', code: 'Code', url: 'Lien du site', file: 'Charger un fichier (.py, .html)',
    submit: 'Envoyer', sent: 'Envoyé ! En attente de validation.',
    mine: 'Mes envois', noMine: "Tu n'as rien envoyé pour le moment.",
    st: { pending: 'En attente', accepted: 'Public', rejected: 'Refusé' },
    del: 'Supprimer', confirmDel: 'Supprimer ?',
    opTitle: 'Espace opérateur – créations', toCheck: 'À valider', noPending: 'Rien à valider.',
    seeCode: 'Voir le code', test: '▶ Tester', accept: 'Accepter', reject: 'Refuser', rejectNote: 'Raison du refus (facultatif)',
    newPy: 'Créer un programme Python', publish: 'Publier', published: 'Publié', remove: 'Retirer', official: 'Opérateur',
    loading: 'Chargement…', err: 'Erreur',
  },
  en: {
    games: 'Games', crea: 'Creations', profile: 'Profile', op: 'Operator',
    gameNames: { snake: 'Snake', monster: '3D Truck' },
    creaSub: 'Programs, pages and sites made by the community.',
    noCrea: 'No public creation yet.',
    by: 'by', run: '▶ Run', open: 'Open ↗', close: 'Close',
    types: { python: 'Python', html: 'HTML page', site: 'Site' },
    warn: "Player creation, run in an isolated area of the site.",
    pGames: 'My games', pClicks: 'My clicks', pBest: 'My best scores',
    played: 'plays', last: 'last game', noClicks: 'No clicks yet.', noScore: 'No score yet',
    clicksUnit: 'click(s)',
    send: 'Submit a creation', sendSub: 'The operator reviews it and can make it public in “Creations”, with your name.',
    type: 'Type', name: 'Name', desc: 'Short description', code: 'Code', url: 'Site link', file: 'Load a file (.py, .html)',
    submit: 'Submit', sent: 'Sent! Waiting for review.',
    mine: 'My submissions', noMine: "You haven't submitted anything yet.",
    st: { pending: 'Pending', accepted: 'Public', rejected: 'Rejected' },
    del: 'Delete', confirmDel: 'Delete?',
    opTitle: 'Operator area – creations', toCheck: 'To review', noPending: 'Nothing to review.',
    seeCode: 'View code', test: '▶ Test', accept: 'Accept', reject: 'Reject', rejectNote: 'Reason (optional)',
    newPy: 'Create a Python program', publish: 'Publish', published: 'Published', remove: 'Remove', official: 'Operator',
    loading: 'Loading…', err: 'Error',
  },
};
const t = () => TXT[me && me.lang === 'en' ? 'en' : 'fr'];

/* ---------- petit utilitaire DOM (tout en textContent : pas d'injection) ---------- */
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [key, v] of Object.entries(props || {})) {
    if (v === false || v == null) continue;
    if (key === 'class') e.className = v;
    else if (key.startsWith('on')) e.addEventListener(key.slice(2), v);
    else if (key === 'value') e.value = v;
    else e.setAttribute(key, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}
const fmtDate = (iso) => { try { return new Date(iso).toLocaleDateString(me && me.lang === 'en' ? 'en-GB' : 'fr-FR'); } catch (e) { return ''; } };

/* ---------- API ---------- */
async function api(a, body) {
  const r = await origFetch('/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify({ a, ...(body || {}) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.ok === false) {
    const e = new Error(j.message || j.error || 'Erreur');
    e.status = r.status; e.code = j.error; throw e;
  }
  return j;
}

/* ---------- repérer la session du site (sans toucher à app.js) ---------- */
window.fetch = function (input, init) {
  let a = '';
  try {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/\/api(\?|$)/.test(url)) {
      const hd = (init && init.headers) || (input && input.headers);
      let auth = '';
      if (hd) auth = typeof hd.get === 'function' ? hd.get('Authorization') : hd.Authorization || hd.authorization || '';
      if (auth && auth.startsWith('Bearer ') && TOKEN_RE.test(auth.slice(7)) && auth.slice(7) !== token) { token = auth.slice(7); setTimeout(refresh, 0); }
      if (init && typeof init.body === 'string') { try { a = JSON.parse(init.body).a || ''; } catch (e) {} }
    }
  } catch (e) {}
  const p = origFetch(input, init);
  if (a === 'logout') { token = null; me = null; setTimeout(render, 0); }
  if (a === 'login' || a === 'signup' || a === 'oplogin') {
    p.then((r) => r.clone().json()).then((j) => { if (j && TOKEN_RE.test(j.token || '')) { token = j.token; refresh(); } }).catch(() => {});
  }
  return p;
};
function scanStorage() {
  for (const st of [localStorage, sessionStorage]) {
    try {
      for (let i = 0; i < st.length; i++) {
        const m = String(st.getItem(st.key(i)) || '').match(/[a-f0-9]{64}/);
        if (m && TOKEN_RE.test(m[0])) return m[0];
      }
    } catch (e) {}
  }
  return null;
}

/* ---------- squelette : barre + panneau + fenêtre d'exécution ---------- */
const nav = h('nav', { id: 'gm-nav', hidden: true, 'aria-label': 'Menu' });
const panel = h('section', { id: 'gm-panel', hidden: true });
const modal = h('div', { id: 'gm-modal', hidden: true });

function navItems() {
  const L = t();
  const items = [['games', '🎮', L.games], ['crea', '✨', L.crea], ['profile', '👤', L.profile]];
  if (me && me.role === 'operator') items.push(['op', '🛠️', L.op]);
  return items;
}
function renderNav() {
  nav.replaceChildren(
    h('div', { class: 'gm-brand' }, 'Gamer Master'),
    ...navItems().map(([id, ic, label]) =>
      h('button', { type: 'button', class: id === current ? 'on' : '', onclick: () => go(id), 'aria-current': id === current ? 'page' : false },
        h('span', { class: 'gm-ic' }, ic), h('span', {}, label),
        id === 'op' && pending > 0 ? h('span', { class: 'gm-badge' }, pending) : null)));
}
function go(id) {
  current = id;
  renderNav();
  if (id === 'games') { panel.hidden = true; return; }
  panel.hidden = false;
  panel.scrollTop = 0;
  panel.replaceChildren(h('div', { class: 'gm-wrap' }, h('p', { class: 'gm-mut' }, t().loading)));
  (id === 'crea' ? pageCrea : id === 'profile' ? pageProfile : pageOp)().catch((e) => {
    panel.replaceChildren(h('div', { class: 'gm-wrap' }, h('p', { class: 'gm-msg ko' }, e.message)));
  });
}
function render() {
  const usable = me && !(me.banned_until && new Date(me.banned_until) > new Date()) && !(me.maintenance && me.role !== 'operator');
  if (!usable) {
    nav.hidden = true; panel.hidden = true; modal.hidden = true;
    document.body.classList.remove('gm-has-menu');
    return;
  }
  nav.hidden = false;
  document.body.classList.add('gm-has-menu');
  if (current === 'op' && me.role !== 'operator') current = 'games';
  renderNav();
}
async function refresh() {
  if (!token) { me = null; return render(); }
  try {
    const r = await api('me');
    me = { ...r.profile, maintenance: !!r.maintenance };
    render();
    if (me.role === 'operator') countPending();
  } catch (e) {
    if (e.status === 401) { token = null; me = null; }
    render();
  }
}
async function countPending() {
  try {
    const r = await api('opsubs');
    pending = r.subs.filter((s) => s.status === 'pending').length;
    renderNav();
  } catch (e) {}
}

/* ---------- exécution isolée (iframe sans accès au site ni à la session) ---------- */
function runnerDoc(type, code) {
  if (type === 'html') return code;
  const safe = JSON.stringify(code).replace(/</g, '\\u003c');
  return '<!doctype html><meta charset="utf-8"><style>body{font:14px/1.5 ui-monospace,Menlo,Consolas,monospace;margin:12px;background:#0b1020;color:#e5e7eb}div{white-space:pre-wrap}.err{color:#fca5a5}</style>' +
    '<div id="o">Chargement de Python…</div>' +
    '<script src="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js"><\/script>' +
    '<script>(async()=>{const o=document.getElementById("o");const add=(s,c)=>{const d=document.createElement("div");if(c)d.className=c;d.textContent=s;o.append(d)};' +
    'try{const py=await loadPyodide();o.textContent="";py.setStdout({batched:s=>add(s)});py.setStderr({batched:s=>add(s,"err")});await py.runPythonAsync(' + safe + ')}catch(e){add(String(e),"err")}})()<\/script>';
}
function showRunner(title, creator, type, code) {
  const L = t();
  const frame = h('iframe', { title, sandbox: type === 'html' ? 'allow-scripts allow-forms allow-modals' : 'allow-scripts' });
  frame.srcdoc = runnerDoc(type, code);
  const stop = () => { modal.hidden = true; modal.replaceChildren(); };
  modal.replaceChildren(h('div', { class: 'gm-box', role: 'dialog', 'aria-label': title },
    h('div', { class: 'gm-head' },
      h('div', { class: 'gm-grow' }, h('div', { class: 'gm-title' }, title), creator ? h('div', { class: 'gm-mut' }, L.by + ' ' + creator) : null),
      h('button', { type: 'button', class: 'gm-btn', onclick: stop }, L.close)),
    h('div', { class: 'gm-warn' }, L.warn),
    frame));
  modal.hidden = false;
}
modal.addEventListener('click', (e) => { if (e.target === modal) { modal.hidden = true; modal.replaceChildren(); } });

async function openCreation(c, btn) {
  if (c.type === 'site') { window.open(c.url, '_blank', 'noopener,noreferrer'); return; }
  if (btn) btn.disabled = true;
  try {
    const r = await api('creation', { id: c.id });
    showRunner(c.name, c.creator, c.type, r.code);
  } finally { if (btn) btn.disabled = false; }
}

/* ---------- page : Vos créations ---------- */
async function pageCrea() {
  const L = t();
  const { creations } = await api('creations');
  panel.replaceChildren(h('div', { class: 'gm-wrap' },
    h('h2', {}, L.crea), h('p', { class: 'gm-sub' }, L.creaSub),
    creations.length ? creations.map((c) => {
      const btn = h('button', { type: 'button', class: 'gm-btn pri' }, c.type === 'site' ? L.open : L.run);
      btn.addEventListener('click', () => openCreation(c, btn).catch((e) => alert(e.message)));
      return h('div', { class: 'gm-card' }, h('div', { class: 'gm-row' },
        h('div', { class: 'gm-grow' },
          h('div', { class: 'gm-title' }, c.name, ' ', h('span', { class: 'gm-tag' }, L.types[c.type] || c.type)),
          h('div', { class: 'gm-mut' }, L.by + ' ' + c.creator + (c.official ? ' · ' + L.official : '')),
          c.description ? h('div', {}, c.description) : null),
        btn));
    }) : h('p', { class: 'gm-empty' }, L.noCrea)));
}

/* ---------- page : Profil ---------- */
async function pageProfile() {
  const L = t();
  const [prof, mine] = await Promise.all([api('myprofile'), api('mysubs')]);
  const gname = (g) => L.gameNames[g] || g;

  // formulaire d'envoi
  const type = h('select', {}, ['python', 'html', 'site'].map((v) => h('option', { value: v }, L.types[v])));
  const name = h('input', { type: 'text', maxlength: 60 });
  const desc = h('input', { type: 'text', maxlength: 160 });
  const url = h('input', { type: 'url', placeholder: 'https://' });
  const code = h('textarea', { spellcheck: 'false' });
  const file = h('input', { type: 'file', accept: '.py,.html,.htm,text/html,text/x-python' });
  const msg = h('div', { class: 'gm-msg' });
  const codeBox = h('div', {}, h('label', {}, L.file), file, h('label', {}, L.code), code);
  const urlBox = h('div', { hidden: true }, h('label', {}, L.url), url);
  type.addEventListener('change', () => { const s = type.value === 'site'; codeBox.hidden = s; urlBox.hidden = !s; });
  file.addEventListener('change', () => {
    const f = file.files && file.files[0];
    if (!f) return;
    if (f.size > 100000) { msg.className = 'gm-msg ko'; msg.textContent = '100 Ko max.'; return; }
    const rd = new FileReader();
    rd.onload = () => {
      code.value = String(rd.result || '');
      type.value = /\.py$/i.test(f.name) ? 'python' : 'html';
      type.dispatchEvent(new Event('change'));
      if (!name.value) name.value = f.name.replace(/\.[^.]+$/, '');
    };
    rd.readAsText(f);
  });
  const send = h('button', { type: 'button', class: 'gm-btn pri' }, L.submit);
  send.addEventListener('click', async () => {
    send.disabled = true; msg.className = 'gm-msg'; msg.textContent = '';
    try {
      await api('submitcreation', { type: type.value, name: name.value, description: desc.value, url: url.value, code: code.value });
      msg.className = 'gm-msg ok'; msg.textContent = L.sent;
      setTimeout(() => { if (current === 'profile') go('profile'); }, 900);
    } catch (e) { msg.className = 'gm-msg ko'; msg.textContent = e.message; send.disabled = false; }
  });

  const mineList = mine.subs.length ? mine.subs.map((s) => {
    const cls = s.status === 'accepted' ? 'ok' : s.status === 'rejected' ? 'ko' : 'wait';
    const del = h('button', { type: 'button', class: 'gm-btn ko' }, L.del);
    del.addEventListener('click', async () => { if (!confirm(L.confirmDel)) return; try { await api('delmysub', { id: s.id }); go('profile'); } catch (e) { alert(e.message); } });
    return h('div', { class: 'gm-card' }, h('div', { class: 'gm-row' },
      h('div', { class: 'gm-grow' },
        h('div', { class: 'gm-title' }, s.name, ' ', h('span', { class: 'gm-tag' }, L.types[s.type] || s.type), ' ', h('span', { class: 'gm-tag ' + cls }, L.st[s.status] || s.status)),
        h('div', { class: 'gm-mut' }, fmtDate(s.created_at) + (s.note ? ' · ' + s.note : ''))),
      del));
  }) : h('p', { class: 'gm-empty' }, L.noMine);

  panel.replaceChildren(h('div', { class: 'gm-wrap' },
    h('h2', {}, '👤 ' + me.pseudo),

    h('h3', {}, '🎮 ' + L.pGames),
    prof.games.map((g) => h('div', { class: 'gm-card gm-row' },
      h('div', { class: 'gm-grow' }, h('div', { class: 'gm-title' }, gname(g.game)), g.last ? h('div', { class: 'gm-mut' }, L.last) : null),
      h('div', { class: 'gm-stat' }, g.played + ' ', h('span', { class: 'gm-mut' }, L.played)))),

    h('h3', {}, '🖱️ ' + L.pClicks),
    prof.clicks.length ? prof.clicks.map((c) => h('div', { class: 'gm-card gm-row' },
      h('div', { class: 'gm-grow gm-title' }, c.name), h('div', { class: 'gm-mut' }, c.count + ' ' + L.clicksUnit))) : h('p', { class: 'gm-empty' }, L.noClicks),

    h('h3', {}, '🏆 ' + L.pBest),
    prof.games.map((g) => h('div', { class: 'gm-card gm-row' },
      h('div', { class: 'gm-grow gm-title' }, gname(g.game)),
      h('div', { class: 'gm-stat' }, g.best == null ? h('span', { class: 'gm-mut' }, L.noScore) : String(g.best)))),

    h('h3', {}, '📤 ' + L.send), h('p', { class: 'gm-sub' }, L.sendSub),
    h('div', { class: 'gm-card' },
      h('label', {}, L.type), type, h('label', {}, L.name), name, h('label', {}, L.desc), desc,
      codeBox, urlBox, h('div', { style: 'margin-top:14px' }, send), msg),

    h('h3', {}, '📁 ' + L.mine), mineList));
}

/* ---------- page : Opérateur (créations) ---------- */
async function pageOp() {
  const L = t();
  const { subs } = await api('opsubs');
  pending = subs.filter((s) => s.status === 'pending').length;
  renderNav();
  const act = (fn) => async () => { try { await fn(); go('op'); } catch (e) { alert(e.message); } };

  const codeView = (s) => {
    const pre = h('pre', {}, L.loading);
    const d = h('details', {}, h('summary', {}, L.seeCode), pre);
    let done = false;
    d.addEventListener('toggle', async () => {
      if (!d.open || done) return; done = true;
      try { pre.textContent = (await api('creation', { id: s.id })).code; } catch (e) { pre.textContent = e.message; }
    });
    return d;
  };
  const card = (s, actions) => h('div', { class: 'gm-card' },
    h('div', { class: 'gm-title' }, s.name, ' ', h('span', { class: 'gm-tag' }, L.types[s.type] || s.type), ' ',
      h('span', { class: 'gm-tag ' + (s.status === 'accepted' ? 'ok' : s.status === 'rejected' ? 'ko' : 'wait') }, L.st[s.status])),
    h('div', { class: 'gm-mut' }, L.by + ' ' + s.creator + ' · ' + fmtDate(s.created_at)),
    s.description ? h('div', {}, s.description) : null,
    s.type === 'site' ? h('div', { class: 'gm-mut' }, s.url) : codeView(s),
    h('div', { class: 'gm-row', style: 'margin-top:10px' }, actions));
  const testBtn = (s) => {
    const b = h('button', { type: 'button', class: 'gm-btn' }, s.type === 'site' ? L.open : L.test);
    b.addEventListener('click', () => openCreation(s, b).catch((e) => alert(e.message)));
    return b;
  };

  const toCheck = subs.filter((s) => s.status === 'pending');
  const live = subs.filter((s) => s.status === 'accepted');

  // créer un programme Python
  const name = h('input', { type: 'text', maxlength: 60 });
  const desc = h('input', { type: 'text', maxlength: 160 });
  const code = h('textarea', { spellcheck: 'false', placeholder: 'print("Salut Gamer Master !")' });
  const msg = h('div', { class: 'gm-msg' });
  const test = h('button', { type: 'button', class: 'gm-btn' }, L.test);
  test.addEventListener('click', () => { if (code.value.trim()) showRunner(name.value || 'Test', me.pseudo, 'python', code.value); });
  const pub = h('button', { type: 'button', class: 'gm-btn pri' }, L.publish);
  pub.addEventListener('click', async () => {
    pub.disabled = true; msg.className = 'gm-msg'; msg.textContent = '';
    try { await api('addpython', { name: name.value, description: desc.value, code: code.value }); msg.className = 'gm-msg ok'; msg.textContent = L.published; setTimeout(() => go('op'), 700); }
    catch (e) { msg.className = 'gm-msg ko'; msg.textContent = e.message; pub.disabled = false; }
  });

  panel.replaceChildren(h('div', { class: 'gm-wrap' },
    h('h2', {}, '🛠️ ' + L.opTitle),

    h('h3', {}, L.toCheck + (toCheck.length ? ' (' + toCheck.length + ')' : '')),
    toCheck.length ? toCheck.map((s) => card(s, [
      testBtn(s),
      h('button', { type: 'button', class: 'gm-btn ok', onclick: act(() => api('acceptsub', { id: s.id })) }, L.accept),
      h('button', { type: 'button', class: 'gm-btn ko', onclick: act(() => api('rejectsub', { id: s.id, note: prompt(L.rejectNote) || '' })) }, L.reject),
    ])) : h('p', { class: 'gm-empty' }, L.noPending),

    h('h3', {}, '🐍 ' + L.newPy),
    h('div', { class: 'gm-card' }, h('label', {}, L.name), name, h('label', {}, L.desc), desc, h('label', {}, L.code), code,
      h('div', { class: 'gm-row', style: 'margin-top:14px' }, test, pub), msg),

    h('h3', {}, '✨ ' + L.crea + ' (' + live.length + ')'),
    live.length ? live.map((s) => card(s, [
      testBtn(s),
      h('button', { type: 'button', class: 'gm-btn ko', onclick: act(async () => { if (confirm(L.confirmDel)) await api('delsub', { id: s.id }); }) }, L.remove),
    ])) : h('p', { class: 'gm-empty' }, L.noCrea)));
}

/* ---------- démarrage ---------- */
document.body.append(nav, panel, modal);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) { modal.hidden = true; modal.replaceChildren(); } });
token = scanStorage();
refresh();
// si la session apparaît plus tard (connexion), on la récupère ; on rafraîchit aussi les envois en attente
setInterval(() => {
  if (!token) { const tk = scanStorage(); if (tk) { token = tk; refresh(); } }
  else if (me && me.role === 'operator' && current !== 'op') countPending();
}, 30000);
window.addEventListener('storage', () => { if (!token) { token = scanStorage(); if (token) refresh(); } });
