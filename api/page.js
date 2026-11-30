// Sert les pages web envoyées par l'opérateur : /p/<slug>/...
// Une page indisponible renvoie une erreur. Variables Vercel : SUPABASE_URL, SUPABASE_ANON_KEY

const TYPES = {
  html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8', json: 'application/json; charset=utf-8',
  txt: 'text/plain; charset=utf-8', xml: 'application/xml; charset=utf-8',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
  webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', avif: 'image/avif',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf',
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', mp4: 'video/mp4', webm: 'video/webm',
  wasm: 'application/wasm', pdf: 'application/pdf',
};

function message(res, code, text) {
  res.status(code).setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Gamer Master</title><body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#0F1B33">' +
    '<div style="text-align:center;padding:24px"><h1 style="margin:0 0 8px">' + text + '</h1><p style="color:#43506B">Gamer Master — by Noln_mry</p></div></body>');
}

module.exports = async (req, res) => {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return message(res, 500, 'Configuration manquante');

  const slug = String(req.query.slug || '');
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) return message(res, 404, 'Page introuvable');

  let rel = req.query.path;
  if (Array.isArray(rel)) rel = rel.join('/');
  rel = String(rel || '').replace(/^\/+/, '');
  if (rel.split('/').some((s) => s === '..' || s === '.')) return message(res, 400, 'Chemin refusé');

  // La page existe-t-elle et est-elle disponible ?
  let link;
  try {
    const r = await fetch(
      SUPABASE_URL + '/rest/v1/links?kind=eq.page&slug=eq.' + slug + '&select=available,files&limit=1',
      { headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY } }
    );
    link = (await r.json())[0];
  } catch (e) {
    return message(res, 502, 'Service indisponible');
  }
  if (!link) return message(res, 404, 'Page introuvable');
  if (!link.available) return message(res, 503, 'Cette page est indisponible pour le moment');

  const files = Array.isArray(link.files) ? link.files : [];
  if (!rel) rel = files.includes('index.html') ? 'index.html' : (files.find((f) => /\.html?$/i.test(f)) || 'index.html');

  const url = SUPABASE_URL + '/storage/v1/object/public/pages/' + slug + '/' +
    rel.split('/').map(encodeURIComponent).join('/');
  let file;
  try {
    file = await fetch(url);
  } catch (e) {
    return message(res, 502, 'Fichier injoignable');
  }
  if (!file.ok) return message(res, 404, 'Fichier introuvable');

  const ext = (rel.split('.').pop() || '').toLowerCase();
  const type = TYPES[ext] || 'application/octet-stream';
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (type.startsWith('text/html')) {
    // La page tourne isolée : elle ne peut pas toucher à la session du site.
    res.setHeader('Content-Security-Policy', 'sandbox allow-scripts allow-forms allow-popups allow-modals allow-downloads');
  }
  res.status(200).send(Buffer.from(await file.arrayBuffer()));
};
