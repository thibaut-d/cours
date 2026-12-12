import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { planDiapositives } from '../lecon/diapositives';
import { leconSchema, type Lecon } from '../lecon/schema';
import { typographierLecon } from '../lib/typographie';
import { donneesDiapositives, fichiersImages } from './donnees';

const DOSSIER = join(process.cwd(), 'e2e', 'contenu-test', '6e', 'histoire', 'essai-publie');

function leconEssai(): Lecon {
  return typographierLecon(leconSchema.parse(parse(readFileSync(join(DOSSIER, 'lecon.yaml'), 'utf8'))));
}

/** Résolution factice : une adresse par fichier, image très haute (1:2) pour peser sur les décisions du plan. */
const resoudre = (fichier: string) => ({ url: `/cours/_astro/${fichier.replace(/\.webp$/, '')}.abc.webp`, largeur: 600, hauteur: 1200 });

describe('fichiersImages', () => {
  it('images des cartes, des détails et des questions, chacune une fois', () => {
    const lecon = leconEssai();
    const carte = lecon.chapitres[0]!.cartes[0]!;
    carte.image = { fichier: 'autre.webp', alt: 'a', credit: 'generee' };
    lecon.chapitres[0]!.questions = [{ question: 'Q ?', reponse: 'R.', image: { fichier: 'question.webp', alt: 'q', credit: 'generee' } }];
    expect([...fichiersImages(lecon)].sort()).toEqual(['autre.webp', 'essai.webp', 'question.webp']);
  });
  it('une image à générer (brouillon) n’a pas de fichier', () => {
    const lecon = leconEssai();
    lecon.chapitres = [{ titre: 'C', cartes: [{ motCle: 'm', image: { aGenerer: 'une photo', alt: 'a' } }] }];
    expect(fichiersImages(lecon)).toEqual(new Set());
  });
});

describe('donneesDiapositives', () => {
  const lecon = leconEssai();
  const donnees = donneesDiapositives(lecon, 'essai-publie', resoudre);

  it('résout la couverture pour le titre des versions illustrées', () => {
    const illustration = { fichier: 'couverture.webp', alt: 'La ligne de contrôle', credit: 'originale' as const };
    const illustre = donneesDiapositives({ ...lecon, illustration }, 'essai-publie', resoudre);
    expect(illustre.plan[0]).toMatchObject({ type: 'titre', titre: lecon.titre, image: illustration });
    expect(illustre.images[illustration.fichier]).toEqual(resoudre(illustration.fichier));
    expect(donnees.plan[0]).not.toHaveProperty('image');
  });

  it('meta : titre, langue, slug', () => expect(donnees.meta).toEqual({ titre: lecon.titre, langue: 'fr', slug: 'essai-publie' }));

  it('chaque image de la leçon, résolue en adresse du site avec les dimensions de l’original', () =>
    expect(donnees.images).toEqual({ 'essai.webp': { url: '/cours/_astro/essai.abc.webp', largeur: 600, hauteur: 1200 } }));

  it('le plan est celui du diaporama : mêmes proportions d’images', () => {
    expect(donnees.plan).toEqual(planDiapositives(lecon, 'fr', () => 0.5));
    // Les proportions comptent : en 4:3 supposé, le plan diffère (étiquettes, image du détail).
    expect(donnees.plan).not.toEqual(planDiapositives(lecon, 'fr'));
  });

  it('passe tel quel en JSON', () => expect(JSON.parse(JSON.stringify(donnees))).toEqual(donnees));
});
