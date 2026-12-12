const CLE = 'cours:syllabes-unies';

export function activerCouleursSyllabes(): void {
  const choix = document.querySelector<HTMLLabelElement>('.choix-syllabes');
  const caseACocher = choix?.querySelector('input');
  if (!choix || !caseACocher) return;

  try {
    caseACocher.checked = localStorage.getItem(CLE) !== 'true';
  } catch {
    // Le réglage reste utilisable pendant la visite.
  }
  const appliquer = () => {
    document.documentElement.dataset.syllabes = caseACocher.checked ? 'colorees' : 'unies';
  };
  appliquer();
  choix.hidden = false;
  caseACocher.addEventListener('change', () => {
    appliquer();
    try {
      localStorage.setItem(CLE, String(!caseACocher.checked));
    } catch {
      // Le réglage vient d'être appliqué.
    }
  });
}
