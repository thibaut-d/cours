import { branches } from './choisir';

export function activerAtlas() {
  const atlas = document.querySelector<HTMLElement>('#atlas');
  if (!atlas) return;
  const fr = document.documentElement.lang === 'fr';
  const ouvrirMemoire = () => {
    const panneau = document.querySelector<HTMLDetailsElement>('#memoire-selective');
    if (panneau) panneau.open = true;
  };
  atlas.querySelector('a[href="#memoire-selective"]')?.addEventListener('click', ouvrirMemoire);
  if (location.hash === '#memoire-selective') ouvrirMemoire();
  const zone = atlas.querySelector<HTMLElement>('#exploration')!;
  const centre = zone.querySelector<HTMLSelectElement>('#centre')!;
  const modeles = new Map(
    Array.from(zone.querySelectorAll<HTMLTemplateElement>('[data-repere]'), (m) => [
      m.dataset.repere!,
      m.content,
    ]),
  );
  const afficher = (lieu: Element, nom: string) =>
    lieu.replaceChildren(modeles.get(nom)?.cloneNode(true) ?? nom);
  function mode(index: number) {
    zone.querySelectorAll<HTMLElement>('[data-mode]').forEach((section, i) => (section.hidden = i !== index));
    zone
      .querySelectorAll('nav button')
      .forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    zone.scrollIntoView({ block: 'start' });
  }
  function carte(nom: string) {
    centre.value = nom;
    zone.querySelector('[data-centre]')!.textContent = nom;
    afficher(zone.querySelector('[data-notice]')!, nom);
    const avant = zone.querySelector('[data-avant]')!,
      apres = zone.querySelector('[data-apres]')!;
    avant.replaceChildren();
    apres.replaceChildren();
    for (const lien of zone
      .querySelector<HTMLTemplateElement>('#relations')!
      .content.querySelectorAll('button')) {
      const { de, vers } = lien.dataset;
      if (de !== nom && vers !== nom) continue;
      const entree = vers === nom;
      const autre = entree ? de! : vers!;
      const bouton = document.createElement('button');
      const titre = document.createElement('strong');
      titre.textContent = autre;
      const relation = document.createElement('span');
      relation.textContent = entree ? lien.textContent + ' →' : '→ ' + lien.textContent;
      bouton.append(titre, relation);
      bouton.onclick = () => {
        carte(autre);
        centre.focus({ preventScroll: true });
      };
      (entree ? avant : apres).append(bouton);
    }
  }
  carte(centre.value);
  centre.onchange = () => carte(centre.value);
  atlas.querySelectorAll<HTMLButtonElement>('[data-ouvrir]').forEach((b) => {
    b.hidden = false;
    b.onclick = () => {
      mode(Number(b.dataset.ouvrir));
      if (!zone.contains(b)) centre.focus({ preventScroll: true });
    };
  });
  zone.querySelector('nav')!.hidden = false;
  zone.querySelectorAll<HTMLButtonElement>('[data-voir]').forEach((b) => {
    b.onclick = () => {
      carte(b.dataset.voir!);
      mode(1);
      centre.focus({ preventScroll: true });
    };
  });
  const duo = zone.querySelector<HTMLElement>('.duo')!;
  const selections = duo.querySelectorAll<HTMLSelectElement>('select');
  const commun = document.createElement('div');
  commun.setAttribute('aria-live', 'polite');
  duo.after(commun);
  function comparer() {
    commun.replaceChildren();
    selections.forEach((select) => afficher(select.closest('div')!.querySelector('[data-comparaison]')!, select.value));
    const [a,b] = duo.querySelectorAll<HTMLElement>('[data-criteres]');
    if (a && b && a.textContent === b.textContent) {
      const titre = document.createElement('h3');
      titre.textContent = fr ? 'Ce que les deux options ont en commun' : 'What both options have in common';
      commun.append(titre, a);
      b.remove();
    }
  }
  selections.forEach(select => select.onchange = comparer);
  comparer();
  const decision = zone.querySelector<HTMLElement>('[data-decision]')!;
  const conseil = zone.querySelector('[data-conseil]')!;
  const questions = zone.querySelectorAll<HTMLButtonElement>('[data-question]');
  const reponses = decision.querySelectorAll('button');
  const precision = zone.querySelector<HTMLElement>('[data-precision]')!;
  const suites = precision.querySelectorAll('button');
  questions.forEach(
    (b) =>
      (b.onclick = () => {
        questions.forEach((c) => c.setAttribute('aria-pressed', String(b === c)));
        decision.hidden = false;
        precision.hidden = true;
        decision.querySelector('p')!.textContent = b.dataset.question!;
        conseil.replaceChildren();
        reponses.forEach((rep) => {
          rep.setAttribute('aria-pressed', 'false');
          rep.onclick = () => {
            reponses.forEach((c) => c.setAttribute('aria-pressed', String(c === rep)));
            const nom = b.dataset[rep.dataset.reponse!]!;
            const suite = branches[nom];
            precision.hidden = !suite || suite[0] !== rep.dataset.reponse;
            conseil.replaceChildren();
            if (!suite || precision.hidden) {
              afficher(conseil, nom);
              return;
            }
            const [, question, oui, non, controle] = suite;
            precision.querySelector('p')!.textContent = question[fr ? 0 : 1];
            suites.forEach((bouton) => {
              bouton.setAttribute('aria-pressed', 'false');
              bouton.onclick = () => {
                suites.forEach((autre) => autre.setAttribute('aria-pressed', String(autre === bouton)));
                afficher(conseil, bouton.dataset.suite === 'oui' ? oui : non);
                const bilan = document.createElement('p');
                bilan.textContent = controle[fr ? 0 : 1];
                conseil.append(bilan);
              };
            });
          };
        });
      }),
  );
  for (const bouton of document.querySelectorAll<HTMLButtonElement>('[data-demo]')) {
    const panneau = Array.from(zone.querySelectorAll<HTMLDetailsElement>('.autre-demo')).find(
      (d) => d.querySelector<HTMLElement>('[data-experience]')?.dataset.experience === bouton.dataset.demo,
    );
    if (!panneau) continue;
    bouton.hidden = false;
    bouton.onclick = () => {
      mode(6);
      panneau.open = true;
      panneau.querySelector('summary')!.focus({ preventScroll: true });
      panneau.scrollIntoView({ block: 'start' });
    };
  }
  const cases = Array.from(zone.querySelectorAll<HTMLInputElement>('[data-lu]'));
  const bilan = zone.querySelector<HTMLElement>('[data-progression]')!;
  function compter() {
    bilan.hidden = false;
    bilan.textContent =
      cases.filter((c) => c.checked).length +
      ' / ' +
      cases.length +
      (fr ? ' chapitres lus sur cet appareil.' : ' chapters read on this device.');
  }
  try {
    cases.forEach((c) => {
      const cle = 'cours:atlas:lu:' + c.dataset.lu;
      c.checked = localStorage.getItem(cle) === '1';
      c.parentElement!.hidden = false;
      c.onchange = () => {
        compter();
        try {
          if (c.checked) localStorage.setItem(cle, '1');
          else localStorage.removeItem(cle);
        } catch {
          bilan.textContent = fr ? 'Stockage indisponible.' : 'Storage unavailable.';
        }
      };
    });
    compter();
  } catch {
    /* La lecture et les démonstrations restent disponibles. */
  }
}
