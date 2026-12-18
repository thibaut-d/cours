export function activerAtlas() {
  const atlas = document.querySelector<HTMLElement>('#atlas');
  if (!atlas) return;
  const fr = document.documentElement.lang === 'fr';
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
  zone.querySelectorAll<HTMLSelectElement>('.duo select').forEach((select) => {
    const comparer = () =>
      afficher(select.closest('div')!.querySelector('[data-comparaison]')!, select.value);
    comparer();
    select.onchange = comparer;
  });
  const decision = zone.querySelector<HTMLElement>('[data-decision]')!;
  const conseil = zone.querySelector('[data-conseil]')!;
  const questions = zone.querySelectorAll<HTMLButtonElement>('[data-question]');
  const reponses = decision.querySelectorAll('button');
  questions.forEach(
    (b) =>
      (b.onclick = () => {
        questions.forEach((c) => c.setAttribute('aria-pressed', String(b === c)));
        decision.hidden = false;
        decision.querySelector('p')!.textContent = b.dataset.question!;
        conseil.replaceChildren();
        reponses.forEach((rep) => {
          rep.setAttribute('aria-pressed', 'false');
          rep.onclick = () => {
            reponses.forEach((c) => c.setAttribute('aria-pressed', String(c === rep)));
            afficher(conseil, b.dataset[rep.dataset.reponse!]!);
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
