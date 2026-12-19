import { comparer, depart, executer, cible, distance, type Point } from './monde';

export function activerPalet(table: HTMLElement) {
  const t = (fr: string, en: string) => (table.lang === 'fr' ? fr : en);
  const nombre = (x: number) => Number(x.toFixed(3)).toLocaleString(table.lang);
  const position = (p: Point) =>
    nombre(p.x) + t(' cm à droite, hauteur ', ' cm right, height ') + nombre(p.y) + ' cm';
  const zone = (s: string) => table.querySelector<HTMLElement>(s)!;
  const bouton = (s: string) => table.querySelector<HTMLButtonElement>('[data-' + s + ']')!;
  const horizon = table.querySelector<HTMLInputElement>('[data-horizon]')!;
  const derive = table.querySelector<HTMLInputElement>('[data-derive]')!;
  const options = Array.from(table.querySelectorAll<HTMLInputElement>('[name=voie]'));
  const jouer = bouton('jouer');
  const coord = (p: Point) => [40 + 20 * p.x, 150 - 20 * p.y];
  const ligne = (points: Point[], couleur: string, tirets: string, largeur: number) =>
    '<polyline points="' +
    points.map((p) => coord(p).join(',')).join(' ') +
    '" fill="none" stroke="' +
    couleur +
    '" stroke-dasharray="' +
    tirets +
    '" stroke-width="' +
    largeur +
    '" stroke-linejoin="round"/>';
  let origine = depart,
    pas = 0,
    minuterie: number | undefined;
  function pause() {
    window.clearInterval(minuterie);
    minuterie = undefined;
    jouer.textContent = t('Exécuter', 'Run');
  }
  function afficher(choisir = false) {
    const { plans, meilleur } = comparer(origine, horizon.valueAsNumber);
    if (choisir) options[plans.indexOf(meilleur)]!.checked = true;
    const plan = plans[options.findIndex((o) => o.checked)]!;
    const etat = executer(plan, derive.valueAsNumber, pas);
    pas = etat.rang;
    const { trace, position: p, attendue, ecart, refus } = etat;
    const fini = refus || pas === plan.commandes.length;
    if (fini) pause();
    bouton('pousser').disabled = fini;
    bouton('avant').disabled = pas === 0;
    bouton('revoir').disabled = p.x === origine.x || p.x === cible;
    zone('[data-n]').textContent = String(horizon.valueAsNumber);
    zone('[data-d]').textContent = nombre(derive.valueAsNumber);
    table.querySelectorAll('[data-cout]').forEach((el, i) => {
      const v = plans[i]!;
      el.textContent =
        nombre(v.cout) +
        (v.bloque ? t(' · interdit', ' · blocked') : v === meilleur ? t(' · conseillé', ' · suggested') : '');
    });
    const [x, y] = coord(p),
      [a, b] = coord(attendue);
    const dessin =
      plans
        .filter((v) => v !== plan)
        .map((v) => ligne(v.trajet, '#788598', '4 4', 2))
        .join('') +
      ligne(plan.trajet, '#6342a0', '8 5', 5) +
      ligne(trace, '#ad420a', 'none', 3) +
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="20" fill="#f58926" stroke="#883600" stroke-width="2"/>' +
      '<circle cx="' +
      a +
      '" cy="' +
      b +
      '" r="6" fill="white" stroke="#6342a0" stroke-width="3"/>';
    zone('[data-traces]').innerHTML = dessin;
    const bilan = plans.every((v) => v.bloque)
      ? t('Les trois trajets sont bloqués. ', 'All three paths are blocked. ') +
        (origine.x === 4 && origine.y === 0
          ? t(
              'Il faudrait monter ou descendre de plus de 3 cm en un seul geste. Le bras est limité à 2 cm. ',
              'The puck would have to move up or down by more than 3 cm in one push. The arm can only shift it by 2 cm. ',
            )
          : '') +
        t(
          'Repars du début avec au moins trois pas de prévision. ',
          'Reset and look at least three steps ahead. ',
        )
      : refus
        ? t('Poussée refusée. Le palet reste en place. ', 'Push rejected. The puck stays put. ')
        : p.x === cible
          ? t('Distance au centre de la cible', 'Distance to the target centre') +
            ' = ' +
            nombre(distance(p)) +
            ' cm. '
          : fini
            ? t('Horizon atteint. ', 'End of plan. ')
            : '';
    const etape = t('Pas ', 'Step ') + pas + ' / ' + plan.commandes.length + '. ';
    // Au départ du nouveau plan, la mesure est connue. Il n’y a pas encore de prévision à évaluer.
    let lecture: string;
    if (pas === 0) {
      if (origine.x > 0) {
        lecture =
          t('Nouveau départ à ', 'New starting point at ') +
          position(origine) +
          t('. Le palet n’a pas bougé. ', '. The puck has not moved. ') +
          (bilan ||
            t('Hauteur prévue après la prochaine poussée', 'Predicted height after the next push') +
              ' = ' +
              nombre(plan.trajet[1]!.y) +
              ' cm.');
      } else {
        const direct = plans[0]!;
        lecture = direct.bloque
          ? t(
              'Au troisième pas, le trajet direct est bloqué. Distance restante + pénalité = ',
              'The straight path is blocked on the third push. Distance left + penalty = ',
            ) +
            nombre(distance(direct.trajet.at(-1)!)) +
            ' + 20 = ' +
            nombre(direct.cout) +
            ' cm.'
          : t(
              'Distance restante prévue pour le trajet choisi',
              'Predicted distance left on the selected path',
            ) +
            ' = ' +
            nombre(plan.cout) +
            ' cm.';
      }
    } else {
      lecture =
        bilan +
        (refus
          ? t('Position prévue à ', 'Predicted position at ') +
            position(attendue) +
            t('. Palet arrêté à ', '. Puck stopped at ') +
            position(p)
          : t('Hauteur prévue', 'Predicted height') +
            ' = ' +
            nombre(attendue.y) +
            t(' cm. Hauteur mesurée', ' cm. Measured height') +
            ' = ' +
            nombre(p.y) +
            ' cm') +
        t('. Écart', '. Error') +
        ' = ' +
        nombre(ecart) +
        ' cm.';
    }
    zone('[role=status]').textContent = etape + lecture;
    return etat;
  }
  function reprise(choisir = false) {
    pause();
    pas = 0;
    afficher(choisir);
  }
  horizon.oninput = () => reprise(true);
  derive.oninput = () => reprise();
  options.forEach((o) => (o.onchange = () => reprise()));
  bouton('avant').onclick = () => {
    pause();
    pas--;
    afficher();
  };
  bouton('pousser').onclick = () => {
    pause();
    pas++;
    afficher();
  };
  jouer.onclick = () => {
    if (minuterie !== undefined) {
      pause();
      return;
    }
    if (bouton('pousser').disabled) reprise();
    jouer.textContent = 'Pause';
    minuterie = window.setInterval(() => {
      pas++;
      afficher();
    }, 850);
  };
  bouton('revoir').onclick = () => {
    origine = afficher().position;
    reprise(true);
  };
  bouton('zero').onclick = () => {
    origine = depart;
    horizon.value = horizon.defaultValue;
    derive.value = '0';
    reprise(true);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  afficher(true);
  new IntersectionObserver(([e]) => {
    if (!e?.isIntersecting) pause();
  }).observe(table);
  table.hidden = false;
}
