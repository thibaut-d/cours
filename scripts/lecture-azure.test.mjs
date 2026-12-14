import { afterEach, expect, test, vi } from 'vitest';
import reserver from '../deploy/lecture/reserver/index.js';
import lecture from '../deploy/lecture/lecture/index.js';
import { readFileSync } from 'node:fs';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('la fonction impose une clé et accepte uniquement POST', () => {
  const fichier = new URL('../deploy/lecture/lecture/function.json', import.meta.url);
  expect(JSON.parse(readFileSync(fichier, 'utf8')).bindings[0]).toMatchObject({
    authLevel: 'function', methods: ['post'],
  });
});

async function simulation(total) {
  vi.stubEnv('LECTEUR_SECRET', 'a'.repeat(48));
  vi.stubEnv('LECTEUR_DOMAINE', 'domaine');
  vi.stubEnv('LECTEUR_STOCKAGE', 'compteur');
  vi.stubEnv('LECTEUR_IDENTITE', 'identite');
  vi.stubEnv('IDENTITY_ENDPOINT', 'http://localhost/identite');
  vi.stubEnv('IDENTITY_HEADER', 'interne');
  const reponse = await lecture();
  const { billet } = JSON.parse(reponse.body);
  expect(reponse.body).not.toContain('jeton');
  expect(reponse.headers['Cache-Control']).toBe('no-store');
  const compteurs = new Map();
  const appel = vi.fn(async (url, options) => {
    if (url instanceof URL) {
      const stockage = url.searchParams.get('resource') === 'https://storage.azure.com/';
      expect(url.searchParams.get('client_id')).toBe(stockage ? null : 'identite');
      return Response.json({ access_token: stockage ? 'interne' : 'lecteur', expires_on: Date.now() / 1000 + 300 });
    }
    expect(options.headers.Authorization).toBe('Bearer interne');
    const valeur = compteurs.has(url) ? compteurs.get(url) : total;
    const etag = '"' + valeur + '"';
    if (options.method === 'PUT') {
      const condition = valeur == null ? options.headers['If-None-Match'] === '*' : options.headers['If-Match'] === etag;
      if (!condition) return new Response(null, { status: 412 });
      compteurs.set(url, Number(options.body));
      return new Response(null, { status: 201 });
    }
    return valeur == null
      ? new Response(null, { status: 404, headers: { 'x-ms-error-code': 'BlobNotFound' } })
      : Response.json(valeur, { headers: { etag } });
  });
  vi.stubGlobal('fetch', appel);
  const lire = (nombre, cle = billet) => reserver({}, { body: { billet: cle, nombre } });
  return { lire, appel, compteurs, billet };
}

test('la dernière place ne peut pas être prise sur deux appareils', async () => {
  const { lire, compteurs } = await simulation(2499990);
  const resultats = await Promise.all([lire(10), lire(10)]);
  expect(resultats.map(r => r.status).sort()).toEqual([200, 429]);
  expect([...compteurs.values()]).toEqual([2500000]);
  expect(JSON.parse(resultats.find(r => r.status === 200).body)).toEqual({ jeton: 'lecteur', domaine: 'domaine' });
  expect((await lire(1)).status).toBe(429);
});

test('le passage entier doit tenir dans le mois, le mois suivant repart à zéro', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-31T23:59:50Z'));
  const { lire, compteurs } = await simulation();
  expect((await lire(2499999)).status).toBe(200);
  expect((await lire(2)).status).toBe(429);
  vi.setSystemTime(new Date('2027-01-01T00:00:10Z'));
  expect((await lire(2)).status).toBe(200);
  expect([...compteurs.values()]).toEqual([2499999, 2]);
});

test('un billet invalide ou expiré et une longueur invalide ne déclenchent aucun appel', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const { lire, appel, billet } = await simulation();
  expect((await lire(10, billet.slice(0, -4) + 'xxxx')).status).toBe(401);
  for (const n of [0, -1, 0.1, '10']) expect((await lire(n)).status).toBe(400);
  vi.setSystemTime(Date.now() + 3600001);
  expect((await lire(10)).status).toBe(401);
  expect(appel).not.toHaveBeenCalled();
});

test('compteur indisponible ou corrompu, aucun jeton transmis', async () => {
  const { lire, appel } = await simulation(-1);
  expect(await lire(1)).toMatchObject({ status: 503, body: '{}' });
  appel.mockRejectedValueOnce(new Error('interne'));
  expect(await lire(1)).toMatchObject({ status: 503, body: '{}' });
});
