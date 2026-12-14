const { verifier, repondre } = require('../session');
const plafond = 2_500_000;

async function identite(ressource, client) {
  const url = new URL(process.env.IDENTITY_ENDPOINT);
  url.searchParams.set('api-version', '2019-08-01');
  url.searchParams.set('resource', ressource);
  if (client) url.searchParams.set('client_id', client);
  const resultat = await fetch(url, {
    headers: { 'X-IDENTITY-HEADER': process.env.IDENTITY_HEADER },
    signal: AbortSignal.timeout(4000), redirect: 'error',
  });
  if (!resultat.ok) throw new Error();
  const { access_token, expires_on } = await resultat.json();
  if (!access_token || !(Number(expires_on) * 1000 > Date.now() + 30000)) throw new Error();
  return access_token;
}

// Un fichier par mois UTC. Une écriture concurrente oblige à relire le solde.
async function reserver(nombre) {
  const compte = process.env.LECTEUR_STOCKAGE;
  if (!compte || !/^[a-z0-9]{3,24}$/.test(compte)) throw new Error();
  const stockage = await identite('https://storage.azure.com/');
  for (let tentative = 0; tentative < 4; tentative++) {
    const mois = new Date().toISOString().slice(0, 7);
    const url = 'https://' + compte + '.blob.core.windows.net/lecture/' + mois + '.json';
    const headers = { Authorization: 'Bearer ' + stockage, 'x-ms-version': '2023-11-03',
      'x-ms-date': new Date().toUTCString() };
    const options = { signal: AbortSignal.timeout(3000), redirect: 'error' };
    const lecture = await fetch(url, { ...options, headers });
    const creation = lecture.status === 404 && lecture.headers.get('x-ms-error-code') === 'BlobNotFound';
    const etag = lecture.headers.get('etag');
    if (!creation && (!lecture.ok || !etag)) throw new Error();
    const total = creation ? 0 : await lecture.json();
    if (!Number.isSafeInteger(total) || total < 0) throw new Error();
    if (total + nombre > plafond) return false;
    const condition = creation ? { 'If-None-Match': '*' } : { 'If-Match': etag };
    const ecriture = await fetch(url, { ...options, method: 'PUT', body: String(total + nombre),
      headers: { ...headers, ...condition, 'x-ms-blob-type': 'BlockBlob', 'Content-Type': 'application/json' } });
    if (ecriture.ok) return mois === new Date().toISOString().slice(0, 7);
    if (![409, 412].includes(ecriture.status)) throw new Error();
  }
  throw new Error();
}

module.exports = async function lecture(_contexte, req) {
  try {
    const { billet, nombre } = req.body ?? {};
    if (!verifier(billet)) return repondre(401);
    if (!Number.isSafeInteger(nombre) || nombre <= 0) return repondre(400);
    const domaine = process.env.LECTEUR_DOMAINE;
    const client = process.env.LECTEUR_IDENTITE;
    if (!domaine || !client) throw new Error();
    // Seule l’identité dédiée au lecteur peut sortir de la fonction.
    if (!await reserver(nombre)) return repondre(429);
    const jeton = await identite('https://cognitiveservices.azure.com/', client);
    return repondre(200, { domaine, jeton });
  } catch {
    return repondre(503);
  }
};
