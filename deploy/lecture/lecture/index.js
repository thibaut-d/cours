// Azure Functions vérifie la clé de fonction avant l'appel. Aucun texte ne transite ici.
module.exports = async function lecture() {
  const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
  try {
    const domaine = process.env.LECTEUR_DOMAINE;
    if (!domaine || !process.env.LECTEUR_IDENTITE) throw new Error();
    // Identité dédiée, limitée au rôle Cognitive Services Immersive Reader User.
    const url = new URL(process.env.IDENTITY_ENDPOINT);
    url.searchParams.set('api-version', '2019-08-01');
    url.searchParams.set('resource', 'https://cognitiveservices.azure.com/');
    url.searchParams.set('client_id', process.env.LECTEUR_IDENTITE);
    const reponse = await fetch(url, {
      headers: { 'X-IDENTITY-HEADER': process.env.IDENTITY_HEADER },
      signal: AbortSignal.timeout(8000), redirect: 'error',
    });
    if (!reponse.ok) throw new Error();
    const { access_token: jeton, expires_on } = await reponse.json();
    const expiration = Number(expires_on) * 1000;
    if (!jeton || !(expiration > Date.now() + 30000)) throw new Error();
    return { status: 200, headers, body: JSON.stringify({ jeton, expiration, domaine }) };
  } catch {
    return { status: 503, headers, body: '{}' };
  }
};
