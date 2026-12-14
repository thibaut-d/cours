const { createHmac } = require('node:crypto');
const { isIP } = require('node:net');
const { verifier, repondre } = require('../session');

function source(headers, jour) {
  // Dernier saut ajouté par le frontal Azure. Même limite partagée si absent.
  const brut = headers['x-forwarded-for']?.split(',').pop().trim() ?? '';
  const ip = isIP(brut) ? brut : brut.replace(/^\[([a-f0-9:]+)\]:\d+$/i, '$1').replace(/^(\d+\.\d+\.\d+\.\d+):\d+$/, '$1');
  const adresse = isIP(ip) === 6 ? new URL('http://[' + ip + ']/').hostname : isIP(ip) ? ip : 'inconnue';
  return createHmac('sha256', process.env.LECTEUR_SECRET)
    .update(jour + '/' + adresse).digest('hex').slice(0, 24);
}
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
async function reserver(nombre, entetes) {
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
    const precedent = creation ? 0 : await lecture.json();
    // Les anciens compteurs contiennent seulement le nombre de caractères.
    const total = typeof precedent === 'number' ? precedent : precedent.total;
    if (!Number.isSafeInteger(total) || total < 0) throw new Error();
    if (total + nombre > plafond) return false;
    const minute = Math.floor(Date.now() / 60000);
    const jour = Math.floor(minute / 1440);
    const rythme = precedent.minute === minute ? precedent : { appels: 0, caracteres: 0 };
    const sources = precedent.jour === jour ? precedent.sources : {};
    const cle = source(entetes, jour);
    const origine = sources[cle] ?? { caracteres: 0 };
    const appels = origine.minute === minute ? origine.appels : 0;
    if (rythme.appels >= 120 || rythme.caracteres + nombre > 100000 ||
        appels >= 20 || origine.caracteres + nombre > 40000 ||
        (!sources[cle] && Object.keys(sources).length >= 5000)) return 'rythme';
    sources[cle] = { minute, appels: appels + 1, caracteres: origine.caracteres + nombre };
    const body = JSON.stringify({ total: total + nombre, jour, minute, appels: rythme.appels + 1,
      caracteres: rythme.caracteres + nombre, sources });
    const condition = creation ? { 'If-None-Match': '*' } : { 'If-Match': etag };
    const ecriture = await fetch(url, { ...options, method: 'PUT', body,
      headers: { ...headers, ...condition, 'x-ms-blob-type': 'BlockBlob', 'Content-Type': 'application/json' } });
    if (ecriture.ok) return mois === new Date().toISOString().slice(0, 7);
    if (![409, 412].includes(ecriture.status)) throw new Error();
  }
  throw new Error();
}

module.exports = async function lecture(_contexte, req) {
  try {
    const { nombre } = req.body ?? {};
    if (req.headers?.origin !== 'https://seedwy.com') return repondre(403);
    if (process.env.LECTEUR_PUBLIC !== '1' && !verifier(req.body?.billet)) return repondre(401);
    if (!Number.isSafeInteger(nombre) || nombre <= 0 || nombre > 20000) return repondre(400);
    const domaine = process.env.LECTEUR_DOMAINE;
    const client = process.env.LECTEUR_IDENTITE;
    if (!domaine || !client) throw new Error();
    // Seule l’identité dédiée au lecteur peut sortir de la fonction.
    const resultat = await reserver(nombre, req.headers);
    if (resultat !== true) return repondre(429, { limite: resultat || 'mois' });
    const jeton = await identite('https://cognitiveservices.azure.com/', client);
    return repondre(200, { domaine, jeton });
  } catch {
    return repondre(503);
  }
};
