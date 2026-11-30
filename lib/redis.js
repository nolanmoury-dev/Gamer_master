// Petit client Upstash Redis (REST), sans dépendance.
// Variables Vercel : UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN
// (les noms KV_REST_API_URL / KV_REST_API_TOKEN de l'intégration Vercel marchent aussi)

const URL_ = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/$/, '');
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';

// Toutes les clés de Gamer Master commencent par "gm:" : tu peux donc réutiliser
// la même base Upstash que ton autre jeu sans rien mélanger.
const k = (name) => 'gm:' + name;

async function call(path, body) {
  if (!URL_ || !TOKEN) throw new Error('Upstash non configuré (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)');
  const r = await fetch(URL_ + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return r.json();
}

async function cmd(...args) {
  const j = await call('', args);
  if (j.error) throw new Error(j.error);
  return j.result;
}

async function pipe(list) {
  if (!list.length) return [];
  const j = await call('/pipeline', list);
  if (!Array.isArray(j)) throw new Error((j && j.error) || 'Upstash');
  return j.map((x) => { if (x.error) throw new Error(x.error); return x.result; });
}

module.exports = { cmd, pipe, k };
