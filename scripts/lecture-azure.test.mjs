import { afterEach, expect, test, vi } from 'vitest';
import lecture from '../deploy/lecture/lecture/index.js';
import { readFileSync } from 'node:fs';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('la fonction impose une clé et accepte uniquement POST', () => {
  const fichier = new URL('../deploy/lecture/lecture/function.json', import.meta.url);
  expect(JSON.parse(readFileSync(fichier, 'utf8')).bindings[0]).toMatchObject({
    authLevel: 'function', methods: ['post'],
  });
});

test('seule l’identité dédiée demande un jeton temporaire, sans texte ni secret dans la réponse', async () => {
  vi.stubEnv('LECTEUR_DOMAINE', 'domaine');
  vi.stubEnv('LECTEUR_IDENTITE', 'identite');
  vi.stubEnv('IDENTITY_ENDPOINT', 'http://localhost/identite');
  vi.stubEnv('IDENTITY_HEADER', 'interne');
  const expiration = Math.ceil(Date.now() / 1000) + 600;
  const appel = vi.fn().mockResolvedValueOnce(Response.json({ access_token: 'jeton', expires_on: String(expiration) }))
    .mockRejectedValueOnce(new Error('interne'));
  vi.stubGlobal('fetch', appel);
  const resultat = await lecture();
  const [url, options] = appel.mock.calls[0];
  expect(url.searchParams.get('client_id')).toBe('identite');
  expect(url.searchParams.get('resource')).toBe('https://cognitiveservices.azure.com/');
  expect(options.headers['X-IDENTITY-HEADER']).toBe('interne');
  expect(options.body).toBeUndefined();
  expect(resultat.headers['Cache-Control']).toBe('no-store');
  expect(JSON.parse(resultat.body)).toEqual({ jeton: 'jeton', expiration: expiration * 1000, domaine: 'domaine' });
  expect(await lecture()).toMatchObject({ status: 503, body: '{}' });
});
