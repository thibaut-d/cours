// Bouton PowerPoint de la fiche : le fichier est fabriqué dans le navigateur, au clic. Rien n'est chargé
// avant (le générateur pèse ~450 ko) : le rendu (exports/pptx.ts, avec pptxgenjs), le fournisseur d'images
// et diapositives.json (plan déjà calculé à la construction) arrivent par import dynamique et fetch.
import type { DonneesDiapositives } from '../exports/donnees';

/** Fait télécharger `blob` sous le nom `nom`, sans quitter la page. */
function enregistrer(blob: Blob, nom: string): void {
  const adresse = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = adresse;
  lien.download = nom;
  lien.hidden = true;
  document.body.append(lien);
  lien.click();
  lien.remove();
  // Laisser au navigateur le temps de lire le fichier avant de le libérer.
  setTimeout(() => URL.revokeObjectURL(adresse), 60_000);
}

async function fabriquer(bouton: HTMLButtonElement): Promise<void> {
  const { donnees, pictos, nom } = bouton.dataset;
  if (!donnees || !pictos || !nom) throw new Error('bouton PowerPoint incomplet');
  const [{ construirePptx }, { ImagesNavigateur }, reponse] = await Promise.all([
    import('../exports/pptx'),
    import('../exports/images-navigateur'),
    fetch(donnees),
  ]);
  if (!reponse.ok) throw new Error(`${donnees} : ${reponse.status}`);
  const { meta, plan, images } = (await reponse.json()) as DonneesDiapositives;
  const pptx = await construirePptx(plan, meta, new ImagesNavigateur(images, pictos));
  enregistrer((await pptx.write({ outputType: 'blob' })) as Blob, nom);
}

export function activerTelechargementPptx(): void {
  for (const bouton of document.querySelectorAll<HTMLButtonElement>('button.telecharger-pptx')) {
    const erreur = document.getElementById(bouton.dataset['erreur'] ?? '');
    // Rendu caché : il ne sert qu'avec ce script.
    bouton.hidden = false;
    bouton.addEventListener('click', async () => {
      if (bouton.getAttribute('aria-busy') === 'true') return;
      // Un bouton désactivé perd le focus : on le lui rend à la fin, pour qui navigue au clavier.
      const avaitFocus = document.activeElement === bouton;
      bouton.setAttribute('aria-busy', 'true');
      bouton.disabled = true;
      if (erreur) {
        erreur.hidden = true;
        erreur.textContent = '';
      }
      try {
        await fabriquer(bouton);
      } catch (e) {
        console.error(e);
        if (erreur) {
          // Affiché avant d'écrire le texte : une région « alert » masquée n'annonce pas son contenu.
          erreur.hidden = false;
          erreur.textContent = erreur.dataset['message'] ?? '';
        }
      } finally {
        bouton.disabled = false;
        bouton.removeAttribute('aria-busy');
        if (avaitFocus) bouton.focus();
      }
    });
  }
}
