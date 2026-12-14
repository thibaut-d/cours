import { afterEach, expect, test, vi } from 'vitest';
import reserver from '../deploy/lecture/reserver/index.js';
import { readFileSync } from 'node:fs';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('la réservation est publique et accepte uniquement POST', () => {
  const fichier = new URL('../deploy/lecture/reserver/function.json', import.meta.url);
  expect(JSON.parse(readFileSync(fichier, 'utf8')).bindings[0]).toMatchObject({
    authLevel: 'anonymous', methods: ['post'],
  });
});

async function simulation(total) {
  vi.stubEnv('LECTEUR_PUBLIC', '1');
  vi.stubEnv('LECTEUR_SECRET', 'a'.repeat(48));
  vi.stubEnv('LECTEUR_DOMAINE', 'domaine');
  vi.stubEnv('LECTEUR_STOCKAGE', 'compteur');
  vi.stubEnv('LECTEUR_IDENTITE', 'identite');
  vi.stubEnv('IDENTITY_ENDPOINT', 'http://localhost/identite');
  vi.stubEnv('IDENTITY_HEADER', 'interne');
  const compteurs = new Map();
  const appel = vi.fn(async (url, options) => {
    if (url instanceof URL) {
      const stockage = url.searchParams.get('resource') === 'https://storage.azure.com/';
      expect(url.searchParams.get('client_id')).toBe(stockage ? null : 'identite');
      return Response.json({ access_token: stockage ? 'interne' : 'lecteur', expires_on: Date.now() / 1000 + 300 });
    }
    expect(options.headers.Authorization).toBe('Bearer interne');
    const valeur = compteurs.has(url) ? compteurs.get(url) : total;
    const etag = '"' + (valeur?.total ?? valeur) + '"';
    if (options.method === 'PUT') {
      const condition = valeur == null ? options.headers['If-None-Match'] === '*' : options.headers['If-Match'] === etag;
      if (!condition) return new Response(null, { status: 412 });
      compteurs.set(url, JSON.parse(options.body));
      return new Response(null, { status: 201 });
    }
    return valeur == null
      ? new Response(null, { status: 404, headers: { 'x-ms-error-code': 'BlobNotFound' } })
      : Response.json(valeur, { headers: { etag } });
  });
  vi.stubGlobal('fetch', appel);
  const lire = (nombre, ip = '192.0.2.1', origin = 'https://seedwy.com') =>
    reserver({}, { headers: { origin, 'x-forwarded-for': ip }, body: { nombre } });
  return { lire, appel, compteurs };
}

test('la dernière place ne peut pas être prise sur deux appareils', async () => {
  const { lire, compteurs } = await simulation(2499990);
  const resultats = await Promise.all([lire(10), lire(10)]);
  expect(resultats.map(r => r.status).sort()).toEqual([200, 429]);
  expect([...compteurs.values()].map(c => c.total)).toEqual([2500000]);
  expect(JSON.parse(resultats.find(r => r.status === 200).body)).toEqual({ jeton: 'lecteur', domaine: 'domaine' });
  expect((await lire(1)).status).toBe(429);
});

test('le passage entier doit tenir dans le mois, le mois suivant repart à zéro', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-31T23:59:50Z'));
  const { lire, compteurs } = await simulation();
  compteurs.set('https://compteur.blob.core.windows.net/lecture/2026-12.json', 2499998);
  expect((await lire(1)).status).toBe(200);
  expect((await lire(2)).status).toBe(429);
  vi.setSystemTime(new Date('2027-01-01T00:00:10Z'));
  expect((await lire(2)).status).toBe(200);
  expect([...compteurs.values()].map(c => c.total)).toEqual([2499999, 2]);
});

test('les limites par adresse et globales expirent sans effacer le total', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const { lire, compteurs } = await simulation();
  vi.setSystemTime(Date.parse('2026-12-10T12:00:00Z'));
  for (const i of [1, 1, 2, 2, 3]) {
    expect((await lire(20000, '192.0.2.' + i)).status).toBe(200);
    if (i === 2) expect((await lire(1, '192.0.2.1:1234')).status).toBe(429);
  }
  expect((await lire(1, '192.0.2.4')).status).toBe(429);
  expect(JSON.stringify([...compteurs.values()])).not.toContain('192.0.2.');
  vi.setSystemTime(Date.now() + 60000);
  expect((await lire(1)).status).toBe(429);
  vi.setSystemTime(Date.parse('2026-12-11T00:00:00Z'));
  expect((await lire(1)).status).toBe(200);
  expect([...compteurs.values()][0].total).toBe(100001);
});

test('une origine étrangère ou une longueur invalide est refusée avant tout appel', async () => {
  const { lire, appel } = await simulation();
  expect((await lire(10, '', 'https://autre.invalid')).status).toBe(403);
  for (const n of [0, -1, 0.1, '10', 20001]) expect((await lire(n)).status).toBe(400);
  expect(appel).not.toHaveBeenCalled();
});

test('compteur indisponible ou corrompu, aucun jeton transmis', async () => {
  const { lire, appel } = await simulation(-1);
  expect(await lire(1)).toMatchObject({ status: 503, body: '{}' });
  appel.mockRejectedValueOnce(new Error('interne'));
  expect(await lire(1)).toMatchObject({ status: 503, body: '{}' });
});

test('même IPv6 avec port variable et adresse ajoutée en tête, limite partagée', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const { lire } = await simulation();
  for (let i = 0; i < 20; i++) {
    expect((await lire(1, '192.0.2.' + i + ', [2001:db8::1]:' + (1000 + i))).status).toBe(200);
  }
  const refus = await lire(1, '2001:0db8::1');
  expect(refus.status).toBe(429);
  expect(JSON.parse(refus.body)).toEqual({ limite: 'rythme' });
  expect((await lire(1, '2001:db8::2')).status).toBe(200);
  vi.setSystemTime(Date.now() + 60000);
  expect((await lire(1, '2001:db8::1')).status).toBe(200);
});

test('sans activation explicite la fonction reste privée', async () => {
  const { lire, appel } = await simulation();
  vi.stubEnv('LECTEUR_PUBLIC', '');
  expect((await lire(1)).status).toBe(401);
  expect(appel).not.toHaveBeenCalled();
});
