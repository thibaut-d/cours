// Lire au clic pour tenir compte des volets ouverts après le chargement.
// Ignorer les commandes, les images et les exercices.
export function detailVisible(carte: HTMLElement): string[] {
  const corps = carte.querySelector('details.en-savoir-plus[open] > .esp-corps');
  if (!corps) return [];
  return Array.from(corps.querySelectorAll(':scope > p, :scope > ul > li'))
    .map(bloc => bloc.textContent?.trim() ?? '').filter(Boolean);
}

export function boutonCarte(carte: HTMLElement, modele: HTMLTemplateElement) {
  const bouton = modele.content.querySelector('button')!.cloneNode(true) as HTMLButtonElement;
  bouton.dataset.immersif = '';
  const compteur = carte.querySelector('.compteur');
  if (compteur) compteur.after(bouton);
  else carte.prepend(bouton);
  return bouton;
}
