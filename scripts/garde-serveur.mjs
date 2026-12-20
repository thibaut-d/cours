// Le verrou d'Astro reste actif. La limite ne concerne que les serveurs
// interactifs lancés par un agent, y compris si son terminal disparaît.
export function serveurAgent(commande, env) {
  return (commande === 'dev' || commande === 'preview') &&
    env.COURS_SERVEUR === '1' &&
    Boolean(env.CODEX_THREAD_ID || env.CODEX_SESSION_ID || env.CLAUDECODE || env.CLAUDE_CODE_ENTRYPOINT);
}

export function bornerServeur(commande) {
  if (!serveurAgent(commande, process.env)) return;
  console.info('Serveur temporaire pour agent, arrêt automatique dans 15 minutes.');
  setTimeout(() => {
    console.info('Durée du serveur atteinte.');
    process.exit(0);
  }, 15 * 60_000).unref();
}
