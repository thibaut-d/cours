export function activerReprise(): void {
  const entete = document.querySelector<HTMLElement>('[data-reprise]');
  const bouton = entete?.querySelector<HTMLButtonElement>('.reprendre-lecture');
  if (!entete || !bouton) return;

  const cartes = Array.from(document.querySelectorAll<HTMLElement>('article.carte[id]'));
  const cle = `cours:lecture:${entete.dataset.reprise}`;
  let derniere: string | null;
  try {
    derniere = localStorage.getItem(cle);
  } catch {
    return;
  }

  const reprise = cartes.find((carte) => carte.id === derniere);
  if (reprise) {
    bouton.hidden = false;
    bouton.addEventListener('click', () => {
      reprise.scrollIntoView({ behavior: 'instant' });
      reprise.focus({ preventScroll: true });
    });
  }

  let attente: number | undefined;
  const memoriser = () => {
    // Cherche la dernière carte qui commence avant le milieu de l’écran.
    // Les chapitres et leurs espaces de révision conservent la carte précédente.
    const milieu = window.innerHeight / 2;
    let debut = 0;
    let fin = cartes.length;
    while (debut < fin) {
      const index = Math.floor((debut + fin) / 2);
      if (cartes[index]!.getBoundingClientRect().top <= milieu) debut = index + 1;
      else fin = index;
    }

    const carte = cartes[debut - 1];
    if (!carte || carte.id === derniere) return;
    try {
      localStorage.setItem(cle, carte.id);
      derniere = carte.id;
    } catch {
      // Le stockage peut être désactivé ou plein.
    }
  };
  window.addEventListener('scroll', () => {
    window.clearTimeout(attente);
    attente = window.setTimeout(memoriser, 200);
  }, { passive: true });
  window.addEventListener('pagehide', () => {
    if (attente !== undefined) memoriser();
  });
}
