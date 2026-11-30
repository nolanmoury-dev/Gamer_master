// Vérifie si un site répond. Appelé quand un joueur clique sur un site.
// Variables Vercel à créer : SUPABASE_URL et SUPABASE_ANON_KEY

const PRIVATE_HOST = /^(localhost|.*\.local|.*\.internal|127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$|\[?f[cd][0-9a-f]{2}:)/i;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return res.status(500).json({ ok: false, error: 'config manquante' });
  }

  // Seuls les joueurs connectés peuvent utiliser cette vérification
  const auth = req.headers.authorization || '';
  try {
    const u = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: auth },
    });
    if (!u.ok) return res.status(401).json({ ok: false, error: 'non connecté' });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'auth injoignable' });
  }

  let target;
  try {
    target = new URL(String(req.query.url || ''));
  } catch (e) {
    return res.status(400).json({ ok: false, error: 'lien invalide' });
  }
  if (!/^https?:$/.test(target.protocol) || PRIVATE_HOST.test(target.hostname)) {
    return res.status(400).json({ ok: false, error: 'lien refusé' });
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const r = await fetch(target.href, {
      method: 'GET',
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'User-Agent': 'GamerMasterCheck/1.0' },
    });
    try { r.body && r.body.cancel && r.body.cancel(); } catch (e) {}
    return res.status(200).json({ ok: r.status < 400, status: r.status });
  } catch (e) {
    return res.status(200).json({ ok: false, status: 0 });
  } finally {
    clearTimeout(timer);
  }
};
