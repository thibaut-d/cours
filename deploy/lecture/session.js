const { createHmac, timingSafeEqual, randomUUID } = require('node:crypto');

function repondre(status, contenu = {}) {
  const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
  return { status, headers, body: JSON.stringify(contenu) };
}

function signature(message) {
  const secret = process.env.LECTEUR_SECRET;
  if (!secret || secret.length < 32) throw new Error();
  return createHmac('sha256', secret).update(message).digest('hex');
}

function creer() {
  const expiration = Date.now() + 3600000;
  const message = expiration + '.' + randomUUID();
  return { billet: message + '.' + signature(message), expiration };
}

function verifier(billet) {
  if (typeof billet !== 'string' || !/^\d{13}\.[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(billet)) return false;
  const [expiration, id, empreinte] = billet.split('.');
  return Number(expiration) > Date.now() &&
    timingSafeEqual(Buffer.from(empreinte), Buffer.from(signature(expiration + '.' + id)));
}

module.exports = { creer, verifier, repondre };
