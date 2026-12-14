import { lireReglages } from './reglages';

type Passage = { content: string; lang: string; mimeType: 'text/plain' };
type Acces = { billet: string; expiration: number };
type Lecteur = {
  launchAsync(jeton: string, domaine: string, texte: { chunks: Passage[] }, options: {
    uiLang: string; cookiePolicy: 0; onExit: () => void; timeout: number;
    readAloudOptions: { speed: number };
  }): Promise<unknown>;
};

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

const cle = 'cours-lecteur-microsoft';
function valide(acces: Acces | null): acces is Acces {
  return !!acces?.billet && acces.expiration > Date.now() + 30000;
}

export function installerLecteur() {
  const bloc = document.querySelector<HTMLElement>('[data-lecteur]');
  const adresse = bloc?.dataset.lecteur;
  if (!bloc || !adresse) return;
  const en = document.documentElement.lang.startsWith('en');
  const langue = en ? 'en-GB' : 'fr-FR';
  const passage = (content: string, lang = langue): Passage => ({ content, lang, mimeType: 'text/plain' });
  const erreur = en ? 'Reader unavailable. Try again.' : 'Lecteur indisponible. Réessaie.';
  const expire = en ? 'Enable access again in Microsoft Immersive Reader.' : 'Réactive ton accès dans le lecteur immersif Microsoft.';
  bloc.hidden = false;
  function session(): Acces | null {
    try { return JSON.parse(sessionStorage.getItem(cle) ?? 'null'); }
    catch { return null; }
  }

  let arreter: (() => void) | undefined;
  function navigateur(bouton: HTMLButtonElement, chunks: Passage[], message: HTMLElement, limite: boolean) {
    const impossible = en ? 'Speech unavailable on this device.' : 'Lecture vocale indisponible sur cet appareil.';
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      message.textContent = impossible;
      return;
    }
    const synthese = window.speechSynthesis;
    const initial = bouton.textContent;
    message.textContent = limite
      ? (en ? 'Monthly allowance reached. Reading in your browser.' : 'Quota mensuel insuffisant. Lecture par le navigateur.')
      : (en ? 'Microsoft unavailable. Reading in your browser.' : 'Microsoft indisponible. Lecture par le navigateur.');
    bouton.textContent = en ? 'Stop reading' : 'Arrêter la lecture';
    bouton.setAttribute('aria-pressed', 'true');
    const fin = () => {
      if (arreter !== fin) return;
      arreter = undefined;
      bouton.textContent = initial;
      bouton.removeAttribute('aria-pressed');
      message.remove();
      synthese.cancel();
    };
    arreter = fin;
    const segments = chunks.flatMap(({ content, lang }) =>
      (content.match(/.{1,180}(?:\s+|$)|.{1,180}/gsu) ?? []).map(texte => ({ texte, lang })));
    function suivant() {
      if (arreter !== fin) return;
      const segment = segments.shift();
      if (!segment) return fin();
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
    const meme = bouton.getAttribute('aria-pressed') === 'true';
    arreter?.();
    if (meme) return;
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    bouton.parentElement?.querySelector('[data-etat-lecture]')?.remove();
    message.dataset.etatLecture = '';
    bouton.after(message);
    const acces = session();
    if (!valide(acces)) {
      message.textContent = expire;
      if (formulaire) afficherAcces();
      return;
    }
    enCours = true;
    bouton.setAttribute('aria-busy', 'true');
    message.textContent = en ? 'Opening…' : 'Ouverture…';
    try {
      document.querySelector<HTMLButtonElement>('article .btn-ecouter[aria-pressed="true"]')?.click();
      const nombre = chunks.reduce((somme, partie) => somme + partie.content.length, 0);
      const reponse = await fetch(adresse + '/reserver', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ billet: acces.billet, nombre }),
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(10000),
      });
      if (session()?.billet !== acces.billet) return;
      if (reponse.status === 429) return navigateur(bouton, chunks, message, true);
      if (!reponse.ok) throw new Error();
      const { jeton, domaine } = await reponse.json();
      if (!jeton || !domaine) throw new Error();
      const lecteur = await charger();
      if (session()?.billet !== acces.billet) return;
      await lecteur.launchAsync(jeton, domaine, { chunks }, {
        uiLang: langue, cookiePolicy: 0, timeout: 20000,
        readAloudOptions: { speed: lireReglages().vitesse },
        onExit: () => bouton.focus(),
      });
      message.remove();
    } catch {
      if (session()?.billet === acces.billet) navigateur(bouton, chunks, message, false);
    } finally {
      bouton.removeAttribute('aria-busy');
      enCours = false;
    }
  }

  const formulaire = bloc.querySelector<HTMLFormElement>('#acces-lecture');
  function afficherAcces() {
    if (!formulaire) return;
    const actif = valide(session());
    formulaire.hidden = actif;
    bloc!.querySelector<HTMLElement>('#lecture-libre')!.hidden = !actif;
    bloc!.querySelector('[role=status]')!.textContent = actif
      ? (en ? 'Access enabled for this tab.' : 'Accès activé dans cet onglet.') : '';
  }
  if (formulaire) {
    const code = formulaire.querySelector('input')!;
    const etat = bloc.querySelector('[role=status]')!;
    const texte = bloc.querySelector('textarea')!;
    const bouton = bloc.querySelector<HTMLButtonElement>('#ouvrir')!;
    afficherAcces();
    formulaire.onsubmit = async (e) => {
      e.preventDefault();
      const activer = formulaire.querySelector('button')!;
      activer.disabled = true;
      etat.textContent = en ? 'Checking…' : 'Vérification…';
      try {
        const reponse = await fetch(adresse, {
          method: 'POST', headers: { 'x-functions-key': code.value.trim() },
          cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000),
        });
        if ([401, 403].includes(reponse.status)) {
          etat.textContent = en ? 'Check your code.' : 'Vérifie ton code.';
          return;
        }
        if (!reponse.ok) throw new Error();
        const acces: Acces = await reponse.json();
        if (!valide(acces)) throw new Error();
        sessionStorage.setItem(cle, JSON.stringify(acces));
        afficherAcces();
        texte.focus();
      } catch {
        etat.textContent = erreur;
      } finally {
        code.value = '';
        activer.disabled = false;
      }
    };
    texte.oninput = () => { arreter?.(); bouton.disabled = !texte.value.trim(); };
    bouton.onclick = () => ouvrir(bouton, [passage(texte.value.trim())]);
    bloc.querySelector<HTMLButtonElement>('#quitter')!.onclick = () => {
      arreter?.();
      sessionStorage.removeItem(cle);
      texte.value = '';
      bouton.disabled = true;
      afficherAcces();
      code.focus();
    };
    return;
  }

  document.addEventListener('click', e => {
    if (e.target instanceof Element && e.target.closest('article .btn-ecouter:not([data-immersif])')) arreter?.();
  }, true);
  if (!valide(session())) return;
  function ajouter(cible: Element, titre: string, morceaux: Passage[]) {
    if (!morceaux.length) return;
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.dataset.immersif = '';
    bouton.className = 'btn-ecouter';
    bouton.textContent = titre;
    bouton.onclick = () => ouvrir(bouton, morceaux);
    cible.after(bouton);
  }
  for (const chapitre of document.querySelectorAll('.chapitre')) {
    const titre = chapitre.querySelector('.chapitre-titre');
    if (!titre) continue;
    const ensemble = [passage(titre.textContent ?? '')];
    for (const intro of chapitre.querySelectorAll(':scope > .fiche-introduction')) {
      ensemble.push(passage(intro.textContent ?? ''));
    }
    for (const carte of chapitre.querySelectorAll<HTMLElement>('article.carte')) {
      const { motFrancais, motAnglais, texte } = carte.dataset;
      const parties: Passage[] = [];
      if (motFrancais) parties.push(passage(motFrancais, 'fr-FR'));
      if (motAnglais) parties.push(passage(motAnglais, 'en-GB'));
      if (texte) parties.push(passage(texte));
      ensemble.push(...parties);
      const fin = carte.lastElementChild;
      if (fin) ajouter(fin, en ? 'Immersive Reader' : 'Lecture immersive', parties);
    }
    ajouter(titre, en ? 'Read chapter with Microsoft' : 'Lire le chapitre avec Microsoft', ensemble);
  }
}
