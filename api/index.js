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
    by: 'par', run: '▶ Exécuter', dl: '⬇ Télécharger', open: 'Ouvrir ↗', close: 'Fermer',
    types: { python: 'Python', html: 'Page HTML', site: 'Site' },
    warn: 'Page de joueur, exécutée dans une zone isolée du site.',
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
    tabs: { crea: 'Créations', sites: 'Sites & pages', tips: 'Astuces', players: 'Joueurs', settings: 'Réglages' },
    maint: 'Mode maintenance', maintOn: 'ACTIVÉ – le site est fermé aux joueurs', maintOff: 'désactivé', turnOn: 'Activer', turnOff: 'Désactiver',
    lastClicks: 'Derniers clics', noClick: 'Aucun clic.', up: 'répond', down: 'ne répond pas',
    addSite: 'Ajouter un site', addPage: 'Ajouter une page web (fichiers)', files: 'Fichiers (index.html, css, js, images…)', add: 'Ajouter',
    avail: 'Disponible', unavail: 'Indisponible', noLinks: 'Aucun site ni page.', kindPage: 'Page', kindSite: 'Site',
    addTip: 'Créer une astuce', tipTitle: 'Titre', tipBody: 'Astuce', tipCode: 'Code (facultatif)', tipLang: 'Langage (HTML, Python…)',
    noTips: 'Aucune astuce.', on: 'active', off: 'désactivée',
    players: 'Joueurs', ban: 'Bannir', unban: 'Débannir', banHours: 'Durée du bannissement en heures ?', banReason: 'Raison (facultatif)',
    banned: 'Banni jusqu\'au', noPlayers: 'Aucun joueur.', roleOp: 'opérateur',
  },
  en: {
    games: 'Games', crea: 'Creations', profile: 'Profile', op: 'Operator',
    gameNames: { snake: 'Snake', monster: '3D Truck' },
    creaSub: 'Programs, pages and sites made by the community.',
    noCrea: 'No public creation yet.',
    by: 'by', run: '▶ Run', dl: '⬇ Download', open: 'Open ↗', close: 'Close',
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
const t = () => (me && me.lang === 'en' ? { ...TXT.fr, ...TXT.en } : TXT.fr);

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
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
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
    sweepOldOp();
    return;
  }
  nav.hidden = false;
  document.body.classList.add('gm-has-menu');
  sweepOldOp();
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
function runnerDoc(type, code) { return code; } // pages HTML uniquement (Python = téléchargement)
function showRunner(title, creator, type, code) {
  const L = t();
  const frame = h('iframe', { title, sandbox: 'allow-scripts allow-forms allow-modals' });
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

function downloadPy(name, code) {
  const file = (String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'programme') + '.py';
  const a = h('a', { href: URL.createObjectURL(new Blob([code], { type: 'text/x-python;charset=utf-8' })), download: file });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function openCreation(c, btn) {
  if (c.type === 'site') { window.open(c.url, '_blank', 'noopener,noreferrer'); return; }
  if (btn) btn.disabled = true;
  try {
    const r = await api('creation', { id: c.id });
    if (c.type === 'python') downloadPy(c.name, r.code);
    else showRunner(c.name, c.creator, c.type, r.code);
  } finally { if (btn) btn.disabled = false; }
}

/* ---------- page : Vos créations ---------- */
async function pageCrea() {
  const L = t();
  const { creations } = await api('creations');
  panel.replaceChildren(h('div', { class: 'gm-wrap' },
    h('h2', {}, L.crea), h('p', { class: 'gm-sub' }, L.creaSub),
    creations.length ? creations.map((c) => {
      const btn = h('button', { type: 'button', class: 'gm-btn pri' }, c.type === 'site' ? L.open : c.type === 'python' ? L.dl : L.run);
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

/* ---------- page : Opérateur (tout l'espace opérateur) ---------- */
let opTab = 'crea';
const toB64 = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(new Error('Lecture impossible : ' + f.name)); r.readAsDataURL(f); });
async function uploadFiles(id, files) { for (const f of files) await api('putfile', { id, path: f.name, b64: await toB64(f) }); }
const opAct = (fn) => async () => { try { await fn(); go('op'); } catch (e) { alert(e.message); } };
const field = (label, el) => [h('label', {}, label), el];

async function pageOp() {
  const L = t();
  const tabs = h('div', { class: 'gm-tabs' }, Object.entries(L.tabs).map(([id, label]) =>
    h('button', { type: 'button', class: 'gm-btn' + (id === opTab ? ' pri' : ''), onclick: () => { opTab = id; go('op'); } },
      label, id === 'crea' && pending > 0 ? ' (' + pending + ')' : '')));
  const body = await ({ crea: opCrea, sites: opSites, tips: opTips, players: opPlayers, settings: opSettings }[opTab] || opCrea)(L);
  panel.replaceChildren(h('div', { class: 'gm-wrap' }, h('h2', {}, '🛠️ ' + L.op), tabs, body));
}

async function opCrea(L) {
  const { subs } = await api('opsubs');
  pending = subs.filter((s) => s.status === 'pending').length;
  renderNav();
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
    const b = h('button', { type: 'button', class: 'gm-btn' }, s.type === 'site' ? L.open : s.type === 'python' ? L.dl : L.test);
    b.addEventListener('click', () => openCreation(s, b).catch((e) => alert(e.message)));
    return b;
  };
  const toCheck = subs.filter((s) => s.status === 'pending');
  const live = subs.filter((s) => s.status === 'accepted');

  const name = h('input', { type: 'text', maxlength: 60 });
  const desc = h('input', { type: 'text', maxlength: 160 });
  const code = h('textarea', { spellcheck: 'false', placeholder: 'print("Salut Gamer Master !")' });
  const msg = h('div', { class: 'gm-msg' });
  const pub = h('button', { type: 'button', class: 'gm-btn pri' }, L.publish);
  pub.addEventListener('click', async () => {
    pub.disabled = true; msg.className = 'gm-msg'; msg.textContent = '';
    try { await api('addpython', { name: name.value, description: desc.value, code: code.value }); msg.className = 'gm-msg ok'; msg.textContent = L.published; setTimeout(() => go('op'), 700); }
    catch (e) { msg.className = 'gm-msg ko'; msg.textContent = e.message; pub.disabled = false; }
  });

  return [
    h('h3', {}, L.toCheck + (toCheck.length ? ' (' + toCheck.length + ')' : '')),
    toCheck.length ? toCheck.map((s) => card(s, [
      testBtn(s),
      h('button', { type: 'button', class: 'gm-btn ok', onclick: opAct(() => api('acceptsub', { id: s.id })) }, L.accept),
      h('button', { type: 'button', class: 'gm-btn ko', onclick: opAct(() => api('rejectsub', { id: s.id, note: prompt(L.rejectNote) || '' })) }, L.reject),
    ])) : h('p', { class: 'gm-empty' }, L.noPending),
    h('h3', {}, '🐍 ' + L.newPy),
    h('div', { class: 'gm-card' }, field(L.name, name), field(L.desc, desc), field(L.code, code),
      h('div', { class: 'gm-row', style: 'margin-top:14px' }, pub), msg),
    h('h3', {}, '✨ ' + L.crea + ' (' + live.length + ')'),
    live.length ? live.map((s) => card(s, [
      testBtn(s),
      h('button', { type: 'button', class: 'gm-btn ko', onclick: opAct(async () => { if (confirm(L.confirmDel)) await api('delsub', { id: s.id }); }) }, L.remove),
    ])) : h('p', { class: 'gm-empty' }, L.noCrea),
  ];
}

async function opSites(L) {
  const { links } = await api('opdata');
  // ajouter un site
  const sName = h('input', { type: 'text', maxlength: 60 });
  const sDesc = h('input', { type: 'text', maxlength: 160 });
  const sUrl = h('input', { type: 'url', placeholder: 'https://' });
  const sMsg = h('div', { class: 'gm-msg' });
  const sBtn = h('button', { type: 'button', class: 'gm-btn pri', onclick: async () => {
    sMsg.className = 'gm-msg'; sMsg.textContent = '';
    try { await api('addsite', { name: sName.value, description: sDesc.value, url: sUrl.value }); go('op'); } catch (e) { sMsg.className = 'gm-msg ko'; sMsg.textContent = e.message; }
  } }, L.add);
  // ajouter une page (fichiers)
  const pName = h('input', { type: 'text', maxlength: 60 });
  const pDesc = h('input', { type: 'text', maxlength: 160 });
  const pFiles = h('input', { type: 'file', multiple: true });
  const pMsg = h('div', { class: 'gm-msg' });
  const pBtn = h('button', { type: 'button', class: 'gm-btn pri' }, L.add);
  pBtn.addEventListener('click', async () => {
    pBtn.disabled = true; pMsg.className = 'gm-msg'; pMsg.textContent = '';
    try {
      const r = await api('addpage', { name: pName.value, description: pDesc.value });
      try { await uploadFiles(r.id, Array.from(pFiles.files || [])); } catch (e) { pMsg.className = 'gm-msg ko'; pMsg.textContent = e.message; pBtn.disabled = false; return; }
      go('op');
    } catch (e) { pMsg.className = 'gm-msg ko'; pMsg.textContent = e.message; pBtn.disabled = false; }
  });

  const cards = links.map((l) => {
    const more = h('input', { type: 'file', multiple: true });
    more.addEventListener('change', opAct(() => uploadFiles(l.id, Array.from(more.files || []))));
    return h('div', { class: 'gm-card' },
      h('div', { class: 'gm-row' },
        h('div', { class: 'gm-grow' },
          h('div', { class: 'gm-title' }, l.name, ' ', h('span', { class: 'gm-tag' }, l.kind === 'page' ? L.kindPage : L.kindSite), ' ',
            h('span', { class: 'gm-tag ' + (l.available ? 'ok' : 'ko') }, l.available ? L.avail : L.unavail)),
          l.description ? h('div', { class: 'gm-mut' }, l.description) : null,
          l.kind === 'site' ? h('div', { class: 'gm-mut' }, l.url) : null),
        h('button', { type: 'button', class: 'gm-btn', onclick: opAct(() => api('toggle', { id: l.id })) }, l.available ? L.turnOff : L.turnOn),
        h('button', { type: 'button', class: 'gm-btn ko', onclick: opAct(async () => { if (confirm(L.confirmDel)) await api('dellink', { id: l.id }); }) }, L.del)),
      l.kind === 'page' ? h('div', {},
        (l.files || []).map((f) => h('div', { class: 'gm-row gm-mut', style: 'margin-top:6px' },
          h('span', { class: 'gm-grow' }, f),
          h('button', { type: 'button', class: 'gm-btn ko', onclick: opAct(() => api('delfile', { id: l.id, path: f })) }, '✕'))),
        h('div', { style: 'margin-top:8px' }, more)) : null);
  });
  return [
    h('h3', {}, '🔗 ' + L.addSite), h('div', { class: 'gm-card' }, field(L.name, sName), field(L.desc, sDesc), field('URL', sUrl), h('div', { style: 'margin-top:14px' }, sBtn), sMsg),
    h('h3', {}, '📄 ' + L.addPage), h('div', { class: 'gm-card' }, field(L.name, pName), field(L.desc, pDesc), field(L.files, pFiles), h('div', { style: 'margin-top:14px' }, pBtn), pMsg),
    h('h3', {}, L.tabs.sites + ' (' + links.length + ')'),
    cards.length ? cards : h('p', { class: 'gm-empty' }, L.noLinks),
  ];
}

async function opTips(L) {
  const { tips } = await api('opdata');
  const title = h('input', { type: 'text', maxlength: 80 });
  const lang = h('input', { type: 'text', maxlength: 20, placeholder: 'HTML' });
  const bodyT = h('textarea', { style: 'min-height:90px;font-family:inherit;font-size:15px', maxlength: 400 });
  const code = h('textarea', { spellcheck: 'false', style: 'min-height:90px', maxlength: 400 });
  const msg = h('div', { class: 'gm-msg' });
  const btn = h('button', { type: 'button', class: 'gm-btn pri', onclick: async () => {
    msg.className = 'gm-msg'; msg.textContent = '';
    try { await api('addtip', { title: title.value, lang: lang.value, body: bodyT.value, code: code.value }); go('op'); } catch (e) { msg.className = 'gm-msg ko'; msg.textContent = e.message; }
  } }, L.add);
  return [
    h('h3', {}, '💡 ' + L.addTip),
    h('div', { class: 'gm-card' }, field(L.tipTitle, title), field(L.tipLang, lang), field(L.tipBody, bodyT), field(L.tipCode, code), h('div', { style: 'margin-top:14px' }, btn), msg),
    h('h3', {}, L.tabs.tips + ' (' + tips.length + ')'),
    tips.length ? tips.map((tp) => h('div', { class: 'gm-card' },
      h('div', { class: 'gm-row' },
        h('div', { class: 'gm-grow' },
          h('div', { class: 'gm-title' }, tp.title, ' ', h('span', { class: 'gm-tag' }, tp.lang), ' ', h('span', { class: 'gm-tag ' + (tp.active ? 'ok' : 'ko') }, tp.active ? L.on : L.off)),
          h('div', {}, tp.body)),
        h('button', { type: 'button', class: 'gm-btn', onclick: opAct(() => api('toggletip', { id: tp.id })) }, tp.active ? L.turnOff : L.turnOn),
        h('button', { type: 'button', class: 'gm-btn ko', onclick: opAct(async () => { if (confirm(L.confirmDel)) await api('deltip', { id: tp.id }); }) }, L.del)),
      tp.code ? h('pre', {}, tp.code) : null)) : h('p', { class: 'gm-empty' }, L.noTips),
  ];
}

async function opPlayers(L) {
  const { players } = await api('opdata');
  return [
    h('h3', {}, '👥 ' + L.players + ' (' + players.length + ')'),
    players.length ? players.map((p) => {
      const isBanned = p.banned_until && new Date(p.banned_until) > new Date();
      const isOp = p.role === 'operator';
      return h('div', { class: 'gm-card gm-row' },
        h('div', { class: 'gm-grow' },
          h('div', { class: 'gm-title' }, p.pseudo, ' ', h('span', { class: 'gm-tag' }, isOp ? L.roleOp : (p.lang || '').toUpperCase()),
            isBanned ? [' ', h('span', { class: 'gm-tag ko' }, L.banned + ' ' + fmtDate(p.banned_until))] : null),
          h('div', { class: 'gm-mut' }, fmtDate(p.created_at) + (p.ban_reason && isBanned ? ' · ' + p.ban_reason : ''))),
        isOp ? null : isBanned
          ? h('button', { type: 'button', class: 'gm-btn', onclick: opAct(() => api('unban', { id: p.id })) }, L.unban)
          : h('button', { type: 'button', class: 'gm-btn ko', onclick: opAct(async () => {
              const hours = prompt(L.banHours, '24'); if (!hours) return;
              await api('ban', { id: p.id, hours, reason: prompt(L.banReason) || '' });
            }) }, L.ban));
    }) : h('p', { class: 'gm-empty' }, L.noPlayers),
  ];
}

async function opSettings(L) {
  const { maint, clicks } = await api('opdata');
  return [
    h('h3', {}, '🚧 ' + L.maint),
    h('div', { class: 'gm-card gm-row' },
      h('div', { class: 'gm-grow gm-title' }, maint ? L.maintOn : L.maintOff),
      h('button', { type: 'button', class: 'gm-btn ' + (maint ? 'ok' : 'ko'), onclick: opAct(() => api('setmaint', { on: !maint })) }, maint ? L.turnOff : L.turnOn)),
    h('h3', {}, '🖱️ ' + L.lastClicks),
    clicks.length ? clicks.map((c) => h('div', { class: 'gm-card gm-row' },
      h('div', { class: 'gm-grow' }, h('span', { class: 'gm-title' }, c.pseudo), ' → ', (c.links && c.links.name) || '?'),
      h('span', { class: 'gm-tag ' + (c.ok ? 'ok' : 'ko') }, c.ok ? L.up : L.down),
      h('span', { class: 'gm-mut' }, fmtDate(c.created_at)))) : h('p', { class: 'gm-empty' }, L.noClick),
  ];
}


/* ---------- cacher l'ancien bouton « Opérateur » du site (une fois connecté en opérateur) ---------- */
const OLD_OP = /op[ée]rateur|operator/i;
let hideTimer = null;
function sweepOldOp() {
  const on = !!(me && me.role === 'operator' && !nav.hidden);
  if (!on) { document.querySelectorAll('[data-gm-hid]').forEach((el) => { el.style.display = ''; el.removeAttribute('data-gm-hid'); }); return; }
  document.querySelectorAll('#app button, #app a, #app [role="button"], #app [onclick]').forEach((el) => {
    if (el.closest('#gm-nav,#gm-panel,#gm-modal') || el.dataset.gmHid) return;
    const txt = (el.textContent || '').trim();
    if (txt.length > 0 && txt.length < 40 && OLD_OP.test(txt)) { el.style.display = 'none'; el.dataset.gmHid = '1'; }
  });
}
const appRoot = document.getElementById('app');
if (appRoot) new MutationObserver(() => { clearTimeout(hideTimer); hideTimer = setTimeout(sweepOldOp, 150); }).observe(appRoot, { childList: true, subtree: true });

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
