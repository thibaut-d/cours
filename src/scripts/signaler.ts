// « Signaler » : un bouton discret en bas de chaque carte ouvre un seul formulaire partagé par la page, déplacé
// sous la carte choisie. L'envoi va au service des retours (deploy/retours) ; seul le code 204 est un succès.
// Le texte saisi n'est jamais perdu sur un échec. Rien n'est gardé dans le navigateur.

const DELAI_MS = 10_000;

/** Le texte tel que le service l'accepte : sans autre caractère de contrôle que le saut de ligne et la tabulation. */
function nettoyer(texte: string): string {
  return texte.replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '').trim();
}

export function activerSignalements(racine: ParentNode = document): void {
  const zone = racine.querySelector<HTMLElement>('#signalement-zone');
  const formulaire = zone?.querySelector<HTMLFormElement>('#signalement');
  const etat = zone?.querySelector<HTMLElement>('[role=status]');
  const boutons = [...racine.querySelectorAll<HTMLButtonElement>('button.signaler')];
  if (!zone || !formulaire || !etat) return;

  const texte = formulaire.querySelector<HTMLTextAreaElement>('textarea')!;
  const precision = formulaire.querySelector<HTMLElement>('.signalement-precision')!;
  const envoyer = formulaire.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const premierChoix = formulaire.querySelector<HTMLInputElement>('input[type=radio]')!;
  const { lecon = '', langue = 'fr', preciser = '', preciserAutre = '', merci = '', echec = '' } = formulaire.dataset;

  let courant: HTMLButtonElement | undefined;
  let numero = 0; // change à chaque fermeture : une réponse tardive ne rouvre rien
  let annulation: AbortController | undefined;
  const enCours = () => annulation !== undefined;

  const typeChoisi = () => formulaire.querySelector<HTMLInputElement>('input[type=radio]:checked')?.value;
  const accorderPrecision = () => {
    const autre = typeChoisi() === 'autre';
    precision.textContent = autre ? preciserAutre : preciser;
    texte.required = autre;
  };
  const effacerRefus = () => {
    texte.removeAttribute('aria-invalid');
    texte.setCustomValidity('');
  };

  // Entrée maintenue : seule la première frappe compte. Sinon elle renvoie en boucle après un échec, ou rouvre un
  // formulaire vide après un succès. Dans le texte, elle continue d'ajouter des lignes.
  const ignorerRepetition = (evenement: KeyboardEvent) => {
    if (evenement.key === 'Enter' && evenement.repeat && evenement.target !== texte) evenement.preventDefault();
  };
  formulaire.addEventListener('keydown', ignorerRepetition);

  for (const bouton of boutons) {
    bouton.hidden = false;
    bouton.addEventListener('keydown', ignorerRepetition);
    const mot = bouton.dataset.mot;
    if (mot) bouton.setAttribute('aria-label', `${bouton.textContent?.trim()} : ${mot}`);
    bouton.addEventListener('click', () => ouvrir(bouton));
  }

  function ouvrir(bouton: HTMLButtonElement) {
    if (enCours()) return;
    const carte = bouton.closest('article');
    if (!carte) return;
    // La carte touchée ne doit pas bouger sous le doigt si le formulaire quitte une carte située plus haut.
    const avant = bouton.getBoundingClientRect().top;
    courant = bouton;
    carte.after(zone!);
    zone!.hidden = false;
    formulaire!.hidden = false;
    etat!.textContent = '';
    window.scrollBy({ top: bouton.getBoundingClientRect().top - avant, behavior: 'instant' });
    premierChoix.focus();
  }

  function fermer() {
    numero++;
    annulation?.abort();
    annulation = undefined;
    envoyer.disabled = false;
    texte.readOnly = false;
    formulaire!.reset();
    effacerRefus();
    accorderPrecision();
    zone!.hidden = true;
    etat!.textContent = '';
    courant?.focus();
  }

  async function transmettre(type: string, precisions: string, mot: string, carte: string): Promise<boolean> {
    const controle = new AbortController();
    annulation = controle;
    const minuteur = setTimeout(() => controle.abort(), DELAI_MS);
    try {
      const reponse = await fetch(formulaire!.action, {
        method: 'POST',
        body: new URLSearchParams({
          lecon, langue, carte, mot, type,
          texte: precisions,
          site: formulaire!.querySelector<HTMLInputElement>('[name=site]')!.value,
        }),
        signal: controle.signal,
        credentials: 'omit',
      });
      return reponse.status === 204;
    } catch {
      return false;
    } finally {
      clearTimeout(minuteur);
    }
  }

  formulaire.addEventListener('change', () => {
    effacerRefus(); // un refus de « Autre » ne doit pas bloquer l'envoi d'un autre choix
    accorderPrecision();
  });
  texte.addEventListener('input', effacerRefus);
  formulaire.querySelector('.signalement-annuler')!.addEventListener('click', fermer);
  zone.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Escape' && !formulaire.hidden) fermer();
  });

  formulaire.addEventListener('submit', async (evenement) => {
    evenement.preventDefault();
    const type = typeChoisi();
    if (enCours() || !type || !courant) return;
    const precisions = nettoyer(texte.value);
    if (type === 'autre' && !precisions) {
      // Seuls des espaces ou des caractères invisibles : le navigateur les accepte, le service non.
      texte.setCustomValidity(preciserAutre);
      texte.setAttribute('aria-invalid', 'true');
      texte.focus();
      texte.reportValidity();
      return;
    }
    const bouton = courant;
    const numeroEnvoi = numero;
    // Désactiver le bouton focalisé enverrait le focus hors du formulaire : Échap ne fermerait plus rien.
    // Le focus va sur la zone, pas sur « Annuler » : une touche Entrée maintenue couperait l'envoi.
    zone.focus({ preventScroll: true });
    envoyer.disabled = true;
    texte.readOnly = true;
    etat.textContent = '';
    const reussi = await transmettre(type, precisions, bouton.dataset.mot ?? '', bouton.dataset.carte ?? '');
    if (numeroEnvoi !== numero) return; // fermé pendant l'envoi
    annulation = undefined;
    envoyer.disabled = false;
    texte.readOnly = false;
    if (reussi) {
      formulaire.reset();
      accorderPrecision();
      formulaire.hidden = true;
      etat.textContent = merci;
      bouton.focus();
    } else {
      etat.textContent = echec;
      envoyer.focus();
    }
  });

  accorderPrecision();
}
