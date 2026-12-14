import { detailCarte, boutonCarte } from './ecouter';
import { lireReglages } from './reglages';

type Passage = { intertitre?: boolean; content: string; lang: string; mimeType: 'text/plain' };
type Lecteur = {
  launchAsync(jeton: string, domaine: string, texte: { chunks: Passage[] }, options: {
    uiLang: string; cookiePolicy: 0; onExit: () => void; timeout: number;
    readAloudOptions: { autoplay: boolean; speed: number };
  }): Promise<unknown>;
};

function textePourLecture(texte: string) {
  // Les espaces insécables et le gluon du tiret servent uniquement à la mise en page.
  return texte.replace(/[\u00a0\u202f]/g, ' ').replace(/\u2060/g, '')
    .replace(/\b(av|apr)\. +J\.-C\./g, (_, periode) =>
      periode === 'av' ? 'avant Jésus-Christ.' : 'après Jésus-Christ.')
    .replace(/Jésus-Christ\.(?=[,;:.!?]| +\p{Ll})/gu, 'Jésus-Christ');
}

async function charger() {
  const fenetre = window as Window & { ImmersiveReader?: Lecteur };
  if (!fenetre.ImmersiveReader) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@microsoft/immersive-reader-sdk@1.4.0/lib/immersive-reader-sdk.js';
      script.crossOrigin = 'anonymous';
      script.integrity = 'sha384-Yu3a6EJsPsatHX5huFbi2DOowAHp8tm3+8LvfW1F6vjVLUfHGzKeJFlB+MFBJapV';
      const delai = window.setTimeout(() => { script.remove(); reject(); }, 15000);
      script.onload = () => { clearTimeout(delai); resolve(); };
      script.onerror = () => { clearTimeout(delai); script.remove(); reject(); };
      document.head.append(script);
    });
  }
  if (!fenetre.ImmersiveReader) throw new Error();
  return fenetre.ImmersiveReader;
}

export function installerLecteur() {
  const bloc = document.querySelector<HTMLElement>('[data-lecteur]');
  const adresse = bloc?.dataset.lecteur;
  const modele = document.querySelector<HTMLTemplateElement>('template[data-ecouter]');
  if (!adresse && (!modele || !window.speechSynthesis)) return;
  const en = document.documentElement.lang.startsWith('en');
  const langue = en ? 'en-GB' : 'fr-FR';
  const passage = (content: string, lang = langue): Passage => ({ content: textePourLecture(content), lang, mimeType: 'text/plain' });
  if (bloc) bloc.hidden = false;

  let arreter: (() => void) | undefined;
  function navigateur(bouton: HTMLButtonElement, chunks: Passage[], message: HTMLElement, limite: boolean) {
    const impossible = en ? 'Speech unavailable on this device.' : 'Lecture vocale indisponible sur cet appareil.';
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      message.textContent = impossible;
      return;
    }
    const synthese = window.speechSynthesis;
    const libelle = bouton.querySelector('.mot') ?? bouton;
    const initial = libelle.textContent;
    message.textContent = limite
      ? (en ? 'Monthly allowance reached. Reading in your browser.' : 'Quota mensuel insuffisant. Lecture par le navigateur.')
      : (en ? 'Reading in your browser.' : 'Lecture par le navigateur.');
    libelle.textContent = libelle === bouton ? (en ? 'Stop reading' : 'Arrêter la lecture') : modele!.dataset.libArreter!;
    bouton.setAttribute('aria-pressed', 'true');
    const fenetre = document.querySelector<HTMLDialogElement>('#lecture-navigateur');
    const contenu = fenetre?.querySelector<HTMLElement>('.passages');
    const lignes = chunks.map(({ content, lang, intertitre }) => {
      const ligne = document.createElement(intertitre ? 'h2' : 'p');
      ligne.lang = lang;
      ligne.textContent = content.trim();
      return ligne;
    });
    const fin = () => {
      if (arreter !== fin) return;
      arreter = undefined;
      libelle.textContent = initial;
      bouton.setAttribute('aria-pressed', 'false');
      message.remove();
      if (fenetre?.open) fenetre.close();
      contenu?.replaceChildren();
      synthese.cancel();
    };
    arreter = fin;
    if (fenetre && contenu && typeof fenetre.showModal === 'function') {
      contenu.replaceChildren(...lignes);
      fenetre.querySelector('button')!.onclick = fin;
      fenetre.oncancel = fin;
      fenetre.showModal();
      contenu.scrollTop = 0;
    }
    let active: HTMLElement | undefined;
    const segments = chunks.flatMap(({ content, lang }, index) =>
      (content.trim().match(/.{1,180}(?:\s+|$)|.{1,180}/gsu) ?? []).map(texte => ({ texte, lang, ligne: lignes[index] })));
    function suivant() {
      if (arreter !== fin) return;
      const segment = segments.shift();
      if (!segment) return fin();
      if (segment.ligne !== active && fenetre?.open && contenu) {
        active?.removeAttribute('aria-current');
        active = segment.ligne;
        active?.setAttribute('aria-current', 'true');
        if (active) contenu.scrollTop = Math.max(0, active.offsetTop - contenu.clientHeight / 4);
      }
      const voix = new SpeechSynthesisUtterance(segment.texte);
      voix.lang = segment.lang;
      voix.rate = lireReglages().vitesse;
      voix.onend = suivant;
      voix.onerror = () => {
        if (arreter !== fin) return;
        fin();
        message.textContent = impossible;
        bouton.after(message);
      };
      synthese.speak(voix);
    }
    suivant();
  }
  window.addEventListener('pagehide', () => arreter?.());
  let enCours = false;
  async function ouvrir(bouton: HTMLButtonElement, chunks: Passage[]) {
    if (enCours) return;
    // Le lecteur concatène les passages sans ajouter de séparation.
    chunks = chunks.map((partie, i) => i ? { ...partie, content: (partie.intertitre ? '\n\n' : '\n') + partie.content } : partie);
    const meme = bouton.getAttribute('aria-pressed') === 'true';
    arreter?.();
    if (meme) return;
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    bouton.parentElement?.querySelector('[data-etat-lecture]')?.remove();
    message.dataset.etatLecture = '';
    bouton.after(message);
    enCours = true;
    bouton.setAttribute('aria-busy', 'true');
    message.textContent = en ? 'Opening…' : 'Ouverture…';
    try {
      if (!adresse) return navigateur(bouton, chunks, message, false);
      const nombre = chunks.reduce((somme, partie) => somme + partie.content.length, 0);
      const reponse = await fetch(adresse + '/reserver', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre }),
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(10000),
      });
      if (reponse.status === 429) {
        const refus = await reponse.json().catch(() => null);
        return navigateur(bouton, chunks, message, refus?.limite !== 'rythme');
      }
      if (!reponse.ok) throw new Error();
      const { jeton, domaine } = await reponse.json();
      if (!jeton || !domaine) throw new Error();
      const lecteur = await charger();
      const passages = chunks.map(({ content, lang, mimeType }) => ({ content, lang, mimeType }));
      await lecteur.launchAsync(jeton, domaine, { chunks: passages }, {
        uiLang: langue, cookiePolicy: 0, timeout: 20000,
        readAloudOptions: { autoplay: true, speed: Math.round(lireReglages().vitesse * 4) / 4 },
        onExit: () => bouton.focus(),
      });
      message.remove();
    } catch {
      navigateur(bouton, chunks, message, false);
    } finally {
      bouton.removeAttribute('aria-busy');
      enCours = false;
    }
  }

  const texte = bloc?.querySelector('textarea');
  if (texte && bloc) {
    const bouton = bloc.querySelector<HTMLButtonElement>('#ouvrir')!;
    bouton.disabled = !texte.value.trim();
    texte.oninput = () => { arreter?.(); bouton.disabled = !texte.value.trim(); };
    bouton.onclick = () => ouvrir(bouton, [passage(texte.value.trim())]);
    return;
  }

  if (!modele) return;
  function contenuCarte(carte: HTMLElement) {
    const { motFrancais, motAnglais, texte } = carte.dataset;
    const parties: Passage[] = [];
    if (motFrancais) parties.push(passage(motFrancais, 'fr-FR'));
    if (motAnglais) parties.push(passage(motAnglais, 'en-GB'));
    if (texte) parties.push(passage(texte));
    detailCarte(carte).forEach((texte, i) => {
      parties.push({ ...passage(texte), intertitre: i === 0 });
    });
    return parties;
  }

  for (const chapitre of document.querySelectorAll('.chapitre')) {
    const cartes = Array.from(chapitre.querySelectorAll<HTMLElement>('article.carte'));
    for (const carte of cartes) {
      const bouton = boutonCarte(carte, modele);
      bouton.onclick = () => ouvrir(bouton, contenuCarte(carte));
    }
    const titre = chapitre.querySelector('.chapitre-titre');
    if (!titre || !cartes.length) continue;
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'btn-ecouter';
    bouton.dataset.immersif = '';
    bouton.textContent = en ? 'Listen to the chapter' : 'Écouter le chapitre';
    bouton.onclick = () => {
      const ensemble = [passage(titre.textContent ?? '')];
      for (const intro of chapitre.querySelectorAll(':scope > .fiche-introduction')) {
        ensemble.push(passage(intro.textContent ?? ''));
      }
      ouvrir(bouton, ensemble.concat(cartes.flatMap(contenuCarte)));
    };
    titre.after(bouton);
  }
}
