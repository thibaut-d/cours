/** En dessous de 80 % de sa taille, une formule serait pénible à lire : elle garde sa taille et défile. */
export const TAILLE_MINIMALE = 0.8;

/** Part de la taille normale qui fait tenir la formule sur la largeur disponible (1 si elle tient déjà). */
export function facteurFormule(largeurFormule: number, largeurDisponible: number): number {
  if (largeurDisponible <= 0 || largeurFormule <= largeurDisponible) return 1;
  const facteur = Math.floor((largeurDisponible / largeurFormule) * 100) / 100;
  return facteur >= TAILLE_MINIMALE ? facteur : 1;
}

function ajuster(equation: HTMLElement): void {
  const math = equation.querySelector<HTMLElement>('math');
  if (!math) return;
  math.style.fontSize = '';
  const style = getComputedStyle(equation);
  const disponible = equation.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const facteur = facteurFormule(math.getBoundingClientRect().width, disponible);
  if (facteur < 1) math.style.fontSize = `${parseFloat(getComputedStyle(math).fontSize) * facteur}px`;
}

/** Garde sur une ligne les formules des cartes un peu trop larges pour l’écran (téléphone, texte agrandi). */
export function ajusterFormules(): void {
  const equations = [...document.querySelectorAll<HTMLElement>('.carte .equation')];
  if (equations.length === 0) return;
  // L’observateur se déclenche au départ, à la rotation de l’écran, au changement de taille du texte et à l’ouverture d’un volet.
  const observateur = new ResizeObserver((entrees) => entrees.forEach((e) => ajuster(e.target as HTMLElement)));
  equations.forEach((e) => observateur.observe(e));
  document.fonts.addEventListener('loadingdone', () => equations.forEach(ajuster));
}
