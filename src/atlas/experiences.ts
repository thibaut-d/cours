import { identifier } from './direct/calculs';
import { manipuler, redessiner } from './direct/interactions';
import { tracer } from './traces';
import type { Dynamique } from './dynamiques';
import { attention, convolution, mlp } from './calculs';
import { fenetre, frontiere, nombre, tete } from './figures';

import { lireEtats } from './selectivite';

export function activerExperiences() {
  for (const bloc of document.querySelectorAll<HTMLElement>('[data-experience]')) {
    const t = (fr: string, en: string) => (bloc.lang === 'fr' ? fr : en);
    const fmt = (n: number) => nombre(n).replace('.', t(',', '.'));
    const champs = Array.from(bloc.querySelectorAll<HTMLInputElement>('input[type=range]'));
    const masque = bloc.querySelector<HTMLInputElement>('input[type=checkbox]');
    const svg = bloc.querySelector('svg')!;
    const resultat = bloc.querySelector<HTMLElement>('.resultat')!;
    const lecture = bloc.querySelector('button[data-lire]')!;
    const axe = champs[0]!;
    const id = bloc.dataset.profil ? identifier(bloc.dataset.profil) : undefined;
    if (id) manipuler(id, svg, champs);
    let minuterie: number | undefined;

    function actualiser() {
      const valeurs = champs.map((c) => c.valueAsNumber);
      if (!id)
        champs.forEach(
          (c, i) => (c.parentElement!.querySelector('[data-valeur]')!.textContent = fmt(valeurs[i]!)),
        );
      const [a = 0, b = 0, c = 0, d = 0] = valeurs;
      let bilan: string;
      // Les fragments SVG sont composés exclusivement de constantes et de valeurs numériques.
      if (id) {
        bilan = redessiner(id, bloc, champs, svg, t);
      } else if (bloc.dataset.experience === 'selectivite') {
        const trace = lireEtats(a,b,c,t);
        svg.innerHTML = trace.svg;
        bilan = trace.bilan;
      } else if (bloc.dataset.experience === 'mlp') {
        const { h1, h2, score } = mlp(b, c, a);
        svg.innerHTML = frontiere(a, b, c);
        bilan =
          `s = ${fmt(a)} × ${fmt(h1)} + ${fmt(h2)} − ${fmt(0.5)} = ${fmt(score)}. ` +
          (score > 0 ? t('Refaire la mesure.', 'Measure again.') : t('Aucune nouvelle mesure demandée.', 'No repeat requested.'));
      } else if (bloc.dataset.experience === 'cnn') {
        const { ligne, colonne, pixels, noyau, valeur } = convolution(a, b);
        svg.innerHTML = fenetre(a, b);
        bilan =
          `Y[${ligne}, ${colonne}] = ` +
          pixels.map((x, i) => `${x} × (${fmt(noyau[i]!)})`).join(' + ') +
          ' = ' +
          fmt(valeur);
      } else if (bloc.dataset.experience === 'transformer') {
        const causal = !!masque?.checked;
        const { poids, V, sortie } = attention(a - 1, b, c, d, causal);
        svg.innerHTML = tete(a - 1, b, c, d, causal);
        bilan =
          `Z${a} ≈ ` +
          poids.map((p, i) => `${fmt(p)} × ${V[i]}`).join(' + ') +
          ' ≈ ' +
          fmt(sortie) +
          t(' (poids arrondis).', ' (rounded weights).');
      } else {
        const trace = tracer(bloc.dataset.experience as Dynamique, a, b, c, d, bloc.lang === 'fr');
        svg.innerHTML = trace.dessin;
        bilan = trace.bilan;
      }
      resultat.textContent = bilan;
    }
    function pause() {
      window.clearInterval(minuterie);
      minuterie = undefined;
      lecture.textContent = t('Lire', 'Play');
    }
    function avancer(sens: number) {
      if (sens > 0 && axe.value === axe.max) axe.value = axe.min;
      else if (sens < 0 && axe.value === axe.min) axe.value = axe.max;
      else axe.stepUp(sens);
      actualiser();
    }
    bloc.addEventListener('input', () => {
      pause();
      actualiser();
    });
    lecture.addEventListener('click', () => {
      if (minuterie !== undefined) return pause();
      lecture.textContent = 'Pause';
      const nombreDePas = Math.round((Number(axe.max) - Number(axe.min)) / Number(axe.step));
      const saut = id ? Math.ceil(nombreDePas / 100) : 1;
      const delai = id ? Math.min(1100, Math.round((7500 * saut) / nombreDePas)) : 1300;
      minuterie = window.setInterval(() => avancer(saut), delai);
    });
    bloc.querySelectorAll<HTMLButtonElement>('[data-pas]').forEach(
      (b) =>
        (b.onclick = () => {
          pause();
          avancer(Number(b.dataset.pas));
        }),
    );
    bloc.querySelector('[data-retour]')!.addEventListener('click', () => {
      pause();
      champs.forEach((c) => (c.value = c.defaultValue));
      if (masque) masque.checked = false;
      actualiser();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause();
    });
    new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) pause();
    }).observe(bloc);
    actualiser();
    bloc.hidden = false;
    bloc.closest('details')?.addEventListener('toggle', pause);
  }
}
