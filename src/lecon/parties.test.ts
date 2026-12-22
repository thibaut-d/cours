import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PARTIES, decouper } from './parties';

const dossier = 'contenu/superieur/robotique';

describe('parties du parcours robotique', () => {
  const slugs = PARTIES.robotique!.flatMap((p) => p.cours);

  it('range chaque cours une seule fois, dans l’ordre du parcours', () => {
    const cours = readdirSync(dossier).filter((d) => existsSync(`${dossier}/${d}/lecon.yaml`))
      .map((d) => ({ d, ordre: Number(/^ordre: *(\d+)/m.exec(readFileSync(`${dossier}/${d}/lecon.yaml`, 'utf8'))![1]) }))
      .sort((a, b) => a.ordre - b.ordre).map((c) => c.d);
    expect(slugs).toEqual(cours);
  });
});

describe('decouper', () => {
  const partie = { titre: { fr: 'A', en: 'A' }, but: { fr: '', en: '' }, cours: ['a', 'b'] };

  it('numérote les étapes à la suite et garde les cours sans partie à la fin', () => {
    const tranches = decouper([{ slug: 'c' }, { slug: 'a' }, { slug: 'b' }], [partie]);
    expect(tranches.map((t) => t.elements.map((e) => [e.element.slug, e.etape]))).toEqual([[['a', 1], ['b', 2]], [['c', 3]]]);
  });

  it('sans parties, rend une seule tranche ; une partie vide disparaît', () => {
    expect(decouper([{ slug: 'x' }])).toEqual([{ elements: [{ element: { slug: 'x' }, etape: 1 }] }]);
    expect(decouper([{ slug: 'x' }], [partie])).toHaveLength(1);
  });
});
