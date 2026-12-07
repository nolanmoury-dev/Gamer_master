// Toute l'API de Gamer Master : comptes, scores, sites, pages, astuces, opérateur.
// Appelée par le site avec POST /api  { a: "action", ... }
// Variables Vercel : UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, OP_PASSWORD
const crypto = require('crypto');
const { cmd, pipe, k } = require('../lib/redis');

const OP_PSEUDO = 'Noln_mry';
const GAMES = ['snake', 'monster'];
const PSEUDO_RE = /^[A-Za-z0-9_-]{3,20}$/;
const SESSION_TTL = 60 * 60 * 24 * 30;
const MAX_B64 = 900000; // ~650 Ko par fichier (limite de requête Upstash : 1 Mo)
const PRIVATE_HOST = /^(localhost|.*\.local|.*\.internal|127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$|\[?f[cd][0-9a-f]{2}:)/i;

class Err extends Error {
  constructor(code, message, status) { super(message || code); this.code = code; this.status = status || 400; }
}
const bad = (code, message, status) => new Err(code, message, status);

/* ---------- outils ---------- */
const now = () => new Date().toISOString();
const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
const getUser = async (id) => { const raw = await cmd('GET', k('user:' + id)); return raw ? JSON.parse(raw) : null; };
const putUser = (u) => cmd('SET', k('user:' + u.id), JSON.stringify(u));

function pub(u, self) {
  const o = {
    id: u.id, pseudo: u.pseudo, lang: u.lang, role: u.role,
    banned_until: u.bannedUntil ? new Date(u.bannedUntil).toISOString() : null,
    ban_reason: u.banReason || null, last_game: u.lastGame || null,
    created_at: new Date(u.createdAt).toISOString(),
  };
  if (self) { o.hint = u.hint || ''; o.hint_answer = u.hintAnswer || ''; }
  return o;
}
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
function checkPw(u, pw) {
  if (!u || !u.hash) return false;
  const a = Buffer.from(hashPw(pw, u.salt), 'hex'), b = Buffer.from(u.hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
async function newSession(id) {
  const token = crypto.randomBytes(32).toString('hex');
  await cmd('SET', k('sess:' + token), id, 'EX', SESSION_TTL);
  return token;
}
async function authed(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const id = await cmd('GET', k('sess:' + token));
  if (!id) return null;
  const user = await getUser(id);
  return user ? { token, user } : null;
}
const tooMany = async (key, max) => parseInt((await cmd('GET', k(key))) || '0', 10) >= max;
async function addFail(key, ttl) { const n = await cmd('INCR', k(key)); if (n === 1) await cmd('EXPIRE', k(key), ttl); }
async function hitLimit(key, max, ttl) {
  const n = await cmd('INCR', k(key));
  if (n === 1) await cmd('EXPIRE', k(key), ttl);
  if (n > max) throw bad('toomany', "Trop d'essais, réessaie dans quelques minutes.", 429);
}
const isMaint = async () => (await cmd('GET', k('maintenance'))) === '1';

function hvals(arr) {
  if (!arr) return [];
  if (!Array.isArray(arr)) return Object.values(arr).map((v) => JSON.parse(v));
  const out = [];
  for (let i = 1; i < arr.length; i += 2) out.push(JSON.parse(arr[i]));
  return out;
}
const allLinks = async () => hvals(await cmd('HGETALL', k('links'))).sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
const allTips = async () => hvals(await cmd('HGETALL', k('tips'))).sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
const getLink = async (id) => { const raw = await cmd('HGET', k('links'), str(id, 80)); return raw ? JSON.parse(raw) : null; };
const putLink = (l) => cmd('HSET', k('links'), l.id, JSON.stringify(l));
const getTip = async (id) => { const raw = await cmd('HGET', k('tips'), str(id, 80)); return raw ? JSON.parse(raw) : null; };

/* ---------- créations (envois des joueurs + programmes de l'opérateur) ---------- */
const CREA_TYPES = ['python', 'html', 'site'];
const MAX_CODE = 100000; // caractères de code par création
const getSub = async (id) => { const raw = await cmd('HGET', k('subs'), str(id, 80)); return raw ? JSON.parse(raw) : null; };
const putSub = (s) => cmd('HSET', k('subs'), s.id, JSON.stringify(s));
const allSubs = async () => hvals(await cmd('HGETALL', k('subs'))).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
const delSub = (id) => pipe([['HDEL', k('subs'), id], ['DEL', k('subcode:' + id)]]);
const subMeta = (s) => ({
  id: s.id, type: s.type, name: s.name, description: s.description, url: s.url || null,
  creator: s.creator, status: s.status, official: !!s.official, note: s.note || null, created_at: s.created_at,
});
function cleanSub(b, onlyType) {
  const type = str(b.type, 10);
  if (!CREA_TYPES.includes(type) || (onlyType && type !== onlyType)) throw bad('type', 'Type inconnu');
  const name = str(b.name, 60), description = str(b.description, 160);
  if (!name) throw bad('name', 'Il faut un nom.');
  if (type === 'site') {
    const url = str(b.url, 500);
    let t;
    try { t = new URL(url); } catch (e) { throw bad('url', 'Il faut un lien qui commence par http:// ou https://'); }
    if (!/^https?:$/.test(t.protocol) || PRIVATE_HOST.test(t.hostname)) throw bad('url', 'Lien refusé');
    return { type, name, description, url, code: '' };
  }
  const code = String(b.code || '');
  if (!code.trim()) throw bad('code', 'Le code est vide.');
  if (code.length > MAX_CODE) throw bad('toolarge', 'Code trop long (100 000 caractères maximum).');
  return { type, name, description, url: null, code };
}
const pairs = (r) => {
  if (!r) return [];
  if (Array.isArray(r)) { const o = []; for (let i = 0; i + 1 < r.length; i += 2) o.push([r[i], Number(r[i + 1])]); return o; }
  return Object.entries(r).map(([a, c]) => [a, Number(c)]);
};

function slugify(s) {
  let r = String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  if (r.length < 3) r = 'page';
  return r + '-' + crypto.randomBytes(2).toString('hex');
}
function cleanPath(p) {
  const rel = String(p || '').replace(/^\/+/, '');
  if (!rel || rel.length > 200 || rel.split('/').some((s) => s === '' || s === '.' || s === '..')) throw bad('path', 'Nom de fichier refusé');
  return rel;
}
async function topOf(game) {
  const r = await cmd('ZRANGE', k('scores:' + game), 0, 0, 'REV', 'WITHSCORES');
  return r && r.length >= 2 ? { pseudo: r[0], score: Number(r[1]) } : null;
}

/* ---------- actions publiques ---------- */
const PUBLIC = {
  async status() { return { maintenance: await isMaint() }; },

  async signup({ b, ip }) {
    const pseudo = str(b.pseudo, 20), pw = String(b.password || '');
    if (!PSEUDO_RE.test(pseudo)) throw bad('pseudo');
    if (pw.length < 6 || pw.length > 100) throw bad('pwshort');
    const id = pseudo.toLowerCase();
    if (id === OP_PSEUDO.toLowerCase()) throw bad('reserved');
    await hitLimit('rl:signup:' + ip, 10, 3600);
    const salt = crypto.randomBytes(16).toString('hex');
    const u = { id, pseudo, lang: b.lang === 'en' ? 'en' : 'fr', role: 'player', salt, hash: hashPw(pw, salt), createdAt: Date.now() };
    const okSet = await cmd('SET', k('user:' + id), JSON.stringify(u), 'NX');
    if (!okSet) throw bad('taken');
    await cmd('SADD', k('users'), id);
    return { token: await newSession(id), profile: pub(u, true) };
  },

  async login({ b, ip }) {
    const pseudo = str(b.pseudo, 20), pw = String(b.password || '');
    if (!PSEUDO_RE.test(pseudo)) throw bad('badlogin');
    const id = pseudo.toLowerCase();
    if (id === OP_PSEUDO.toLowerCase()) throw bad('reserved');
    if ((await tooMany('fail:ip:' + ip, 20)) || (await tooMany('fail:u:' + id, 8))) throw bad('toomany', "Trop d'essais, réessaie dans quelques minutes.", 429);
    const u = await getUser(id);
    if (!u || !checkPw(u, pw)) {
      await addFail('fail:ip:' + ip, 900); await addFail('fail:u:' + id, 900);
      throw bad('badlogin');
    }
    await cmd('DEL', k('fail:u:' + id));
    return { token: await newSession(id), profile: pub(u, true) };
  },

  // Connexion opérateur : seulement le mot de passe (variable OP_PASSWORD dans Vercel)
  async oplogin({ b, ip }) {
    const expected = process.env.OP_PASSWORD;
    if (!expected) throw bad('noconfig', 'OP_PASSWORD manquant dans Vercel', 500);
    if (await tooMany('fail:op:' + ip, 5)) throw bad('toomany', "Trop d'essais, réessaie dans quelques minutes.", 429);
    const a = crypto.createHash('sha256').update(String(b.password || '')).digest();
    const e = crypto.createHash('sha256').update(String(expected)).digest();
    if (!crypto.timingSafeEqual(a, e)) { await addFail('fail:op:' + ip, 900); throw bad('badpw'); }
    const id = OP_PSEUDO.toLowerCase();
    let u = await getUser(id);
    if (!u) u = { id, pseudo: OP_PSEUDO, lang: 'fr', role: 'operator', createdAt: Date.now() };
    if (u.role !== 'operator') u.role = 'operator';
    await putUser(u);
    await cmd('SADD', k('users'), id);
    return { token: await newSession(id), profile: pub(u, true) };
  },

  async hint({ b, ip }) {
    await hitLimit('rl:hint:' + ip, 30, 600);
    const u = await getUser(str(b.pseudo, 20).toLowerCase());
    return { hint: (u && u.hint) || null };
  },
  async hintanswer({ b, ip }) {
    await hitLimit('rl:ans:' + ip, 15, 600);
    const u = await getUser(str(b.pseudo, 20).toLowerCase());
    return { answer: (u && u.hintAnswer) || null };
  },
};

/* ---------- actions de joueur connecté ---------- */
const PLAYER = {
  async me({ me }) { return { profile: pub(me.user, true), maintenance: await isMaint() }; },
  async logout({ me }) { await cmd('DEL', k('sess:' + me.token)); return {}; },
  async setlang({ b, me }) { me.user.lang = b.lang === 'en' ? 'en' : 'fr'; await putUser(me.user); return {}; },
  async sethint({ b, me }) {
    const h = str(b.hint, 160), a = str(b.answer, 160);
    if (!h || !a) throw bad('hint', 'indice ou réponse vide');
    me.user.hint = h; me.user.hintAnswer = a; await putUser(me.user); return {};
  },
  async setlast({ b, me }) {
    if (!GAMES.includes(b.game)) return {};
    me.user.lastGame = b.game; await putUser(me.user);
    await cmd('HINCRBY', k('uplayed:' + me.user.id), b.game, 1);
    return {};
  },
  async bests() {
    const res = await pipe(GAMES.map((g) => ['ZRANGE', k('scores:' + g), 0, 0, 'REV', 'WITHSCORES']));
    const bests = {};
    GAMES.forEach((g, i) => { const r = res[i]; bests[g] = r && r.length >= 2 ? { pseudo: r[0], score: Number(r[1]) } : null; });
    return { bests };
  },
  async submit({ b, me }) {
    const u = me.user;
    if (u.bannedUntil && u.bannedUntil > Date.now()) throw bad('banned', 'banni', 403);
    const score = Number(b.score);
    if (!GAMES.includes(b.game)) throw bad('game', 'jeu inconnu');
    if (!Number.isFinite(score) || score < 0 || score > 100000) throw bad('score', 'score invalide');
    await cmd('ZADD', k('scores:' + b.game), 'GT', score, u.pseudo);
    return { best: await topOf(b.game) };
  },
  async links() { return { links: await allLinks() }; },

  // Profil : parties, meilleurs scores, clics
  async myprofile({ me }) {
    const u = me.user;
    const res = await pipe([
      ...GAMES.map((g) => ['ZSCORE', k('scores:' + g), u.pseudo]),
      ['HGETALL', k('uplayed:' + u.id)],
      ['HGETALL', k('uclicks:' + u.id)],
    ]);
    const played = Object.fromEntries(pairs(res[GAMES.length]));
    const games = GAMES.map((g, i) => ({
      game: g, played: played[g] || 0,
      best: res[i] == null ? null : Number(res[i]),
      last: u.lastGame === g,
    }));
    const clicks = pairs(res[GAMES.length + 1]).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 30);
    return { games, clicks };
  },

  // Créations : liste publique, détail, envois du joueur
  async creations() {
    return { creations: (await allSubs()).filter((s) => s.status === 'accepted').map(subMeta) };
  },
  async creation({ b, me }) {
    const s = await getSub(b.id);
    if (!s) throw bad('sub', 'introuvable', 404);
    const mine = s.creator_id === me.user.id;
    if (s.status !== 'accepted' && !mine && me.user.role !== 'operator') throw bad('forbidden', 'interdit', 403);
    const code = s.type === 'site' ? '' : (await cmd('GET', k('subcode:' + s.id))) || '';
    return { creation: subMeta(s), code };
  },
  async mysubs({ me }) {
    return { subs: (await allSubs()).filter((s) => s.creator_id === me.user.id).map(subMeta) };
  },
  async submitcreation({ b, me }) {
    const u = me.user;
    if (u.bannedUntil && u.bannedUntil > Date.now()) throw bad('banned', 'banni', 403);
    await hitLimit('rl:sub:' + u.id, 10, 3600);
    const c = cleanSub(b);
    const mine = (await allSubs()).filter((s) => s.creator_id === u.id && s.status === 'pending');
    if (mine.length >= 5) throw bad('pending', 'Tu as déjà 5 envois en attente. Patiente le temps que l\'opérateur les regarde.');
    const id = crypto.randomUUID();
    await pipe([
      ['HSET', k('subs'), id, JSON.stringify({
        id, type: c.type, name: c.name, description: c.description, url: c.url,
        creator: u.pseudo, creator_id: u.id, status: 'pending', official: false, created_at: now(),
      })],
      ...(c.type === 'site' ? [] : [['SET', k('subcode:' + id), c.code]]),
    ]);
    return { id };
  },
  async delmysub({ b, me }) {
    const s = await getSub(b.id);
    if (!s || s.creator_id !== me.user.id) throw bad('sub', 'introuvable', 404);
    await delSub(s.id);
    return {};
  },
  async tip() {
    const act = (await allTips()).filter((t) => t.active);
    return { tip: act.length ? act[Math.floor(Math.random() * act.length)] : null };
  },
  async click({ b, me }) {
    const l = await getLink(b.id);
    if (!l) return {};
    await pipe([
      ['LPUSH', k('clicks'), JSON.stringify({ pseudo: me.user.pseudo, ok: !!b.ok, created_at: now(), name: l.name })],
      ['LTRIM', k('clicks'), 0, 199],
      ['HINCRBY', k('uclicks:' + me.user.id), l.name, 1],
    ]);
    return {};
  },
  // Vérifie qu'un site répond (appelé quand un joueur clique sur un site)
  async check({ b }) {
    let target;
    try { target = new URL(String(b.url || '')); } catch (e) { throw bad('url', 'lien invalide'); }
    if (!/^https?:$/.test(target.protocol) || PRIVATE_HOST.test(target.hostname)) throw bad('url', 'lien refusé');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    try {
      const r = await fetch(target.href, { method: 'GET', redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': 'GamerMasterCheck/1.0' } });
      try { r.body && r.body.cancel && r.body.cancel(); } catch (e) {}
      return { up: r.status < 400, status: r.status };
    } catch (e) {
      return { up: false, status: 0 };
    } finally { clearTimeout(timer); }
  },
};

/* ---------- actions opérateur ---------- */
const OP = {
  async opdata() {
    const [links, tips, ids, clicksRaw, maint] = await Promise.all([
      allLinks(), allTips(), cmd('SMEMBERS', k('users')), cmd('LRANGE', k('clicks'), 0, 39), isMaint(),
    ]);
    const raws = await pipe((ids || []).map((id) => ['GET', k('user:' + id)]));
    const players = raws.filter(Boolean).map((r) => pub(JSON.parse(r), false)).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    const clicks = (clicksRaw || []).map((r) => { const c = JSON.parse(r); return { pseudo: c.pseudo, ok: c.ok, created_at: c.created_at, links: { name: c.name } }; });
    return { links, tips, players, clicks, maint };
  },
  async setmaint({ b }) { await cmd('SET', k('maintenance'), b.on ? '1' : '0'); return {}; },

  async addsite({ b }) {
    const name = str(b.name, 60), url = str(b.url, 500), description = str(b.description, 160);
    if (!name) throw bad('name', 'Il faut un nom.');
    if (!/^https?:\/\/.+/i.test(url)) throw bad('url', 'Il faut un lien qui commence par http:// ou https://');
    await putLink({ id: crypto.randomUUID(), kind: 'site', name, description, url, slug: null, files: [], available: true, created_at: now() });
    return {};
  },
  async addpage({ b }) {
    const name = str(b.name, 60), description = str(b.description, 160);
    if (!name) throw bad('name', 'Il faut un nom.');
    const slug = slugify(name);
    await putLink({ id: slug, kind: 'page', name, description, url: null, slug, files: [], available: true, created_at: now() });
    return { id: slug, slug };
  },
  async putfile({ b }) {
    const l = await getLink(b.id);
    if (!l || l.kind !== 'page') throw bad('link', 'page introuvable');
    const rel = cleanPath(b.path);
    const b64 = String(b.b64 || '');
    if (b64.length > MAX_B64) throw bad('toolarge', rel + ' : fichier trop gros (650 Ko maximum)');
    if (!/^[A-Za-z0-9+/=]*$/.test(b64)) throw bad('b64', 'fichier invalide');
    await cmd('SET', k('file:' + l.slug + ':' + rel), b64);
    if (!l.files.includes(rel)) { l.files.push(rel); await putLink(l); }
    return {};
  },
  async delfile({ b }) {
    const l = await getLink(b.id);
    if (!l) throw bad('link', 'introuvable');
    const rel = cleanPath(b.path);
    await cmd('DEL', k('file:' + l.slug + ':' + rel));
    l.files = l.files.filter((f) => f !== rel); await putLink(l);
    return {};
  },
  async toggle({ b }) {
    const l = await getLink(b.id);
    if (!l) throw bad('link', 'introuvable');
    l.available = !l.available; await putLink(l); return {};
  },
  async dellink({ b }) {
    const l = await getLink(b.id);
    if (!l) return {};
    const cmds = (l.files || []).map((f) => ['DEL', k('file:' + l.slug + ':' + f)]);
    cmds.push(['HDEL', k('links'), l.id]);
    await pipe(cmds);
    return {};
  },

  async addtip({ b }) {
    const title = str(b.title, 80), body = str(b.body, 400);
    if (!title || !body) throw bad('name', 'Il faut un titre et une astuce.');
    const id = crypto.randomUUID();
    await cmd('HSET', k('tips'), id, JSON.stringify({ id, lang: str(b.lang, 20) || 'HTML', title, body, code: String(b.code || '').slice(0, 400), active: true, created_at: now() }));
    return {};
  },
  async toggletip({ b }) {
    const t = await getTip(b.id);
    if (!t) throw bad('tip', 'introuvable');
    t.active = !t.active; await cmd('HSET', k('tips'), t.id, JSON.stringify(t)); return {};
  },
  async deltip({ b }) { await cmd('HDEL', k('tips'), str(b.id, 80)); return {}; },

  // Créations : tout voir, accepter / refuser / retirer, créer un programme Python
  async opsubs() { return { subs: (await allSubs()).map(subMeta) }; },
  async acceptsub({ b }) {
    const s = await getSub(b.id);
    if (!s) throw bad('sub', 'introuvable');
    s.status = 'accepted'; s.note = null; s.reviewed_at = now(); await putSub(s); return {};
  },
  async rejectsub({ b }) {
    const s = await getSub(b.id);
    if (!s) throw bad('sub', 'introuvable');
    s.status = 'rejected'; s.note = str(b.note, 160) || null; s.reviewed_at = now(); await putSub(s); return {};
  },
  async delsub({ b }) {
    const s = await getSub(b.id);
    if (s) await delSub(s.id);
    return {};
  },
  async addpython({ b, me }) {
    const c = cleanSub({ ...b, type: 'python' }, 'python');
    const id = crypto.randomUUID();
    await pipe([
      ['HSET', k('subs'), id, JSON.stringify({
        id, type: 'python', name: c.name, description: c.description, url: null,
        creator: OP_PSEUDO, creator_id: me.user.id, status: 'accepted', official: true, created_at: now(),
      })],
      ['SET', k('subcode:' + id), c.code],
    ]);
    return { id };
  },

  async ban({ b, me }) {
    const id = str(b.id, 20).toLowerCase();
    if (id === me.user.id) throw bad('self', 'tu ne peux pas te bannir');
    const u = await getUser(id);
    if (!u) throw bad('user', 'joueur introuvable');
    const hours = Math.max(1, Math.min(8760, parseInt(b.hours, 10) || 1));
    u.bannedUntil = Date.now() + hours * 3600 * 1000;
    u.banReason = str(b.reason, 120) || null;
    await putUser(u); return {};
  },
  async unban({ b }) {
    const u = await getUser(str(b.id, 20).toLowerCase());
    if (!u) throw bad('user', 'joueur introuvable');
    u.bannedUntil = null; u.banReason = null; await putUser(u); return {};
  },
};

/* ---------- entrée ---------- */
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b && typeof b === 'object' ? b : {};
  const a = String(b.a || '');
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  try {
    const own = (o) => Object.prototype.hasOwnProperty.call(o, a);
    if (own(PUBLIC)) return res.status(200).json({ ok: true, ...(await PUBLIC[a]({ b, ip, req })) });
    const fn = own(PLAYER) ? PLAYER[a] : own(OP) ? OP[a] : null;
    if (!fn) throw bad('action', 'action inconnue');
    const me = await authed(req);
    if (!me) throw bad('auth', 'Connexion requise', 401);
    if (own(OP) && me.user.role !== 'operator') throw bad('forbidden', 'interdit', 403);
    return res.status(200).json({ ok: true, ...(await fn({ b, ip, req, me })) });
  } catch (e) {
    if (e instanceof Err) return res.status(e.status).json({ error: e.code, message: e.message });
    console.error(e);
    return res.status(500).json({ error: 'server', message: 'Erreur du serveur' });
  }
};
