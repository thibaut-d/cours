// Le texte du volet existe dans la fiche même quand il est replié.
export function detailCarte(carte: HTMLElement) {
  const volet = carte.querySelector('details.en-savoir-plus');
  if (!volet) return [];
  const titre = volet.querySelector('summary')?.textContent?.trim();
  const textes = Array.from(volet.querySelectorAll('.esp-corps > p, .esp-corps > ul > li'))
    .map(bloc => bloc.textContent?.trim() ?? '').filter(Boolean);
  return titre && textes.length ? [titre, ...textes] : textes;
}

export function boutonCarte(carte: HTMLElement, modele: HTMLTemplateElement) {
  const bouton = modele.content.querySelector('button')!.cloneNode(true) as HTMLButtonElement;
  bouton.dataset.immersif = '';
  const compteur = carte.querySelector('.compteur');
  if (compteur) compteur.after(bouton);
  else carte.prepend(bouton);
  return bouton;
}
