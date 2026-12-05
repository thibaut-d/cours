// Visionneuse d'images de la fiche : le lien « Agrandir l'image » (ImageCarte.astro), ou un toucher sur
// l'image, ouvre l'image en plein écran dans un <dialog> natif (Échap ferme, le focus revient au lien).
// L'image affichée est la plus grande variante, avec ses étiquettes posées par-dessus ; sur un téléphone en
// portrait, elle remplit la hauteur et se parcourt du doigt (fiche.css). Le zoom à deux doigts reste celui
// du navigateur. Sans JavaScript, le lien ouvre simplement le fichier de l'image.
import { clicSimple } from '../lib/visionneuse';
import { ajusterEtiquettes } from './etiquettes';

export function activerVisionneuse(racine: ParentNode = document): void {
  const liens = [...racine.querySelectorAll<HTMLAnchorElement>('a.agrandir')];
  // Navigateur sans <dialog> modal : le lien garde son comportement (il ouvre le fichier de l'image).
  if (liens.length === 0 || typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;

  let dialogue: HTMLDialogElement | undefined;
  let ouvrant: HTMLAnchorElement | undefined;
  let observateur: ResizeObserver | undefined;

  // Une seule visionneuse par page, créée à la première ouverture ; ses libellés viennent du lien (langue de
  // la leçon).
  const creer = (lien: HTMLAnchorElement): HTMLDialogElement => {
    const d = document.createElement('dialog');
    d.className = 'visionneuse';
    d.setAttribute('aria-label', lien.dataset['titre'] ?? '');
    const barre = document.createElement('div');
    barre.className = 'visionneuse-barre';
    const fermer = document.createElement('button');
    fermer.type = 'button';
    fermer.className = 'visionneuse-fermer';
    fermer.innerHTML =
      '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" /></svg>';
    const texte = document.createElement('span');
    texte.textContent = lien.dataset['fermer'] ?? '';
    fermer.append(texte);
    fermer.addEventListener('click', () => d.close());
    barre.append(fermer);
    const zone = document.createElement('div');
    zone.className = 'visionneuse-zone';
    // Focalisable : au clavier, les flèches font défiler une image plus grande que l'écran. Groupe nommé
    // d'après l'image (texte alternatif posé à l'ouverture), pour que le lecteur d'écran l'annonce.
    zone.tabIndex = 0;
    zone.setAttribute('role', 'group');
    // Un toucher sur le fond sombre (hors de l'image) ferme aussi.
    zone.addEventListener('click', (e) => {
      if (e.target === zone) d.close();
    });
    d.append(barre, zone);
    d.addEventListener('close', () => {
      observateur?.disconnect();
      zone.replaceChildren();
      d.querySelector('.legende-image')?.remove();
      ouvrant?.focus();
    });
    document.body.append(d);
    return d;
  };

  const ouvrir = (lien: HTMLAnchorElement) => {
    const figure = lien.closest<HTMLElement>('figure.illustration');
    const cadreSource = figure?.querySelector<HTMLElement>('.illustration-cadre');
    const imageSource = cadreSource?.querySelector<HTMLImageElement>('img');
    if (!figure || !cadreSource || !imageSource) return;
    dialogue ??= creer(lien);
    ouvrant = lien;
    const zone = dialogue.querySelector<HTMLElement>('.visionneuse-zone')!;
    zone.setAttribute('aria-label', imageSource.alt);

    // Proportions de l'image : la taille affichée se calcule en CSS (largeur de la fenêtre, hauteur, portrait).
    const l = imageSource.naturalWidth || Number(imageSource.getAttribute('width')) || 4;
    const h = imageSource.naturalHeight || Number(imageSource.getAttribute('height')) || 3;
    const cadre = document.createElement('div');
    cadre.className = 'illustration-cadre visionneuse-cadre';
    cadre.style.setProperty('--r', String(l / h));
    const image = document.createElement('img');
    image.alt = imageSource.alt;
    image.width = l;
    image.height = h;
    image.decoding = 'async';
    // D'abord la variante déjà chargée par la carte (affichage immédiat), puis la grande dès qu'elle arrive.
    image.src = imageSource.currentSrc || imageSource.src;
    const grande = new Image();
    grande.addEventListener('load', () => {
      if (image.isConnected) image.src = grande.src;
    });
    grande.src = lien.href;
    cadre.append(image);

    // Étiquettes : celles de la carte, remises en texte ; le choix entre textes et repères numérotés est refait
    // à la taille de l'image agrandie (plus de cinq étiquettes : toujours numérotées, comme sur la fiche).
    const numerotees = !figure.classList.contains('etiquettes-auto') && cadreSource.querySelector('.repere-image') !== null;
    cadreSource.querySelectorAll<HTMLElement>('.etiquette').forEach((e, i) => {
      const copie = document.createElement('span');
      copie.className = 'etiquette';
      copie.setAttribute('style', e.getAttribute('style') ?? '');
      copie.dataset['texte'] = e.dataset['texte'] ?? '';
      if (numerotees) {
        copie.classList.add('repere-image');
        copie.setAttribute('aria-hidden', 'true');
        copie.textContent = String(i + 1);
      } else copie.textContent = e.dataset['texte'] ?? '';
      cadre.append(copie);
    });
    zone.replaceChildren(cadre);
    zone.scrollTo(0, 0);
    const legendeSource = figure.querySelector<HTMLOListElement>('.legende-image');
    if (legendeSource) {
      const legende = legendeSource.cloneNode(true) as HTMLOListElement;
      legende.removeAttribute('style');
      legende.hidden = !numerotees;
      dialogue.append(legende);
    }

    dialogue.showModal();
    if (!numerotees && legendeSource) {
      // Rotation du téléphone, fenêtre redimensionnée : l'image change de taille, le choix est refait.
      const d = dialogue;
      observateur = new ResizeObserver(() => ajusterEtiquettes(d));
      observateur.observe(cadre);
    }
  };

  for (const lien of liens) {
    lien.addEventListener('click', (e) => {
      if (!clicSimple(e)) return;
      e.preventDefault();
      ouvrir(lien);
    });
    // L'image elle-même s'ouvre au toucher ; le lien reste la commande au clavier et pour les lecteurs d'écran.
    const figure = lien.closest('figure.illustration');
    figure?.classList.add('visionneuse-active');
    figure?.querySelector('.illustration-cadre')?.addEventListener('click', (e) => {
      if (!clicSimple(e as MouseEvent)) return;
      ouvrir(lien);
    });
  }
}
