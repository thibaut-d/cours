// Vue présentateur : diapositive courante, suivante, notes et chronomètre dans une fenêtre à part, synchronisée
// avec le diaporama projeté par un BroadcastChannel (dans les deux sens). Les diapositives viennent du même
// plan que le diaporama : la page les contient (cachées) et on en copie deux à la fois.
import { HAUTEUR, LARGEUR } from '../lecon/diapositives';
import { formaterDuree, messageAller, numeroDuMessage } from './canal';
import { actionDeTouche, borner, numeroDepuisAdresse } from './diaporama';

export function activerPresentateur(racine: HTMLElement | null = document.querySelector<HTMLElement>('.presentateur')): void {
  if (!racine) return;
  const sources = [...racine.querySelectorAll<HTMLElement>('.source-diapos section.diapositive')];
  const total = sources.length;
  const cadreCourante = racine.querySelector<HTMLElement>('.pres-courante .pres-cadre');
  const cadreSuivante = racine.querySelector<HTMLElement>('.pres-suivante .pres-cadre');
  const zoneNotes = racine.querySelector<HTMLElement>('.pres-notes-texte');
  const position = racine.querySelector<HTMLElement>('.pres-position');
  if (total === 0 || !cadreCourante || !cadreSuivante || !zoneNotes) return;
  const canal = typeof BroadcastChannel === 'undefined' ? undefined : new BroadcastChannel(racine.dataset['canal'] ?? '');
  let courante = 0;

  // Copie inerte d'une diapositive : pas de focus, pas de notes, pas de doublon pour les lecteurs d'écran.
  const copie = (source: HTMLElement) => {
    const c = source.cloneNode(true) as HTMLElement;
    c.classList.add('courante');
    c.setAttribute('inert', '');
    c.removeAttribute('aria-label');
    c.removeAttribute('aria-roledescription');
    c.querySelector('.notes')?.remove();
    return c;
  };

  const aller = (numero: number, diffuser: boolean) => {
    const n = borner(numero, total);
    if (n === courante) return;
    courante = n;
    cadreCourante.replaceChildren(copie(sources[n - 1]!));
    const suivante = sources[n];
    if (suivante) cadreSuivante.replaceChildren(copie(suivante));
    else {
      const fin = document.createElement('p');
      fin.className = 'pres-fin';
      fin.textContent = racine.dataset['fin'] ?? '';
      cadreSuivante.replaceChildren(fin);
    }
    const note = sources[n - 1]!.querySelector('.notes')?.textContent?.trim();
    zoneNotes.textContent = note || racine.dataset['aucuneNote'] || '';
    zoneNotes.classList.toggle('vide', !note);
    if (position) position.textContent = `${n} / ${total}`;
    if (location.hash !== `#${n}`) history.replaceState(null, '', `#${n}`);
    if (diffuser) canal?.postMessage(messageAller(n));
  };

  const agir = (action: ReturnType<typeof actionDeTouche>) => {
    if (action === 'suivante') aller(courante + 1, true);
    else if (action === 'precedente') aller(courante - 1, true);
    else if (action === 'debut') aller(1, true);
    else if (action === 'fin') aller(total, true);
  };

  canal?.addEventListener('message', (e) => {
    const n = numeroDuMessage(e.data, total);
    if (n !== undefined) aller(n, false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
    if (e.key === ' ' && (e.target as Element | null)?.closest?.('a, button')) return;
    const action = actionDeTouche(e.key);
    if (!action) return;
    e.preventDefault();
    agir(action);
  });
  racine.querySelector('.diapo-precedente')?.addEventListener('click', () => agir('precedente'));
  racine.querySelector('.diapo-suivante')?.addEventListener('click', () => agir('suivante'));
  addEventListener('hashchange', () => aller(numeroDepuisAdresse(location.hash, total), true));

  // Mise à l'échelle des deux aperçus : la copie garde ses 1280 × 720 px, on la réduit à la largeur du cadre.
  const ajuster = () => {
    for (const cadre of [cadreCourante, cadreSuivante]) cadre.style.setProperty('--k', String(cadre.clientWidth / LARGEUR));
  };
  new ResizeObserver(ajuster).observe(cadreCourante);
  new ResizeObserver(ajuster).observe(cadreSuivante);
  cadreCourante.style.aspectRatio = `${LARGEUR} / ${HAUTEUR}`;
  cadreSuivante.style.aspectRatio = `${LARGEUR} / ${HAUTEUR}`;

  // Chronomètre : part de l'ouverture ; calculé sur l'horloge (pas en ajoutant des secondes) pour ne pas dériver.
  const affichage = racine.querySelector<HTMLElement>('.pres-duree');
  let debut = Date.now();
  const rafraichir = () => {
    if (affichage) affichage.textContent = formaterDuree((Date.now() - debut) / 1000);
  };
  setInterval(rafraichir, 500);
  racine.querySelector('.pres-remise')?.addEventListener('click', () => {
    debut = Date.now();
    rafraichir();
  });

  ajuster();
  aller(numeroDepuisAdresse(location.hash, total), false);
  rafraichir();
  racine.classList.add('actif-presentateur');
}
