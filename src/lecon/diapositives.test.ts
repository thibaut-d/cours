import { describe, expect, it } from 'vitest';
import type { Lecon } from './schema';
import { blocsEnSavoirPlus, type BlocEnSavoirPlus } from '../lib/en-savoir-plus';
import {
  HAUTEUR,
  HAUTEUR_IMAGE_DETAIL,
  INTERLIGNE,
  LARGEUR,
  MARGE,
  TAILLE,
  TAILLE_MIN,
  estimerLignes,
  planDiapositives,
  type Diapositive,
} from './diapositives';

type Carte = Lecon['chapitres'][number]['cartes'][number];

const IMAGE = { fichier: 'x.webp', alt: 'alt', credit: 'generee' as const };

function lecon(chapitres: Lecon['chapitres'], extra: Partial<Lecon> = {}): Lecon {
  return {
    titre: 'Rome',
    public: '6e',
    matiere: 'histoire',
    matiereLibelle: 'Histoire',
    ordre: 1,
    langue: 'fr',
    statut: 'publie',
    resume: 'Un résumé.',
    sources: [{ libelle: 'Source A' }],
    chapitres,
    ...extra,
  } as Lecon;
}

/** Une phrase d'environ dix mots. */
const PHRASE = 'Les Romains bâtissent des routes pavées pour relier toutes leurs villes.';

/** Un « en savoir plus » d'environ 900 mots, avec intertitres, listes et formules. */
function longEnSavoirPlus(): string {
  const paragraphe = Array.from({ length: 8 }, () => PHRASE).join(' '); // ~ 88 mots
  const blocs: string[] = [];
  for (let i = 0; i < 9; i++) {
    blocs.push(`## Partie ${i + 1}`);
    blocs.push(paragraphe);
    if (i % 3 === 0) blocs.push('- terme un : une définition assez longue pour tenir sur une ligne\n- terme deux : une autre définition');
    if (i % 3 === 1) blocs.push('= distance = vitesse × temps\n= temps = distance / vitesse');
  }
  return blocs.join('\n\n');
}

function compterMots(texte: string): number {
  return texte.split(/\s+/).filter(Boolean).length;
}

const ZONE_LARGEUR = LARGEUR - 2 * MARGE;
const ZONE_HAUTEUR = HAUTEUR - 2 * MARGE;

function hauteurDetail(blocs: BlocEnSavoirPlus[], image: boolean): number {
  const lignes = blocs.reduce((s, b) => s + estimerLignes(b, ZONE_LARGEUR, TAILLE), 0);
  return lignes * TAILLE * INTERLIGNE + (image ? HAUTEUR_IMAGE_DETAIL : 0);
}

describe('constantes', () => {
  it('fixe la diapositive de référence et les tailles de texte', () => {
    expect([LARGEUR, HAUTEUR, TAILLE, TAILLE_MIN, MARGE]).toEqual([1280, 720, 28, 24, 56]);
  });
});

describe('estimerLignes', () => {
  it('compte une ligne pour un texte court', () => {
    expect(estimerLignes('Bonjour', 1000, 28)).toBe(1);
  });

  it('coupe un texte long selon la largeur moyenne d’un caractère (0,6 × taille)', () => {
    // 0,6 × 20 = 12 px par caractère : 120 px = 10 caractères par ligne.
    expect(estimerLignes('aaaa bbbb cccc dddd', 120, 20)).toBe(2);
    expect(estimerLignes('aaaa bbbb cccc dddd eeee', 120, 20)).toBe(3);
    expect(estimerLignes('aaaa bbbbb', 120, 20)).toBe(1);
    expect(estimerLignes('aaaa bbbbb', 119, 20)).toBe(2);
  });

  it('compte une formule à une ligne par ligne, à 1,15 × taille', () => {
    expect(estimerLignes({ type: 'formule', texte: 'a = b\nc = d' }, 1000, 28)).toBeCloseTo(2 * 1.15);
  });

  it('compte les éléments d’une liste', () => {
    const liste: BlocEnSavoirPlus = { type: 'liste', items: [{ texte: 'un' }, { terme: 'deux', texte: 'trois' }] };
    expect(estimerLignes(liste, 1000, 28)).toBeGreaterThanOrEqual(2);
  });

  it('est déterministe', () => {
    const b = blocsEnSavoirPlus(longEnSavoirPlus())[1]!;
    expect(estimerLignes(b, 700, 28)).toBe(estimerLignes(b, 700, 28));
  });
});

describe('planDiapositives', () => {
  it('suit l’ordre complet d’une petite leçon', () => {
    const plan = planDiapositives(
      lecon(
        [
          {
            titre: 'Fondation',
            cartes: [{ motCle: 'Romulus', phrases: ['Il fonde Rome.'], enSavoirPlus: 'Un détail.' }, { motCle: 'Rémus' }],
            ensemble: {
              type: 'frise',
              periodes: [
                { libelle: 'Royauté', dates: '-753' },
                { libelle: 'République', dates: '-509' },
              ],
            },
            formule: 'Rome naît en -753.',
            questions: [
              { question: 'Qui fonde Rome ?', reponse: 'Romulus.' },
              { question: 'Quand ?', reponse: 'En -753.' },
            ],
          },
          { titre: 'Empire', cartes: [{ motCle: 'Auguste' }] },
        ],
        { sources: [{ libelle: 'Livre' }] },
      ),
      'fr',
    );
    expect(plan.map((d) => d.type)).toEqual([
      'titre',
      'chapitre',
      'carte',
      'detail',
      'carte',
      'ensemble',
      'formule',
      'question',
      'reponse',
      'question',
      'reponse',
      'chapitre',
      'carte',
      'sources',
    ]);
    expect(plan[0]).toMatchObject({ type: 'titre', titre: 'Rome', resume: 'Un résumé.', public: '6e', matiere: 'Histoire' });
    expect(plan[1]).toMatchObject({ type: 'chapitre', titre: 'Fondation', numero: 1 });
    expect(plan[2]).toMatchObject({ type: 'carte', rang: 1, total: 2, partie: 'entiere', imageReduite: false });
    expect(plan[3]).toMatchObject({ type: 'detail', suite: false, blocs: [{ type: 'paragraphe', texte: 'Un détail.' }] });
    expect(plan[6]).toMatchObject({ type: 'formule', texte: 'Rome naît en -753.' });
    expect(plan[7]).toMatchObject({ type: 'question', question: 'Qui fonde Rome ?', numero: 1 });
    expect(plan[8]).toMatchObject({ type: 'reponse', question: 'Qui fonde Rome ?', reponse: 'Romulus.', numero: 1 });
    expect(plan[10]).toMatchObject({ type: 'reponse', numero: 2 });
    expect(plan[11]).toMatchObject({ type: 'chapitre', titre: 'Empire', numero: 2 });
    expect(plan[13]).toMatchObject({ type: 'sources', sources: [{ libelle: 'Livre' }] });
  });

  it('donne le libellé du public dans la langue demandée', () => {
    const l = lecon([{ titre: 'C', cartes: [{ motCle: 'm' }] }], { public: 'superieur', langue: 'en' });
    const [titre] = planDiapositives(l, 'en');
    expect(titre).toMatchObject({ type: 'titre', public: 'Higher education' });
  });

  it('répartit un « en savoir plus » de 900 mots sur plusieurs diapositives de détail', () => {
    const texte = longEnSavoirPlus();
    expect(compterMots(texte)).toBeGreaterThanOrEqual(850);
    const carte: Carte = { motCle: 'Routes', phrases: [PHRASE], enSavoirPlus: texte, enSavoirPlusImage: IMAGE };
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr');
    const details = plan.filter((d): d is Extract<Diapositive, { type: 'detail' }> => d.type === 'detail');
    expect(details.length).toBeGreaterThanOrEqual(2);
    expect(details[0]!.suite).toBe(false);
    expect(details[1]!.suite).toBe(true);
    // L'image du détail est sur la première diapositive de détail seulement.
    expect(details[0]!.image).toEqual(IMAGE);
    expect(details.slice(1).every((d) => d.image === undefined)).toBe(true);
    // Chaque diapositive tient dans la zone utile.
    for (const d of details) expect(hauteurDetail(d.blocs, d.image !== undefined)).toBeLessThanOrEqual(ZONE_HAUTEUR);
    // Rien de perdu : formules et éléments de liste sont repris entiers, dans l'ordre.
    const origine = blocsEnSavoirPlus(texte);
    const reparti = details.flatMap((d) => d.blocs);
    const formules = (bs: BlocEnSavoirPlus[]) => bs.filter((b) => b.type === 'formule');
    const items = (bs: BlocEnSavoirPlus[]) => bs.flatMap((b) => (b.type === 'liste' ? b.items : []));
    expect(formules(reparti)).toEqual(formules(origine));
    expect(items(reparti)).toEqual(items(origine));
    const mots = (bs: BlocEnSavoirPlus[]) =>
      bs.map((b) => (b.type === 'liste' ? b.items.map((i) => `${i.terme ?? ''} ${i.texte}`).join(' ') : b.texte)).join(' ');
    expect(compterMots(mots(reparti))).toBe(compterMots(mots(origine)));
  });

  it('coupe entre phrases un paragraphe trop long pour une diapositive seule', () => {
    const paragraphe = Array.from({ length: 40 }, () => PHRASE).join(' ');
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [{ motCle: 'm', enSavoirPlus: paragraphe }] }]), 'fr');
    const details = plan.filter((d): d is Extract<Diapositive, { type: 'detail' }> => d.type === 'detail');
    expect(details.length).toBeGreaterThanOrEqual(2);
    for (const d of details) {
      expect(hauteurDetail(d.blocs, false)).toBeLessThanOrEqual(ZONE_HAUTEUR);
      for (const b of d.blocs) expect(b.type === 'paragraphe' && b.texte.endsWith('.')).toBe(true);
    }
  });

  it('réduit l’image puis passe la suite d’une carte trop longue sur une diapositive « suite »', () => {
    const points = Array.from({ length: 12 }, (_, i) => `Point ${i + 1} : une idée importante qui prend une bonne ligne de texte`);
    const carte: Carte = { motCle: 'Long', phrases: ['Une phrase.'], points, formule: 'a = b + c', image: IMAGE, notes: 'Dire ceci.' };
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr');
    const types = plan.map((d) => d.type);
    const i = types.indexOf('carte');
    expect(plan[i]).toMatchObject({ type: 'carte', imageReduite: true, partie: 'debut' });
    expect(plan[i + 1]).toMatchObject({ type: 'suite-carte' });
    const suites = plan.filter((d): d is Extract<Diapositive, { type: 'suite-carte' }> => d.type === 'suite-carte');
    expect(suites.flatMap((s) => s.points ?? [])).toEqual(points);
    expect(suites.filter((s) => s.formule === 'a = b + c')).toHaveLength(1);
  });

  it('réduit seulement l’image quand cela suffit', () => {
    // Chaque point tient sur une ligne à côté d'une image réduite, sur deux à côté d'une image pleine.
    const points = Array.from({ length: 10 }, (_, i) => `Point ${i + 1} : une idée courte, à retenir`);
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [{ motCle: 'm', points, image: IMAGE }] }]), 'fr');
    const cartes = plan.filter((d) => d.type === 'carte' || d.type === 'suite-carte');
    expect(cartes).toHaveLength(1);
    expect(cartes[0]).toMatchObject({ type: 'carte', partie: 'entiere', imageReduite: true });
  });

  it('met les notes sur la première diapositive de la carte seulement', () => {
    const carte: Carte = { motCle: 'm', phrases: ['p'], enSavoirPlus: longEnSavoirPlus(), notes: 'Insister ici.' };
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr');
    const avecNotes = plan.filter((d) => d.notes !== undefined);
    expect(avecNotes).toHaveLength(1);
    expect(avecNotes[0]).toMatchObject({ type: 'carte', notes: 'Insister ici.' });
  });

  it('donne une seule diapositive à une carte sans image ni « en savoir plus »', () => {
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [{ motCle: 'm', phrases: ['Une phrase.'] }] }]), 'fr');
    expect(plan.map((d) => d.type)).toEqual(['titre', 'chapitre', 'carte', 'sources']);
    expect(plan[2]).toMatchObject({ partie: 'entiere', imageReduite: false });
  });

  it('répartit une longue liste de sources sur plusieurs diapositives, chacune tenant dans la zone', () => {
    const sources = Array.from({ length: 40 }, (_, i) => ({
      libelle: `Source ${i + 1} : un ouvrage de référence au titre assez long pour occuper toute une ligne de la diapositive`,
    }));
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [{ motCle: 'm' }] }], { sources }), 'fr');
    const pages = plan.filter((d): d is Extract<Diapositive, { type: 'sources' }> => d.type === 'sources');
    expect(pages.length).toBeGreaterThanOrEqual(3);
    expect(pages.flatMap((p) => p.sources)).toEqual(sources);
    expect(pages.map((p) => p.suite)).toEqual([false, ...pages.slice(1).map(() => true)]);
    for (const p of pages) {
      const lignes = p.sources.reduce((s, src) => s + estimerLignes(src.libelle, LARGEUR - 2 * MARGE - 1.5 * TAILLE, TAILLE_MIN), 0);
      expect(lignes * TAILLE_MIN * INTERLIGNE).toBeLessThanOrEqual(HAUTEUR - 2 * MARGE - Math.ceil(2 * TAILLE * INTERLIGNE));
    }
  });

  it('montre l’image d’une question seulement avec sa réponse, comme sur la fiche', () => {
    const questions = [{ question: 'Pourquoi ?', reponse: 'Parce que.', image: IMAGE }];
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [{ motCle: 'm' }], questions }]), 'fr');
    const question = plan.find((d) => d.type === 'question')!;
    const reponse = plan.find((d) => d.type === 'reponse')!;
    expect('image' in question).toBe(false);
    expect(reponse).toMatchObject({ type: 'reponse', image: IMAGE });
  });
});
