import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const app = document.getElementById('app');

/* ====================== textes FR / EN ====================== */
const T = {
  fr: {
    signin: 'Connexion', signup: 'Créer un compte', pseudo: 'Pseudo', password: 'Mot de passe',
    confirm: 'Confirmer le mot de passe', language: 'Langue / Language',
    tagline: 'Connecte-toi pour jouer, battre les records et retrouver tous les sites au même endroit.',
    noemail: 'Aucun email demandé, juste un pseudo et un mot de passe.',
    loginBtn: 'Se connecter', createBtn: 'Créer mon compte', wait: 'Un instant…',
    pseudoRule: 'Pseudo : 3 à 20 caractères (lettres, chiffres, _ ou -).',
    pwShort: 'Mot de passe : 6 caractères minimum.', pwMismatch: 'Les deux mots de passe sont différents.',
    badLogin: 'Pseudo ou mot de passe incorrect.', taken: 'Ce pseudo est déjà pris.',
    confirmOff: "Inscription bloquée : désactive « Confirm email » dans Supabase (Authentication > Providers > Email).",
    connected: 'Connecté :', logout: 'Déconnexion', backHome: "Retour à l'accueil",
    hello: 'Salut, prêt à jouer ?', helloSub: 'Choisis un jeu, bats le record et passe sur les sites de la communauté.',
    games: 'Les jeux', sites: 'Les sites', pages: 'Pages web',
    bestPlayer: 'MEILLEUR JOUEUR', noBest: 'Personne pour le moment', play: 'Jouer',
    openSite: 'Ouvrir le site', openPage: 'Ouvrir la page', unavailable: 'Indisponible', available: 'Disponible',
    noSites: 'Aucun site pour le moment.', noPages: 'Aucune page pour le moment.',
    level: 'Niveau', pts: 'pts',
    maintTitle: 'Maintenance en cours', maintText: "On répare quelques trucs. Reviens dans un petit moment.",
    maintEn: 'Under maintenance. Please come back soon.', opLink: 'Opérateur ? Connecte-toi',
    bannedTitle: 'Vous avez été banni', bannedText: 'Ton accès est bloqué temporairement.',
    remaining: 'TEMPS RESTANT', reason: 'Motif :',
    loadingGame: 'Chargement du jeu…', tip: 'ASTUCE',
    noProfile: "Ton profil est introuvable. Déconnecte-toi puis reconnecte-toi.",
    // indice / mot de passe oublié / opérateur
    hintTitle: "Peur d'oublier ton mot de passe ?",
    hintText: "Donne-toi un indice ou une question à te poser, avec la réponse. N'écris pas ton mot de passe tel quel : juste de quoi t'en souvenir.",
    hintQ: 'Indice ou question', hintQph: 'Ex : Nom de mon premier chien ?',
    hintA: 'Réponse', hintAph: 'Ex : Rex',
    hintSave: 'Enregistrer', hintLater: 'Plus tard', hintNeed: "Remplis l'indice et la réponse.",
    forgot: 'Mot de passe oublié ?', forgotTitle: 'Mot de passe oublié',
    forgotText: "Entre ton pseudo : on t'affiche l'indice que tu t'étais donné.",
    forgotFind: 'Voir mon indice', forgotShow: 'Voir la réponse', forgotAnswer: 'Réponse :',
    forgotNone: "Aucun indice enregistré pour ce pseudo. Si tu as perdu ton mot de passe, contacte l'opérateur.",
    close: 'Fermer',
    opLoginTitle: 'Espace opérateur', opLoginText: 'Entre le mot de passe opérateur.', opLoginGo: 'Entrer',
    opBadPw: 'Mot de passe incorrect.', opNotOp: "Ce compte n'est pas encore opérateur (voir le README, étape 4).",
    opLinkAuth: 'Espace opérateur', playerMode: 'Mode joueur',
    // mode invité
    guestBtn: 'Jouer en invité', guestName: 'Invité', guestTitle: 'Mode invité',
    guestWarn: "Attention : en mode invité, ta progression n'est pas sauvegardée et ton score ne va pas dans le classement. Si tu recharges ou fermes la page, tout est perdu. Aucun compte ni serveur n'est utilisé pour jouer.",
    guestBar: "Mode invité : progression non sauvegardée, score absent du classement.",
    guestGo: 'Compris, jouer', guestCreate: 'Créer un compte', guestLeave: 'Créer un compte / Se connecter',
    guestNoSites: 'Les sites et les pages web demandent un compte (le mode invité ne se connecte à aucun serveur).',


    'g.pause': 'Pause', 'g.resume': 'Reprendre', 'g.restart': 'Rejouer', 'g.score': 'Score', 'g.record': 'Record',
    'g.gameover': 'Perdu !', 'g.newrecord': 'Nouveau record !', 'g.start': 'Appuie pour commencer',
    'g.level': 'Niveau', 'g.next': 'Niveau suivant', 'g.retry': 'Réessayer', 'g.done': 'Niveau terminé !',
    'g.flipped': 'Le camion est retourné', 'g.fell': "Tu es tombé à l'eau", 'g.alldone': 'Bravo, tous les niveaux sont finis !',
    'g.gas': 'Gaz', 'g.brake': 'Frein', 'g.menu': 'Menu',
    'g.snakeHelp': 'Flèches, WASD ou glisse ton doigt pour diriger le serpent. Espace ou P = pause.',
    'g.monsterHelp': 'Flèche droite / D = gaz. Flèche gauche / A = frein. En l\'air, gaz = cabrer, frein = piquer. Atteins le panneau !',
    // opérateur (français)
    'op.space': 'Espace opérateur', 'op.title': 'Espace opérateur',
    'op.maint': 'Mode maintenance', 'op.maintText': "Quand c'est activé, tout le monde voit le serpent dans la cage. Toi, tu peux toujours entrer.",
    'op.maintOn': 'Maintenance activée', 'op.maintOff': 'Site ouvert', 'op.enableMaint': 'Mettre en maintenance', 'op.disableMaint': 'Rouvrir le site',
    'op.sites': 'Mes sites', 'op.sitesSub': 'Ajoute un lien, rends-le disponible ou indisponible, supprime-le, et vois qui clique.',
    'op.pages': 'Mes pages web', 'op.pagesSub': 'Envoie tes fichiers HTML (page, images, CSS, JS) avec une courte description. Un dossier entier marche aussi.',
    'op.tips': 'Tutos et astuces de code', 'op.tipsSub': "Ils s'affichent au hasard pendant le chargement d'un jeu.",
    'op.players': 'Joueurs', 'op.playersSub': 'Pseudo, langue choisie, dernier jeu. Tu peux bannir pour une durée.',
    'op.clicks': 'Derniers clics',
    name: 'Nom', link: 'Lien', desc: 'Courte description', add: 'Ajouter', del: 'Supprimer',
    makeAvail: 'Rendre disponible', makeUnavail: 'Rendre indisponible',
    pickFiles: 'Choisir des fichiers', pickFolder: 'Choisir un dossier', send: 'Envoyer', addFiles: 'Ajouter des fichiers',
    files: 'fichiers', tipLang: 'Langage', tipTitle: 'Titre', tipBody: 'Astuce', tipCode: 'Exemple de code (facultatif)',
    addTip: "Ajouter l'astuce", activate: 'Activer', deactivate: 'Désactiver', active: 'Active', inactive: 'Désactivée',
    ban1: 'Bannir 1 h', ban24: '24 h', ban7: '7 jours', unban: 'Débannir', banReason: 'Motif (facultatif)',
    banned: 'Banni', actif: 'Actif', player: 'Joueur', when: 'Quand', site: 'Site', result: 'Résultat',
    works: 'Le site marche', down: 'Ne répond pas', never: '—',
    confirmDel: 'Supprimer définitivement ?', confirmBan: 'Bannir ce joueur ?',
    needName: 'Il faut un nom.', needUrl: 'Il faut un lien qui commence par http:// ou https://', needFiles: 'Choisis au moins un fichier.',
    uploading: 'Envoi', saved: 'Enregistré.', errPrefix: 'Erreur : ',
  },
  en: {
    signin: 'Log in', signup: 'Create account', pseudo: 'Username', password: 'Password',
    confirm: 'Confirm password', language: 'Langue / Language',
    tagline: 'Log in to play, beat records and find all the sites in one place.',
    noemail: 'No email needed, just a username and a password.',
    loginBtn: 'Log in', createBtn: 'Create my account', wait: 'One moment…',
    pseudoRule: 'Username: 3 to 20 characters (letters, digits, _ or -).',
    pwShort: 'Password: 6 characters minimum.', pwMismatch: "The two passwords don't match.",
    badLogin: 'Wrong username or password.', taken: 'This username is already taken.',
    confirmOff: 'Sign-up blocked: turn off "Confirm email" in Supabase (Authentication > Providers > Email).',
    connected: 'Logged in as', logout: 'Log out', backHome: 'Back to home',
    hello: 'Hi, ready to play?', helloSub: "Pick a game, beat the record and visit the community's sites.",
    games: 'Games', sites: 'Sites', pages: 'Web pages',
    bestPlayer: 'BEST PLAYER', noBest: 'Nobody yet', play: 'Play',
    openSite: 'Open site', openPage: 'Open page', unavailable: 'Unavailable', available: 'Available',
    noSites: 'No sites yet.', noPages: 'No pages yet.',
    level: 'Level', pts: 'pts',
    maintTitle: 'Under maintenance', maintText: "We're fixing a few things. Come back in a little while.",
    maintEn: 'En maintenance. Reviens bientôt.', opLink: 'Operator? Log in',
    bannedTitle: 'You have been banned', bannedText: 'Your access is temporarily blocked.',
    remaining: 'TIME LEFT', reason: 'Reason:',
    loadingGame: 'Loading game…', tip: 'TIP',
    noProfile: 'Your profile was not found. Log out and log in again.',
    // hint / forgotten password / operator
    hintTitle: 'Afraid of forgetting your password?',
    hintText: "Give yourself a hint or a question to ask yourself, with the answer. Don't write your password as is: just enough to remember it.",
    hintQ: 'Hint or question', hintQph: 'E.g. Name of my first dog?',
    hintA: 'Answer', hintAph: 'E.g. Rex',
    hintSave: 'Save', hintLater: 'Later', hintNeed: 'Fill in the hint and the answer.',
    forgot: 'Forgot password?', forgotTitle: 'Forgot password',
    forgotText: 'Enter your username: we will show you the hint you gave yourself.',
    forgotFind: 'Show my hint', forgotShow: 'Show the answer', forgotAnswer: 'Answer:',
    forgotNone: 'No hint saved for this username. If you lost your password, contact the operator.',
    close: 'Close',
    opLoginTitle: 'Operator area', opLoginText: 'Enter the operator password.', opLoginGo: 'Enter',
    opBadPw: 'Wrong password.', opNotOp: 'This account is not an operator yet (see README, step 4).',
    opLinkAuth: 'Operator area', playerMode: 'Player mode',
    // guest mode
    guestBtn: 'Play as guest', guestName: 'Guest', guestTitle: 'Guest mode',
    guestWarn: "Warning: in guest mode your progress is not saved and your score is not added to the leaderboard. If you reload or close the page, everything is lost. No account or server is used to play.",
    guestBar: 'Guest mode: progress not saved, score not on the leaderboard.',
    guestGo: 'Got it, play', guestCreate: 'Create an account', guestLeave: 'Create an account / Log in',
    guestNoSites: 'Sites and web pages need an account (guest mode does not connect to any server).',


    'g.pause': 'Pause', 'g.resume': 'Resume', 'g.restart': 'Play again', 'g.score': 'Score', 'g.record': 'Record',
    'g.gameover': 'Game over!', 'g.newrecord': 'New record!', 'g.start': 'Tap to start',
    'g.level': 'Level', 'g.next': 'Next level', 'g.retry': 'Retry', 'g.done': 'Level complete!',
    'g.flipped': 'The truck flipped over', 'g.fell': 'You fell in the water', 'g.alldone': 'Well done, all levels are finished!',
    'g.gas': 'Gas', 'g.brake': 'Brake', 'g.menu': 'Menu',
    'g.snakeHelp': 'Arrow keys, WASD or swipe to steer the snake. Space or P = pause.',
    'g.monsterHelp': 'Right arrow / D = gas. Left arrow / A = brake. In the air, gas = nose up, brake = nose down. Reach the sign!',
  },
};
const urlLang = () => (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';
const S = {
  session: null, profile: null, maintenance: false, lang: urlLang(), mode: 'login', signupLang: urlLang(),
  opLogin: false, guest: false, gate: null, timers: [], game: null, op: null, msg: '',
};
const t = (k) => (T[S.lang] && T[S.lang][k]) ?? T.fr[k] ?? k;

/* ====================== outils ====================== */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root = document) => root.querySelector(sel);
const pseudoToEmail = (p) => p.toLowerCase() + '@gamermaster.app';
const OP_PSEUDO = 'Noln_mry'; // pseudo du compte opérateur (aussi son pseudo en mode joueur)
const isOp = () => S.profile && S.profile.role === 'operator';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function ago(ts) {
  const s = Math.max(0, Math.round((Date.now() - new Date(ts)) / 1000));
  const rtf = new Intl.RelativeTimeFormat(S.lang, { numeric: 'auto' });
  if (s < 60) return rtf.format(-s, 'second');
  if (s < 3600) return rtf.format(-Math.round(s / 60), 'minute');
  if (s < 86400) return rtf.format(-Math.round(s / 3600), 'hour');
  return rtf.format(-Math.round(s / 86400), 'day');
}
function remaining(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  if (d > 0) return `${d} j ${h} h`;
  if (h > 0) return `${h} h ${String(m).padStart(2, '0')} min`;
  return `${m} min ${String(x).padStart(2, '0')} s`;
}
function slugify(s) {
  let r = String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  if (r.length < 3) r = 'page';
  return r + '-' + Math.random().toString(36).slice(2, 6);
}
function every(fn, ms) { const id = setInterval(fn, ms); S.timers.push(id); return id; }
function cleanup() {
  S.timers.forEach(clearInterval); S.timers = [];
  if (S.game && S.game.destroy) { try { S.game.destroy(); } catch (e) {} }
  S.game = null;
}
function setTitle(x) { document.title = x ? x + ' – Gamer Master' : 'Gamer Master – Jeux gratuits en ligne'; }
function setLangAttr() { document.documentElement.lang = S.lang; }

function cageSvg(locked) {
  const bars = [124, 178, 232, 286, 340, 394, 448].map((x) => `<rect x="${x}" y="70" width="12" height="380" rx="5"/>`).join('');
  const lock = locked
    ? '<rect x="268" y="270" width="64" height="52" rx="8" fill="#F59E0B"/><path d="M280 270 V252 a20 20 0 0 1 40 0 V270" fill="none" stroke="#B45309" stroke-width="8"/><circle cx="300" cy="294" r="7" fill="#7C2D12"/>'
    : '';
  return `<svg viewBox="0 0 600 520" role="img" aria-label="${locked ? 'Serpent enfermé, cage cadenassée' : 'Serpent dans une cage'}">
<ellipse cx="300" cy="480" rx="220" ry="18" fill="#E1E7F0"/>
<g class="sn">
<path d="M190 420 C150 380 230 340 300 360 C380 380 430 340 400 300 C370 260 250 270 250 230 C250 190 330 190 340 160" fill="none" stroke="#1E40AF" stroke-width="36" stroke-linecap="round"/>
<path d="M190 420 C150 380 230 340 300 360 C380 380 430 340 400 300 C370 260 250 270 250 230 C250 190 330 190 340 160" fill="none" stroke="#3B6FE8" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 26"/>
<ellipse cx="348" cy="140" rx="34" ry="28" fill="#2563EB"/>
<circle cx="338" cy="134" r="8" fill="#fff"/><circle cx="360" cy="134" r="8" fill="#fff"/>
<circle cx="339" cy="135" r="4" fill="#0F1B33"/><circle cx="361" cy="135" r="4" fill="#0F1B33"/>
<path class="tg" d="M348 166 L348 186 M348 186 L340 196 M348 186 L356 196" stroke="#DC2626" stroke-width="3" fill="none" stroke-linecap="round"/>
</g>
<g class="cg">
<rect x="110" y="70" width="380" height="14" rx="5" fill="#1E3A8A"/><rect x="110" y="440" width="380" height="18" rx="5" fill="#1E3A8A"/>
<g fill="#1E3A8A">${bars}</g>
<rect x="270" y="30" width="60" height="40" rx="8" fill="#1E3A8A"/><rect x="288" y="12" width="24" height="26" rx="12" fill="none" stroke="#1E3A8A" stroke-width="8"/>
${lock}
</g></svg>`;
}

/* ====================== état et accès ====================== */
async function refreshStatus() {
  if (S.guest) return; // invité : aucun appel serveur
  try {
    const { data: m } = await sb.from('settings').select('value').eq('key', 'maintenance').maybeSingle();
    S.maintenance = !!(m && m.value && m.value.on);
  } catch (e) {}
  if (S.session) {
    try {
      const { data: p } = await sb.from('profiles').select('*').eq('id', S.session.user.id).maybeSingle();
      S.profile = p || null;
      if (p) S.lang = p.lang;
    } catch (e) {}
  }
}
function gate() {
  if (S.guest) return 'app'; // invité : pas de serveur, pas de maintenance ni de bannissement
  const p = S.profile;
  if (S.session && p && p.banned_until && new Date(p.banned_until) > new Date()) return 'banned';
  const op = p && p.role === 'operator';
  if (S.maintenance && !op) return (S.session || !S.opLogin) ? 'maintenance' : 'login';
  if (!S.session && !S.guest) return 'login';
  if (!p) return 'noprofile';
  return 'app';
}

async function route() {
  cleanup();
  setLangAttr();
  const g = gate();
  S.gate = g;
  if (g === 'banned') return viewBanned();
  if (g === 'maintenance') return viewMaintenance();
  if (g === 'login') return viewAuth();
  if (g === 'noprofile') return viewNoProfile();
  const h = location.hash.replace(/^#\/?/, '');
  if (h === 'operator' && isOp()) return viewOperator();
  if (h.startsWith('play/')) return viewGame(h.slice(5));
  return viewHome();
}

/* ====================== écrans simples ====================== */
function viewNoProfile() {
  setTitle('');
  app.innerHTML = `<main class="boot"><p>${esc(t('noProfile'))}</p><button class="btn" data-act="logout">${esc(t('logout'))}</button></main>`;
}

function viewMaintenance() {
  setTitle(t('maintTitle'));
  app.innerHTML = `<main class="state"><div>${cageSvg(false)}</div><div class="txt">
<div class="brandline"><img src="logo.png" alt="">Gamer Master</div>
<h1>${esc(t('maintTitle'))}</h1><p>${esc(t('maintText'))}</p>
<p style="font-size:16px">${esc(T.en.maintText === t('maintText') ? T.fr.maintText : T.en.maintText)}</p>
<div style="font-size:15px;color:var(--muted)">by Noln_mry</div>
${S.session ? `<div><button class="btn ghost small" data-act="logout">${esc(t('logout'))}</button></div>` : `<div><a href="#/" class="btn ghost small" data-act="oplogin">${esc(t('opLink'))}</a></div>`}
</div></main>`;
  every(async () => { await refreshStatus(); if (gate() !== S.gate) route(); }, 20000);
}

function viewBanned() {
  setTitle(t('bannedTitle'));
  const until = new Date(S.profile.banned_until);
  app.innerHTML = `<main class="state"><div>${cageSvg(true)}</div><div class="txt">
<div class="brandline"><img src="logo.png" alt="">Gamer Master</div>
<h1 style="color:#B91C1C">${esc(t('bannedTitle'))}</h1><p>${esc(t('bannedText'))}</p>
<div class="timer"><small>${esc(t('remaining'))}</small><b id="left">${remaining(until - Date.now())}</b>
${S.profile.ban_reason ? `<span>${esc(t('reason'))} ${esc(S.profile.ban_reason)}</span>` : ''}</div>
<div style="font-size:15px;color:var(--muted)">by Noln_mry</div>
<div><button class="btn ghost small" data-act="logout">${esc(t('logout'))}</button></div></div></main>`;
  every(async () => {
    const left = until - Date.now();
    const el = $('#left');
    if (el) el.textContent = remaining(left);
    if (left <= 0) { await refreshStatus(); route(); }
  }, 1000);
  every(async () => { await refreshStatus(); if (gate() !== 'banned') route(); }, 20000);
}

/* ====================== connexion ====================== */
function viewAuth() {
  setTitle('');
  const su = S.mode === 'signup';
  app.innerHTML = `<main class="auth">
<div class="intro"><img src="logo.png" alt="Logo Gamer Master"><h1>Gamer Master</h1><p>${esc(t('tagline'))}</p><div style="color:var(--muted)">by Noln_mry</div></div>
<form class="box" data-form="auth" novalidate>
<div class="tabs" role="tablist">
<button type="button" data-act="mode" data-mode="login" class="${su ? '' : 'on'}">${esc(t('signin'))}</button>
<button type="button" data-act="mode" data-mode="signup" class="${su ? 'on' : ''}">${esc(t('signup'))}</button></div>
${S.msg ? `<div class="msg err">${esc(S.msg)}</div>` : ''}
<div class="field"><label for="f-pseudo">${esc(t('pseudo'))}</label><input id="f-pseudo" type="text" autocomplete="username" autocapitalize="off" maxlength="20" placeholder="ton_pseudo"></div>
<div class="field"><label for="f-pw">${esc(t('password'))}</label><input id="f-pw" type="password" autocomplete="${su ? 'new-password' : 'current-password'}" placeholder="••••••••"></div>
${su ? `<div class="field"><label for="f-pw2">${esc(t('confirm'))}</label><input id="f-pw2" type="password" autocomplete="new-password" placeholder="••••••••"></div>
<div class="field"><label>${esc(T.fr.language)}</label><div class="langpick">
<button type="button" data-act="signlang" data-l="fr" class="${S.signupLang === 'fr' ? 'on' : ''}">Français</button>
<button type="button" data-act="signlang" data-l="en" class="${S.signupLang === 'en' ? 'on' : ''}">English</button></div></div>` : ''}
<button class="btn green big block" type="submit" id="f-go">${esc(su ? t('createBtn') : t('loginBtn'))}</button>
<button type="button" class="btn ghost big block" style="margin-top:10px" data-act="guest">${esc(t('guestBtn'))}</button>
<div class="fine">${esc(t('noemail'))}</div>
<div class="fine">${su ? '' : `<a href="#/" data-act="forgot">${esc(t('forgot'))}</a> · `}<a href="#/" data-act="oplogin">${esc(t('opLinkAuth'))}</a></div></form></main>`;
}

async function doAuth() {
  const pseudo = $('#f-pseudo').value.trim();
  const pw = $('#f-pw').value;
  const su = S.mode === 'signup';
  const btn = $('#f-go');
  const fail = (m) => { S.msg = m; viewAuth(); $('#f-pseudo').value = pseudo; };
  if (!/^[A-Za-z0-9_-]{3,20}$/.test(pseudo)) return fail(t('pseudoRule'));
  if (pw.length < 6) return fail(t('pwShort'));
  if (su && pw !== $('#f-pw2').value) return fail(t('pwMismatch'));
  btn.disabled = true; btn.textContent = t('wait');
  try {
    if (su) {
      const { data, error } = await sb.auth.signUp({
        email: pseudoToEmail(pseudo), password: pw,
        options: { data: { pseudo, lang: S.signupLang } },
      });
      if (error) return fail(/registered|exists|database/i.test(error.message) ? t('taken') : t('errPrefix') + error.message);
      if (!data.session) return fail(t('confirmOff'));
      S.session = data.session;
    } else {
      const { data, error } = await sb.auth.signInWithPassword({ email: pseudoToEmail(pseudo), password: pw });
      if (error) return fail(t('badLogin'));
      S.session = data.session;
    }
    S.guest = false; S.msg = ''; S.mode = 'login';
    await refreshStatus();
    location.hash = '#/';
    route();
    if (gate() === 'app') openHintModal();
  } catch (e) {
    fail(t('errPrefix') + (e.message || e));
  }
}

/* ====================== barre du haut ====================== */
function topbar() {
  const p = S.profile;
  return `<header class="topbar"><a class="brand" href="#/"><img src="logo.png" alt=""><span>Gamer Master</span></a>
<nav class="nav"><span class="me">${esc(t('connected'))} <b>${esc(S.guest ? t('guestName') : p.pseudo)}</b>${S.guest ? ' <span class="pill off">' + esc(t('guestTitle')) + '</span>' : ''}${isOp() ? ' <span class="pill op">Opérateur</span>' : ''}</span>
<button class="btn ghost small" data-act="lang">${S.lang === 'fr' ? 'English' : 'Français'}</button>
${isOp() ? (/^#\/?operator$/.test(location.hash) ? `<a class="btn small green" href="#/">${esc(t('playerMode'))}</a>` : `<a class="btn small" href="#/operator">${esc(t('op.space'))}</a>`) : ''}
<button class="btn ghost small" data-act="logout">${esc(S.guest ? t('guestLeave') : t('logout'))}</button></nav></header>${S.guest ? `<div class="guestbar">${esc(t('guestBar'))}</div>` : ''}`;
}
const footer = () => `<footer class="wrap footer"><div>Gamer Master</div><div>by Noln_mry</div></footer>`;

/* ====================== accueil ====================== */
const GAMES = [
  { id: 'monster', name: 'Monster Climb', bg: 'linear-gradient(135deg,#1E3A8A,#2563EB)', fmt: (v) => `${t('level')} ${v}` },
  { id: 'snake', name: 'Snake', bg: 'linear-gradient(135deg,#15803D,#4CC463)', fmt: (v) => `${v} ${t('pts')}` },
];
const GAME_DESC = {
  fr: { monster: 'Conduis ton camion niveau après niveau sans tomber.', snake: 'Mange les pommes et grandis sans te mordre.' },
  en: { monster: 'Drive your truck level after level without falling.', snake: 'Eat the apples and grow without biting yourself.' },
};
const GAME_TAG = { fr: { monster: 'Jeu de camion 3D par niveaux', snake: 'Snake' }, en: { monster: '3D truck game, level by level', snake: 'Snake' } };

async function loadBests() {
  const out = {};
  if (S.guest) { GAMES.forEach((g) => { out[g.id] = null; }); return out; }
  await Promise.all(GAMES.map(async (g) => {
    const { data } = await sb.from('scores').select('pseudo,score').eq('game', g.id).order('score', { ascending: false }).limit(1);
    out[g.id] = data && data[0] ? data[0] : null;
  }));
  return out;
}

async function viewHome() {
  setTitle('');
  app.innerHTML = topbar() + `<div class="wrap"><div class="hero"><h1>${esc(t('hello'))}</h1><p>${esc(t('helloSub'))}</p></div><p class="empty">…</p></div>`;
  const [bests, linksRes] = await Promise.all([loadBests(), S.guest ? { data: [] } : sb.from('links').select('*').order('created_at')]);
  if (S.gate !== 'app' || location.hash.replace(/^#\/?/, '') !== '') return;
  const links = linksRes.data || [];
  const card = (l, label) => `<div class="card"><div class="head"><h3>${esc(l.name)}</h3><span class="pill ${l.available ? 'ok' : 'off'}">${esc(l.available ? t('available') : t('unavailable'))}</span></div>
${l.description ? `<div class="desc">${esc(l.description)}</div>` : ''}
${l.available ? `<button class="btn blue block" data-act="open" data-id="${l.id}">${esc(label)}</button>` : `<button class="btn gray block" disabled>${esc(t('unavailable'))}</button>`}</div>`;
  const sites = links.filter((l) => l.kind === 'site');
  const pages = links.filter((l) => l.kind === 'page');
  app.innerHTML = topbar() + `<div class="wrap">
<div class="hero"><h1>${esc(t('hello'))}</h1><p>${esc(t('helloSub'))}</p></div>
<section class="block" id="jeux"><h2>${esc(t('games'))}</h2><div class="grid games">
${GAMES.map((g) => { const b = bests[g.id]; return `<div class="card">
<div class="thumb" style="background:${g.bg}">${esc(GAME_TAG[S.lang][g.id])}</div>
<div><h3 style="font-size:26px">${esc(g.name)}</h3><div class="desc" style="font-size:16px">${esc(GAME_DESC[S.lang][g.id])}</div></div>
<div class="best"><small>${esc(t('bestPlayer'))}</small><div>${b ? `<b>${esc(b.pseudo)}</b><span>${esc(g.fmt(b.score))}</span>` : `<b style="font-weight:500;color:var(--muted)">${esc(t('noBest'))}</b>`}</div></div>
<a class="btn green big block" href="#/play/${g.id}">${esc(t('play'))}</a></div>`; }).join('')}
</div></section>
${S.guest ? `<section class="block"><p class="empty">${esc(t('guestNoSites'))}</p></section>` : `<section class="block" id="sites"><h2>${esc(t('sites'))}</h2>${sites.length ? `<div class="grid">${sites.map((l) => card(l, t('openSite'))).join('')}</div>` : `<p class="empty">${esc(t('noSites'))}</p>`}</section>
<section class="block" id="pages"><h2>${esc(t('pages'))}</h2>${pages.length ? `<div class="grid">${pages.map((l) => card(l, t('openPage'))).join('')}</div>` : `<p class="empty">${esc(t('noPages'))}</p>`}</section>`}
${footer()}</div>`;
  S.links = links;
}

async function openLink(id) {
  const l = (S.links || []).find((x) => x.id === id);
  if (!l || !l.available) return;
  if (l.kind === 'page') {
    window.open('/p/' + l.slug + '/', '_blank', 'noopener');
    if (!S.guest) sb.rpc('track_click', { lid: id, is_ok: true });
    return;
  }
  window.open(l.url, '_blank', 'noopener,noreferrer'); // ouvert tout de suite (sinon le navigateur bloque)
  if (S.guest) return;
  let ok = false;
  try {
    const r = await fetch('/api/check?url=' + encodeURIComponent(l.url), { headers: { Authorization: 'Bearer ' + S.session.access_token } });
    ok = !!(await r.json()).ok;
  } catch (e) { ok = false; }
  sb.rpc('track_click', { lid: id, is_ok: ok });
}

/* ====================== jeux ====================== */
async function viewGame(id) {
  const g = GAMES.find((x) => x.id === id);
  if (!g) { location.hash = '#/'; return; }
  setTitle(g.name);
  if (!S.guest) sb.rpc('set_last_game', { g: id });

  // écran de chargement avec astuce de code
  let tip = { lang: 'HTML', title: '', body: 'Dans un paragraphe, pense à la balise <br> pour aller à la ligne.', code: '' };
  try {
    const { data } = S.guest ? { data: null } : await sb.from('tips').select('*').eq('active', true);
    if (data && data.length) tip = data[Math.floor(Math.random() * data.length)];
  } catch (e) {}
  app.innerHTML = topbar() + `<div class="loading" id="loading">
<img src="logo.png" alt="Logo Gamer Master"><h2>Gamer Master</h2><div>${esc(t('loadingGame'))}</div>
<div class="bar"><i id="bar"></i></div>
<div class="tipcard"><small>${esc(t('tip'))} ${esc(String(tip.lang).toUpperCase())}${tip.title ? ' · ' + esc(tip.title) : ''}</small><p>${esc(tip.body)}</p>${tip.code ? `<pre><code>${esc(tip.code)}</code></pre>` : ''}</div>
<div class="by">by Noln_mry</div></div>`;
  const bar = $('#bar');
  requestAnimationFrame(() => { if (bar) bar.style.width = '70%'; });
  const started = Date.now();
  let mod, bests;
  try {
    [mod, bests] = await Promise.all([import(id === 'snake' ? './snake.js' : './monster.js'), loadBests()]);
  } catch (e) {
    app.innerHTML = topbar() + `<div class="wrap"><p class="empty">${esc(t('errPrefix') + (e.message || e))}</p><a class="btn" href="#/">${esc(t('backHome'))}</a></div>`;
    return;
  }
  if (bar) bar.style.width = '100%';
  await sleep(Math.max(300, 2600 - (Date.now() - started)));
  if (S.gate !== 'app' || location.hash !== '#/play/' + id) return;

  app.innerHTML = topbar() + `<div class="gamebar"><h1>${esc(g.name)}</h1><a class="btn ghost small" href="#/">${esc(t('backHome'))}</a></div>
<div class="stage"><div class="screen" id="screen"></div></div>
<p class="help">${esc(t(id === 'snake' ? 'g.snakeHelp' : 'g.monsterHelp'))}</p>`;
  const ctx = {
    tr: (k) => t('g.' + k),
    best: bests[id],
    guest: S.guest,
    userId: S.guest ? 'guest' : S.session.user.id,
    pseudo: S.guest ? t('guestName') : S.profile.pseudo,
    storageKey: S.guest ? null : 'gm_' + id + '_' + S.session.user.id, // invité : rien n'est gardé
    async submit(score) {
      if (S.guest) return null; // invité : aucun score envoyé
      const { error } = await sb.rpc('submit_score', { g: id, s: score });
      if (error) console.warn('score non envoyé', error.message);
      const { data } = await sb.from('scores').select('pseudo,score').eq('game', id).order('score', { ascending: false }).limit(1);
      return data && data[0] ? data[0] : null;
    },
  };
  S.game = mod.mount($('#screen'), ctx);
}

/* ====================== opérateur ====================== */
async function loadOp() {
  const [links, tips, players, clicks, m] = await Promise.all([
    sb.from('links').select('*').order('created_at'),
    sb.from('tips').select('*').order('created_at'),
    sb.from('profiles').select('id,pseudo,lang,role,banned_until,ban_reason,last_game,created_at').order('created_at', { ascending: false }),
    sb.from('clicks').select('pseudo,ok,created_at,links(name)').order('created_at', { ascending: false }).limit(40),
    sb.from('settings').select('value').eq('key', 'maintenance').maybeSingle(),
  ]);
  S.op = {
    links: links.data || [], tips: tips.data || [], players: players.data || [], clicks: clicks.data || [],
    maint: !!(m.data && m.data.value && m.data.value.on),
  };
}

function opNote(text, ok) { S.opNote = { text, ok }; }

async function viewOperator() {
  setTitle(t('op.title'));
  const y = window.scrollY;
  if (!S.op) { app.innerHTML = topbar() + `<div class="wrap"><p class="empty">…</p></div>`; await loadOp(); }
  renderOperator();
  window.scrollTo(0, y);
}
async function reloadOp() { const y = window.scrollY; await loadOp(); renderOperator(); window.scrollTo(0, y); }

function renderOperator() {
  const o = S.op;
  const sites = o.links.filter((l) => l.kind === 'site');
  const pages = o.links.filter((l) => l.kind === 'page');
  const now = Date.now();
  const toggleBtn = (l) => `<button class="btn small ${l.available ? 'blue' : 'green'}" data-act="toggleLink" data-id="${l.id}">${esc(l.available ? t('makeUnavail') : t('makeAvail'))}</button>`;
  const delBtn = (id, act) => `<button class="btn small danger" data-act="${act}" data-id="${id}">${esc(t('del'))}</button>`;
  const badge = (l) => `<span class="pill ${l.available ? 'ok' : 'off'}">${esc(l.available ? t('available') : t('unavailable'))}</span>`;
  const note = S.opNote ? `<div class="msg ${S.opNote.ok ? 'okk' : 'err'}">${esc(S.opNote.text)}</div>` : '';
  S.opNote = null;
  app.innerHTML = topbar() + `<div class="wrap"><div class="op-grid">
<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center"><h1 style="font-size:40px">${esc(t('op.title'))} <span class="pill op">Opérateur</span></h1><a class="btn green" href="#/">${esc(t('playerMode'))}</a></div>
${note}

<div class="card maint"><div class="row" style="align-items:center;justify-content:space-between"><div class="grow"><h3>${esc(t('op.maint'))}</h3><div class="desc">${esc(t('op.maintText'))}</div></div>
<span class="pill ${o.maint ? 'bad' : 'ok'}">${esc(o.maint ? t('op.maintOn') : t('op.maintOff'))}</span>
<button class="btn ${o.maint ? 'green' : 'blue'}" data-act="maint">${esc(o.maint ? t('op.disableMaint') : t('op.enableMaint'))}</button></div></div>

<div><h2>${esc(t('op.sites'))}</h2><p class="sub">${esc(t('op.sitesSub'))}</p>
<form class="card" data-form="addSite"><div class="row"><div class="grow"><label for="s-name">${esc(t('name'))}</label><input id="s-name" type="text" maxlength="60"></div>
<div class="grow2"><label for="s-url">${esc(t('link'))}</label><input id="s-url" type="url" placeholder="https://"></div></div>
<div><label for="s-desc">${esc(t('desc'))}</label><input id="s-desc" type="text" maxlength="160"></div>
<div><button class="btn green" type="submit">${esc(t('add'))}</button></div></form>
<div class="list" style="margin-top:12px">${sites.map((l) => {
    const c = o.clicks.filter((k) => k.links && k.links.name === l.name).length;
    return `<div class="item"><div class="main"><b>${esc(l.name)}</b><small>${esc(l.url)}</small>${l.description ? `<small>${esc(l.description)}</small>` : ''}</div>
<span class="pill off" title="40 derniers clics">${c} clics</span>${badge(l)}<div class="actions">${toggleBtn(l)}${delBtn(l.id, 'delLink')}</div></div>`; }).join('') || `<p class="empty">${esc(t('noSites'))}</p>`}</div></div>

<div><h2>${esc(t('op.pages'))}</h2><p class="sub">${esc(t('op.pagesSub'))}</p>
<form class="card" data-form="addPage"><div class="row"><div class="grow"><label for="p-name">${esc(t('name'))}</label><input id="p-name" type="text" maxlength="60"></div>
<div class="grow2"><label for="p-desc">${esc(t('desc'))}</label><input id="p-desc" type="text" maxlength="160"></div></div>
<div class="row"><button type="button" class="btn dashed" data-act="pickFiles">${esc(t('pickFiles'))}</button>
<button type="button" class="btn dashed" data-act="pickFolder">${esc(t('pickFolder'))}</button>
<span id="p-count" class="desc"></span>
<input id="p-files" type="file" multiple class="hidden"><input id="p-folder" type="file" webkitdirectory class="hidden">
<button class="btn green" type="submit" id="p-go">${esc(t('send'))}</button></div></form>
<input id="add-files" type="file" multiple class="hidden">
<div class="list" style="margin-top:12px">${pages.map((l) => `<div class="item"><div class="main"><b>${esc(l.name)}</b>${l.description ? `<small>${esc(l.description)}</small>` : ''}<small>/p/${esc(l.slug)}/ · ${(l.files || []).length} ${esc(t('files'))}</small>
<div class="filelist">${(l.files || []).map((f) => `<span class="chip">${esc(f)}<button type="button" title="${esc(t('del'))}" aria-label="${esc(t('del'))} ${esc(f)}" data-act="delFile" data-id="${l.id}" data-file="${esc(f)}">×</button></span>`).join('')}</div></div>
${badge(l)}<div class="actions">${toggleBtn(l)}<button class="btn small ghost" data-act="addFiles" data-id="${l.id}">${esc(t('addFiles'))}</button>${delBtn(l.id, 'delLink')}</div></div>`).join('') || `<p class="empty">${esc(t('noPages'))}</p>`}</div></div>

<div><h2>${esc(t('op.tips'))}</h2><p class="sub">${esc(t('op.tipsSub'))}</p>
<form class="card" data-form="addTip"><div class="row"><div class="grow"><label for="t-lang">${esc(t('tipLang'))}</label><input id="t-lang" type="text" list="langs" placeholder="HTML" maxlength="20"><datalist id="langs"><option>HTML</option><option>CSS</option><option>JavaScript</option><option>Python</option><option>SQL</option><option>Git</option></datalist></div>
<div class="grow2"><label for="t-title">${esc(t('tipTitle'))}</label><input id="t-title" type="text" maxlength="80"></div></div>
<div><label for="t-body">${esc(t('tipBody'))}</label><textarea id="t-body" rows="3" maxlength="400"></textarea></div>
<div><label for="t-code">${esc(t('tipCode'))}</label><textarea id="t-code" class="mono" rows="2" maxlength="400"></textarea></div>
<div><button class="btn green" type="submit">${esc(t('addTip'))}</button></div></form>
<div class="list" style="margin-top:12px">${o.tips.map((x) => `<div class="item"><div class="main"><span class="langtag">${esc(String(x.lang).toUpperCase())}</span><b>${esc(x.title)}</b><small>${esc(x.body)}</small>${x.code ? `<small style="font-family:ui-monospace,monospace">${esc(x.code)}</small>` : ''}</div>
<span class="pill ${x.active ? 'ok' : 'off'}">${esc(x.active ? t('active') : t('inactive'))}</span>
<div class="actions"><button class="btn small ${x.active ? 'blue' : 'green'}" data-act="toggleTip" data-id="${x.id}">${esc(x.active ? t('deactivate') : t('activate'))}</button>${delBtn(x.id, 'delTip')}</div></div>`).join('')}</div></div>

<div><h2>${esc(t('op.players'))}</h2><p class="sub">${esc(t('op.playersSub'))}</p>
<div class="list">${o.players.map((p) => {
    const banned = p.banned_until && new Date(p.banned_until) > now;
    const me = p.id === S.profile.id;
    return `<div class="item"><div class="main"><b>${esc(p.pseudo)} ${p.role === 'operator' ? '<span class="pill op">Opérateur</span>' : ''}</b><small>${p.lang === 'en' ? 'English' : 'Français'} · ${esc(p.last_game || t('never'))}</small></div>
<span class="pill ${banned ? 'bad' : 'ok'}">${banned ? esc(t('banned') + ' · ' + remaining(new Date(p.banned_until) - now)) : esc(t('actif'))}</span>
${me ? '' : `<div class="banrow">${banned
        ? `<button class="btn small blue" data-act="unban" data-id="${p.id}">${esc(t('unban'))}</button>`
        : `<input type="text" id="reason-${p.id}" placeholder="${esc(t('banReason'))}" maxlength="120" aria-label="${esc(t('banReason'))}">
<button class="btn small ghost" data-act="ban" data-id="${p.id}" data-h="1">${esc(t('ban1'))}</button>
<button class="btn small ghost" data-act="ban" data-id="${p.id}" data-h="24">${esc(t('ban24'))}</button>
<button class="btn small ghost" data-act="ban" data-id="${p.id}" data-h="168">${esc(t('ban7'))}</button>`}</div>`}</div>`; }).join('')}</div></div>

<div><h2>${esc(t('op.clicks'))}</h2><div class="table" style="margin-top:12px"><table><thead><tr><th>${esc(t('player'))}</th><th>${esc(t('site'))}</th><th>${esc(t('when'))}</th><th>${esc(t('result'))}</th></tr></thead><tbody>
${o.clicks.map((k) => `<tr><td><b>${esc(k.pseudo)}</b></td><td>${esc(k.links ? k.links.name : '—')}</td><td>${esc(ago(k.created_at))}</td><td><span class="pill ${k.ok ? 'ok' : 'bad'}">${esc(k.ok ? t('works') : t('down'))}</span></td></tr>`).join('')}
</tbody></table></div></div>
</div>${footer()}</div>`;
}

async function opRun(fn, okText) {
  try {
    await fn();
    if (okText) opNote(okText, true);
  } catch (e) {
    opNote(t('errPrefix') + (e.message || e), false);
  }
  await reloadOp();
}
function must(res) { if (res && res.error) throw new Error(res.error.message); return res; }

function relPath(file) {
  let p = file.webkitRelativePath ? file.webkitRelativePath.split('/').slice(1).join('/') : file.name;
  p = p.replace(/^\/+/, '');
  if (!p || p.split('/').some((s) => s === '..')) throw new Error('nom de fichier refusé : ' + file.name);
  return p;
}
async function uploadFiles(slug, fileList, onProgress) {
  const done = [];
  let i = 0;
  for (const f of fileList) {
    const rel = relPath(f);
    const { error } = await sb.storage.from('pages').upload(slug + '/' + rel, f, { upsert: true, contentType: f.type || undefined });
    if (error) throw new Error(rel + ' : ' + error.message + ' (évite accents et caractères spéciaux dans les noms)');
    done.push(rel);
    onProgress && onProgress(++i, fileList.length);
  }
  return done;
}

const actions = {
  logout: async () => { closeModal(); const wasGuest = S.guest; S.guest = false; if (!wasGuest) await sb.auth.signOut(); S.session = null; S.profile = null; S.op = null; S.opLogin = false; S.mode = 'login'; S.msg = ''; location.hash = '#/'; route(); },
  lang: async () => {
    const l = S.lang === 'fr' ? 'en' : 'fr';
    if (!S.guest) await sb.rpc('set_lang', { l });
    S.lang = l; if (S.profile) S.profile.lang = l;
    route();
  },
  mode: (el) => { S.mode = el.dataset.mode; S.msg = ''; viewAuth(); },
  signlang: (el) => { S.signupLang = el.dataset.l; S.lang = el.dataset.l; S.msg = ''; setLangAttr(); const p = $('#f-pseudo').value; viewAuth(); $('#f-pseudo').value = p; },
  oplogin: (el, e) => { e.preventDefault(); openOpModal(); },
  forgot: (el, e) => { e.preventDefault(); openForgotModal(); },
  guest: () => {
    S.guest = true; S.session = null; S.msg = '';
    S.profile = { id: 'guest', pseudo: 'Invité', role: 'player', lang: S.lang };
    location.hash = '#/';
    route();
    if (gate() === 'app') openGuestModal();
  },
  open: (el) => openLink(el.dataset.id),

  maint: () => opRun(async () => {
    must(await sb.from('settings').upsert({ key: 'maintenance', value: { on: !S.op.maint } }));
  }),
  toggleLink: (el) => opRun(async () => {
    const l = S.op.links.find((x) => x.id === el.dataset.id);
    must(await sb.from('links').update({ available: !l.available }).eq('id', l.id));
  }),
  delLink: (el) => {
    if (!confirm(t('confirmDel'))) return;
    return opRun(async () => {
      const l = S.op.links.find((x) => x.id === el.dataset.id);
      if (l.kind === 'page' && (l.files || []).length) {
        await sb.storage.from('pages').remove(l.files.map((f) => l.slug + '/' + f));
      }
      must(await sb.from('links').delete().eq('id', l.id));
    });
  },
  pickFiles: () => $('#p-files').click(),
  pickFolder: () => $('#p-folder').click(),
  addFiles: (el) => { const inp = $('#add-files'); inp.dataset.id = el.dataset.id; inp.value = ''; inp.click(); },
  delFile: (el) => {
    if (!confirm(t('confirmDel'))) return;
    return opRun(async () => {
      const l = S.op.links.find((x) => x.id === el.dataset.id);
      const f = el.dataset.file;
      await sb.storage.from('pages').remove([l.slug + '/' + f]);
      must(await sb.from('links').update({ files: (l.files || []).filter((x) => x !== f) }).eq('id', l.id));
    });
  },
  toggleTip: (el) => opRun(async () => {
    const x = S.op.tips.find((y) => y.id === el.dataset.id);
    must(await sb.from('tips').update({ active: !x.active }).eq('id', x.id));
  }),
  delTip: (el) => {
    if (!confirm(t('confirmDel'))) return;
    return opRun(async () => must(await sb.from('tips').delete().eq('id', el.dataset.id)));
  },
  ban: (el) => {
    if (!confirm(t('confirmBan'))) return;
    const reason = ($('#reason-' + el.dataset.id) || {}).value || '';
    return opRun(async () => must(await sb.rpc('ban_user', { uid: el.dataset.id, hours: parseInt(el.dataset.h, 10), reason })));
  },
  unban: (el) => opRun(async () => must(await sb.rpc('unban_user', { uid: el.dataset.id }))),
};

const forms = {
  auth: () => doAuth(),
  addSite: () => {
    const name = $('#s-name').value.trim(), url = $('#s-url').value.trim(), description = $('#s-desc').value.trim();
    if (!name) return flash(t('needName'));
    if (!/^https?:\/\/.+/i.test(url)) return flash(t('needUrl'));
    return opRun(async () => must(await sb.from('links').insert({ kind: 'site', name, url, description })), t('saved'));
  },
  addPage: async () => {
    const name = $('#p-name').value.trim(), description = $('#p-desc').value.trim();
    const files = [...$('#p-files').files, ...$('#p-folder').files];
    if (!name) return flash(t('needName'));
    if (!files.length) return flash(t('needFiles'));
    const btn = $('#p-go'); btn.disabled = true;
    const slug = slugify(name);
    return opRun(async () => {
      const rels = await uploadFiles(slug, files, (i, n) => { btn.textContent = `${t('uploading')} ${i}/${n}…`; });
      must(await sb.from('links').insert({ kind: 'page', name, description, slug, files: rels }));
    }, t('saved'));
  },
  addTip: () => {
    const lang = $('#t-lang').value.trim() || 'HTML', title = $('#t-title').value.trim(), body = $('#t-body').value.trim(), code = $('#t-code').value;
    if (!title || !body) return flash(t('needName'));
    return opRun(async () => must(await sb.from('tips').insert({ lang, title, body, code })), t('saved'));
  },
};
function flash(text) { opNote(text, false); renderOperator(); window.scrollTo(0, 0); }


/* ====================== fenêtres (indice, mot de passe oublié, opérateur) ====================== */
let modalEl = null;
function closeModal() { if (modalEl) { modalEl.remove(); modalEl = null; } }
function openModal(html) {
  closeModal();
  modalEl = document.createElement('div');
  modalEl.className = 'modal-bg';
  modalEl.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(modalEl);
  const first = modalEl.querySelector('input,button');
  if (first) first.focus();
  return modalEl;
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
const mErr = (text) => `<div class="msg err">${esc(text)}</div>`;

// Popup affiché à chaque connexion : indice ou question + réponse
function openHintModal() {
  const p = S.profile || {};
  const m = openModal(`<h2>${esc(t('hintTitle'))}</h2><p class="mtext">${esc(t('hintText'))}</p>
<div id="m-msg"></div>
<form id="m-form" novalidate>
<div class="field"><label for="m-hint">${esc(t('hintQ'))}</label><input id="m-hint" type="text" maxlength="160" placeholder="${esc(t('hintQph'))}" value="${esc(p.hint || '')}"></div>
<div class="field"><label for="m-ans">${esc(t('hintA'))}</label><input id="m-ans" type="text" maxlength="160" autocomplete="off" placeholder="${esc(t('hintAph'))}" value="${esc(p.hint_answer || '')}"></div>
<div class="mbtns"><button class="btn green" type="submit">${esc(t('hintSave'))}</button><button type="button" class="btn ghost" id="m-later">${esc(t('hintLater'))}</button></div></form>`);
  $('#m-later', m).onclick = closeModal;
  $('#m-form', m).addEventListener('submit', async (e) => {
    e.preventDefault();
    const h = $('#m-hint', m).value.trim(), a = $('#m-ans', m).value.trim();
    const msg = $('#m-msg', m);
    if (!h || !a) { msg.innerHTML = mErr(t('hintNeed')); return; }
    const { error } = await sb.rpc('set_hint', { h, a });
    if (error) { msg.innerHTML = mErr(t('errPrefix') + error.message); return; }
    if (S.profile) { S.profile.hint = h; S.profile.hint_answer = a; }
    closeModal();
  });
}

// Avertissement affiché en entrant en mode invité
function openGuestModal() {
  const m = openModal(`<h2>${esc(t('guestTitle'))}</h2><p class="mtext">${esc(t('guestWarn'))}</p>
<div class="mbtns"><button class="btn green" id="m-ok">${esc(t('guestGo'))}</button><button class="btn ghost" id="m-create">${esc(t('guestCreate'))}</button></div>`);
  $('#m-ok', m).onclick = closeModal;
  $('#m-create', m).onclick = () => { closeModal(); actions.logout(); };
}

// "Mot de passe oublié ?" : on tape son pseudo, on voit son indice, puis sa réponse
function openForgotModal() {
  const m = openModal(`<h2>${esc(t('forgotTitle'))}</h2><p class="mtext">${esc(t('forgotText'))}</p>
<form id="m-form" novalidate>
<div class="field"><label for="m-pseudo">${esc(t('pseudo'))}</label><input id="m-pseudo" type="text" autocapitalize="off" maxlength="20"></div>
<div id="m-out"></div>
<div class="mbtns"><button class="btn green" type="submit">${esc(t('forgotFind'))}</button><button type="button" class="btn ghost" id="m-close">${esc(t('close'))}</button></div></form>`);
  const pre = $('#f-pseudo');
  if (pre && pre.value) $('#m-pseudo', m).value = pre.value;
  $('#m-close', m).onclick = closeModal;
  $('#m-form', m).addEventListener('submit', async (e) => {
    e.preventDefault();
    const p = $('#m-pseudo', m).value.trim();
    const out = $('#m-out', m);
    if (!/^[A-Za-z0-9_-]{3,20}$/.test(p)) { out.innerHTML = mErr(t('pseudoRule')); return; }
    const { data, error } = await sb.rpc('get_hint', { p });
    if (error) { out.innerHTML = mErr(t('errPrefix') + error.message); return; }
    if (!data) { out.innerHTML = mErr(t('forgotNone')); return; }
    out.innerHTML = `<div class="hintbox"><small>${esc(t('hintQ').toUpperCase())}</small><b>${esc(data)}</b><div id="m-ans-box"><button type="button" class="btn ghost small" id="m-show">${esc(t('forgotShow'))}</button></div></div>`;
    $('#m-show', m).onclick = async () => {
      const r = await sb.rpc('get_hint_answer', { p });
      $('#m-ans-box', m).innerHTML = r.error || !r.data ? '' : `<span>${esc(t('forgotAnswer'))} <b>${esc(r.data)}</b></span>`;
    };
  });
}

// Connexion opérateur : seulement le mot de passe, le compte est toujours Noln_mry
function openOpModal() {
  const m = openModal(`<h2>${esc(t('opLoginTitle'))}</h2><p class="mtext">${esc(t('opLoginText'))}</p>
<div id="m-msg"></div>
<form id="m-form" novalidate>
<div class="field"><label for="m-oppw">${esc(t('password'))}</label><input id="m-oppw" type="password" autocomplete="current-password" placeholder="••••••••"></div>
<div class="mbtns"><button class="btn green" type="submit" id="m-go">${esc(t('opLoginGo'))}</button><button type="button" class="btn ghost" id="m-close">${esc(t('close'))}</button></div></form>`);
  $('#m-close', m).onclick = closeModal;
  $('#m-form', m).addEventListener('submit', async (e) => {
    e.preventDefault();
    const pw = $('#m-oppw', m).value;
    const msg = $('#m-msg', m), btn = $('#m-go', m);
    btn.disabled = true;
    const { data, error } = await sb.auth.signInWithPassword({ email: pseudoToEmail(OP_PSEUDO), password: pw });
    if (error) { msg.innerHTML = mErr(t('opBadPw')); btn.disabled = false; return; }
    S.session = data.session; S.guest = false;
    await refreshStatus();
    if (!isOp()) {
      await sb.auth.signOut(); S.session = null; S.profile = null;
      msg.innerHTML = mErr(t('opNotOp')); btn.disabled = false; return;
    }
    closeModal();
    S.msg = ''; S.mode = 'login';
    location.hash = '#/operator';
    route();
    if (gate() === 'app') openHintModal();
  });
}

/* ====================== événements ====================== */
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el && actions[el.dataset.act]) actions[el.dataset.act](el, e);
});
app.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  forms[f.dataset.form] && forms[f.dataset.form]();
});
app.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'p-files' || el.id === 'p-folder') {
    const n = $('#p-files').files.length + $('#p-folder').files.length;
    $('#p-count').textContent = n ? `${n} ${t('files')}` : '';
  }
  if (el.id === 'add-files' && el.files.length) {
    const id = el.dataset.id;
    const list = [...el.files];
    opRun(async () => {
      const l = S.op.links.find((x) => x.id === id);
      const rels = await uploadFiles(l.slug, list);
      const merged = [...new Set([...(l.files || []), ...rels])];
      must(await sb.from('links').update({ files: merged }).eq('id', id));
    }, t('saved'));
  }
});

/* ====================== démarrage ====================== */
async function boot() {
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  await refreshStatus();
  sb.auth.onAuthStateChange((ev, sess) => { S.session = sess; });
  window.addEventListener('hashchange', route);
  route();
  setInterval(async () => {
    if (S.gate === 'app' || S.gate === 'login') {
      const before = S.gate;
      await refreshStatus();
      if (gate() !== before) route();
    }
  }, 30000);
}
boot();
