import { seChevauchent } from '../lib/chevauchement';

// Étiquettes posées sur une image : leur taille de police est fixe, l'image rétrécit avec l'écran. Quand deux
// étiquettes se recouvrent à la largeur actuelle, la figure passe en repères numérotés avec une légende sous
// l'image (comme pour les images de plus de 5 étiquettes) ; elle revient aux textes dès qu'il y a la place.
// Exportée pour la visionneuse, qui refait ce choix sur l'image agrandie.
export function ajusterEtiquettes(figure: HTMLElement): void {
  const etiquettes = [...figure.querySelectorAll<HTMLElement>('.etiquette')];
  const legende = figure.querySelector<HTMLElement>('.legende-image');
  if (!legende || etiquettes.length < 2) return;

  const mettre = (numeros: boolean) => {
    etiquettes.forEach((e, i) => {
      e.textContent = numeros ? String(i + 1) : (e.dataset.texte ?? '');
      e.classList.toggle('repere-image', numeros);
      if (numeros) e.setAttribute('aria-hidden', 'true');
      else e.removeAttribute('aria-hidden');
    });
    legende.hidden = !numeros;
  };

  mettre(false);
  if (seChevauchent(etiquettes.map((e) => e.getBoundingClientRect()))) mettre(true);
}

export function activerEtiquettes(racine: ParentNode = document): void {
  const figures = [...racine.querySelectorAll<HTMLElement>('figure.etiquettes-auto')];
  if (figures.length === 0) return;
  const tout = () => figures.forEach(ajusterEtiquettes);
  tout();
  // La largeur de chaque image (écran, rotation) et les réglages de lecture (taille du texte, espacement).
  const largeurs = new WeakMap<Element, number>();
  const observateur = new ResizeObserver((entrees) => {
    for (const e of entrees) {
      const l = Math.round(e.contentRect.width);
      if (largeurs.get(e.target) === l) continue;
      largeurs.set(e.target, l);
      const figure = e.target.closest<HTMLElement>('figure.etiquettes-auto');
      if (figure) ajusterEtiquettes(figure);
    }
  });
  figures.forEach((f) => {
    const cadre = f.querySelector('.illustration-cadre');
    if (cadre) observateur.observe(cadre);
  });
  new MutationObserver(tout).observe(document.documentElement, { attributes: true });
  document.fonts?.ready.then(tout);
}
