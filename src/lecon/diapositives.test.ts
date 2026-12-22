import { describe, expect, it } from 'vitest';
import type { Lecon } from './schema';
import { blocsEnSavoirPlus, type BlocEnSavoirPlus } from '../lib/en-savoir-plus';
import {
  ENTETE,
  HAUTEUR,
  INTERLIGNE,
  LARGEUR,
  MARGE,
  TAILLE,
  TAILLE_MIN,
  dispositionLegende,
  estimerLignes,
  ECART,
  etiquettesNumerotees,
  hauteurBlocs,
  hauteurContenuDetail as hauteurDetail,
  hauteurCredit,
  planDiapositives,
  pointsCarte,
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
  it('présente le contexte de la leçon et du chapitre avant la première carte', () => {
    const cours = lecon([{ titre: 'Mesurer', introduction: 'Le lot contient trois tickets.', cartes: [{ motCle: 'exactitude' }] }],
      { introduction: 'Un service prépare les tickets.\n\nLe pilote doit être mesurable.' });
    const plan = planDiapositives(cours, 'fr');
    expect(plan.map((d) => d.type)).toEqual(['titre', 'introduction', 'introduction', 'chapitre', 'introduction', 'carte', 'sources']);
    expect(plan[4]).toMatchObject({ titre: 'Mesurer', texte: 'Le lot contient trois tickets.' });
  });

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
    for (const d of details) expect(hauteurDetail(d)).toBeLessThanOrEqual(ZONE_HAUTEUR - ENTETE);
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
      expect(hauteurDetail(d)).toBeLessThanOrEqual(ZONE_HAUTEUR - ENTETE);
      for (const b of d.blocs) expect(b.type === 'paragraphe' && b.texte.endsWith('.')).toBe(true);
    }
  });

  it('passe la suite d’une carte trop longue sur une diapositive « suite », l’image en grand sur la première', () => {
    const points = Array.from({ length: 12 }, (_, i) => `Point ${i + 1} : une idée importante qui prend une bonne ligne de texte`);
    const carte: Carte = { motCle: 'Long', phrases: ['Une phrase.'], points, formule: 'a = b + c', image: IMAGE, notes: 'Dire ceci.' };
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr');
    const types = plan.map((d) => d.type);
    const i = types.indexOf('carte');
    // Les phrases seules tiennent à côté de l'image entière : inutile de la réduire.
    expect(plan[i]).toMatchObject({ type: 'carte', imageReduite: false, partie: 'debut' });
    expect(plan[i + 1]).toMatchObject({ type: 'suite-carte' });
    const suites = plan.filter((d): d is Extract<Diapositive, { type: 'suite-carte' }> => d.type === 'suite-carte');
    expect(suites.flatMap((s) => s.points ?? [])).toEqual(points);
    expect(suites.filter((s) => s.formule === 'a = b + c')).toHaveLength(1);
  });

  it('rend une phrase analysée en liste « groupe : rôle », après les points', () => {
    const carte: Carte = { motCle: 'Phrase', points: ['Un point'], analyse: '[sujet:[det:Le] [nom:chat]] [verbe:dort] [cc-lieu:sur le lit].' };
    expect(pointsCarte(carte)).toEqual(['Un point', 'Le chat : sujet', 'dort : verbe', 'sur le lit : complément circonstanciel de lieu']);
    expect(pointsCarte({ motCle: 'm', analyse: ['[sujet:Il] [verbe:pleut].', '[sujet:Tu] [verbe:ris].'] })).toEqual([
      'Il : sujet',
      'pleut : verbe',
      'Tu : sujet',
      'ris : verbe',
    ]);
    // Une carte trop longue : les analyses passent sur les suites, comme les points.
    const points = Array.from({ length: 12 }, (_, i) => `Point ${i + 1} : une idée importante qui prend une bonne ligne de texte`);
    const plan = planDiapositives(lecon([{ titre: 'C', cartes: [{ ...carte, points }] }]), 'fr');
    const suites = plan.filter((d): d is Extract<Diapositive, { type: 'suite-carte' }> => d.type === 'suite-carte');
    expect(suites.flatMap((s) => s.points ?? [])).toContain('Le chat : sujet');
  });

  it('ajoute à la réponse d’une question la phrase analysée, en liste', () => {
    const plan = planDiapositives(
      lecon([{ titre: 'C', cartes: [{ motCle: 'm' }], questions: [{ question: 'Q ?', reponse: 'R.', analyse: '[sujet:Le chat] [verbe:dort].' }] }]),
      'fr',
    );
    expect(plan.find((d) => d.type === 'reponse')).toMatchObject({ reponse: 'R.', points: ['Le chat : sujet', 'dort : verbe'] });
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

  it('décide les colonnes de la vue d’ensemble : frise, une par période et trois au plus ; mosaïque, deux jusqu’à quatre cartes', () => {
    const periodes = (n: number) => Array.from({ length: n }, (_, i) => ({ libelle: `Période ${i + 1}`, dates: `${i}` }));
    const cartes = (n: number) => Array.from({ length: n }, (_, i) => ({ motCle: `m${i}` }));
    const colonnes = (chapitre: Lecon['chapitres'][number]) =>
      planDiapositives(lecon([chapitre]), 'fr').find((d): d is Extract<Diapositive, { type: 'ensemble' }> => d.type === 'ensemble')!.colonnes;
    expect(colonnes({ titre: 'C', cartes: cartes(2), ensemble: { type: 'frise', periodes: periodes(2) } })).toBe(2);
    expect(colonnes({ titre: 'C', cartes: cartes(2), ensemble: { type: 'frise', periodes: periodes(4) } })).toBe(3);
    expect(colonnes({ titre: 'C', cartes: cartes(1), ensemble: { type: 'mosaique' } })).toBe(1);
    expect(colonnes({ titre: 'C', cartes: cartes(4), ensemble: { type: 'mosaique' } })).toBe(2);
    expect(colonnes({ titre: 'C', cartes: cartes(5), ensemble: { type: 'mosaique' } })).toBe(3);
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

// ——— Décisions de mise en page prises dans le plan ———

const ratio43 = () => 4 / 3;

describe('etiquettesNumerotees', () => {
  const loin = [
    { texte: 'Alpes', x: 10, y: 10 },
    { texte: 'Sicile', x: 90, y: 90 },
  ];
  const proches = [
    { texte: 'Rome', x: 50, y: 50 },
    { texte: 'Tibre', x: 52, y: 54 },
  ];

  it('numérote au-delà de cinq étiquettes, quelle que soit la place', () => {
    const six = Array.from({ length: 6 }, (_, i) => ({ texte: 'a', x: i * 18, y: i * 18 }));
    expect(etiquettesNumerotees(six, 2000, 2000)).toBe(true);
  });

  it('garde les textes quand les étiquettes sont loin les unes des autres', () => {
    expect(etiquettesNumerotees(loin, 564, 423)).toBe(false);
  });

  it('numérote quand deux étiquettes se recouvrent à la taille de l’image', () => {
    expect(etiquettesNumerotees(proches, 564, 423)).toBe(true);
  });

  it('dépend de la taille de l’image sur la diapositive', () => {
    const voisines = [
      { texte: 'Rome', x: 40, y: 50 },
      { texte: 'Ostie', x: 60, y: 50 },
    ];
    expect(etiquettesNumerotees(voisines, 1000, 600)).toBe(false);
    expect(etiquettesNumerotees(voisines, 300, 200)).toBe(true);
  });

  it('garde le texte d’une seule étiquette', () => {
    expect(etiquettesNumerotees([{ texte: 'Rome', x: 50, y: 50 }], 100, 100)).toBe(false);
  });
});

describe('dispositionLegende', () => {
  it('met des noms courts sur deux colonnes, plus basses qu’une seule', () => {
    const d = dispositionLegende(['Alpes', 'Italie', 'Tibre', 'Rome', 'mer Méditerranée'], 564);
    expect(d.colonnes).toBe(2);
    expect(d.hauteur).toBeLessThan(dispositionLegende(['Alpes', 'Italie', 'Tibre', 'Rome', 'mer Méditerranée'], 200).hauteur);
  });

  it('garde une colonne quand la place manque', () => {
    expect(dispositionLegende(['Espagne', 'Gaule'], 200).colonnes).toBe(1);
  });
});

describe('décisions d’image dans le plan', () => {
  const etiquettes = [
    { texte: 'Rome', x: 50, y: 50 },
    { texte: 'Tibre', x: 52, y: 54 },
  ];

  it('décide pour chaque image de carte si ses étiquettes sont numérotées', () => {
    const cartes: Carte[] = [
      { motCle: 'a', phrases: [PHRASE], image: { ...IMAGE, etiquettes } },
      { motCle: 'b', phrases: [PHRASE], image: { ...IMAGE, etiquettes: [{ texte: 'Alpes', x: 10, y: 10 }, { texte: 'Sicile', x: 90, y: 90 }] } },
      { motCle: 'c', phrases: [PHRASE] },
    ];
    const plan = planDiapositives(lecon([{ titre: 'C', cartes }]), 'fr', ratio43);
    const [a, b, c] = plan.filter((d): d is Extract<Diapositive, { type: 'carte' }> => d.type === 'carte');
    expect(a!.miseEnPage).toMatchObject({ etiquettesNumerotees: true });
    expect(b!.miseEnPage).toMatchObject({ etiquettesNumerotees: false });
    expect(c!.miseEnPage).toBeUndefined();
  });

  it('tient compte des proportions de l’image (une image haute est plus étroite)', () => {
    const voisines = [
      { texte: 'Rome', x: 30, y: 50 },
      { texte: 'Ostie', x: 70, y: 50 },
    ];
    const carte: Carte = { motCle: 'a', phrases: [PHRASE], image: { ...IMAGE, etiquettes: voisines } };
    const decision = (ratio: number) =>
      (planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr', () => ratio).find((d) => d.type === 'carte') as Extract<Diapositive, { type: 'carte' }>)
        .miseEnPage!.etiquettesNumerotees;
    expect(decision(4 / 3)).toBe(false);
    expect(decision(1 / 3)).toBe(true);
  });

  it('décide aussi pour l’image d’un détail et celle d’une réponse', () => {
    const image = { ...IMAGE, etiquettes };
    const plan = planDiapositives(
      lecon([{ titre: 'C', cartes: [{ motCle: 'm', enSavoirPlus: 'Un détail.', enSavoirPlusImage: image }], questions: [{ question: 'Q ?', reponse: 'R.', image }] }]),
      'fr',
      ratio43,
    );
    expect(plan.find((d) => d.type === 'detail')).toMatchObject({ miseEnPage: { etiquettesNumerotees: true } });
    expect(plan.find((d) => d.type === 'reponse')).toMatchObject({ miseEnPage: { etiquettesNumerotees: true } });
  });
});

const DISPONIBLE_DETAIL = ZONE_HAUTEUR - ENTETE;
const details = (plan: Diapositive[]) => plan.filter((d): d is Extract<Diapositive, { type: 'detail' }> => d.type === 'detail');

describe('détail avec image', () => {
  it('donne une diapositive à chaque schéma, sans perdre de texte', () => {
    const autre = { ...IMAGE, fichier: 'autre.webp' };
    const carte: Carte = { motCle: 'm', enSavoirPlus: 'Départ.\n\nUn.\n\n!image\n\nDeux.\n\n!image\n\nFin.', enSavoirPlusImages: [IMAGE, autre] };
    const ds = details(planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr', ratio43));
    expect(ds.map((d) => d.image)).toEqual([undefined, IMAGE, autre]);
    expect(ds.map((d) => d.suite)).toEqual([false, true, true]);
    expect(ds.flatMap((d) => d.blocs).map((b) => (b.type === 'liste' ? '' : b.texte))).toEqual(['Départ.', 'Un.', 'Deux.', 'Fin.']);
    for (const d of ds) expect(hauteurDetail(d)).toBeLessThanOrEqual(DISPONIBLE_DETAIL);
  });

  it('garde sous un intertitre le texte qui introduit le schéma, même s’il est plus haut que lui', () => {
    const texte = Array.from({ length: 5 }, () => PHRASE).join(' ');
    const carte: Carte = { motCle: 'm', enSavoirPlus: `## Remèdes\n\n${texte}`, enSavoirPlusImage: IMAGE };
    const [d, ...suite] = details(planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr', ratio43));
    expect(suite).toEqual([]);
    expect(d!.blocs.map((b) => b.type)).toEqual(['intertitre', 'paragraphe']);
    expect(d!.cote!.blocs).toBe(2);
    expect(hauteurDetail(d!)).toBeLessThanOrEqual(DISPONIBLE_DETAIL);
  });

  it('place l’image à droite du texte quand le premier bloc est court', () => {
    const carte: Carte = { motCle: 'm', enSavoirPlus: 'Vue du ciel, la ville grandit le long des routes.', enSavoirPlusImage: IMAGE };
    const [d] = details(planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr', ratio43));
    expect(d!.cote).toBeDefined();
    expect(d!.cote!.blocs).toBe(1);
    expect(d!.cote!.largeur).toBeLessThanOrEqual(0.45 * ZONE_LARGEUR);
    expect(d!.cote!.hauteur).toBeCloseTo(d!.cote!.largeur * 0.75);
  });

  it('empile l’image sous un premier bloc long', () => {
    const long = Array.from({ length: 9 }, () => PHRASE).join(' ');
    const carte: Carte = { motCle: 'm', enSavoirPlus: `${long}\n\nUn autre paragraphe.`, enSavoirPlusImage: IMAGE };
    const [d] = details(planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr', ratio43));
    expect(d!.image).toEqual(IMAGE);
    expect(d!.cote).toBeUndefined();
  });

  it('fait tenir la première diapositive, texte et image côte à côte', () => {
    const carte: Carte = {
      motCle: 'm',
      enSavoirPlus: [PHRASE, PHRASE, `${PHRASE} ${PHRASE} ${PHRASE}`, PHRASE].join('\n\n'),
      enSavoirPlusImage: IMAGE,
    };
    const [d] = details(planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr', ratio43));
    expect(hauteurDetail(d!)).toBeLessThanOrEqual(DISPONIBLE_DETAIL);
  });

  // Carte des Gaulois (6e, Empire romain) : le crédit, long, passe sur deux lignes sous l'image à droite du
  // texte ; compté pour une seule ligne, la diapositive débordait de 29 px.
  it('compte un crédit long sur plusieurs lignes sous l’image à droite du texte', () => {
    const credit = { auteur: 'Ancient World Mapping Center ; Natural Earth', licence: 'ODbL', url: 'https://github.com/AWMC/geodata' };
    const image = {
      fichier: 'x.webp',
      alt: 'alt',
      credit,
      etiquettes: [
        { texte: 'Arvernes', x: 44.4, y: 62 },
        { texte: 'Éduens', x: 50.5, y: 52 },
        { texte: 'Gaule romaine', x: 45, y: 86 },
        { texte: 'Rhin', x: 75, y: 21 },
        { texte: 'Germains', x: 86, y: 36 },
      ],
    };
    const carte: Carte = {
      motCle: 'Gaulois',
      enSavoirPlus: [
        'La Gaule compte une soixantaine de peuples. Chacun a son territoire, ses chefs et sa ville principale. Au sud, une partie de la Gaule est déjà romaine.',
        '## Comment vivent-ils ?',
        'Les Gaulois sont des paysans, des artisans habiles et des guerriers. Certains vivent dans de grandes villes fortifiées sur des collines, les oppidums.',
      ].join('\n\n'),
      enSavoirPlusImage: image,
    };
    const plan = (c: typeof credit) => details(planDiapositives(lecon([{ titre: 'C', cartes: [{ ...carte, enSavoirPlusImage: { ...image, credit: c } }] }]), 'fr', ratio43));
    const [d] = plan(credit);
    expect(d!.cote).toBeDefined();
    // Même image avec un crédit court : la boîte sous le texte compte une ligne de crédit de plus avec le long.
    const [court] = plan({ ...credit, auteur: 'AWMC' });
    const lignes = (x: Extract<Diapositive, { type: 'detail' }>) => Math.floor((hauteurCredit(x.image!, x.cote!.largeur) - 4) / (TAILLE_MIN * INTERLIGNE));
    expect(lignes(court!)).toBe(1);
    expect(lignes(d!)).toBeGreaterThanOrEqual(2);
    expect(hauteurDetail(d!)).toBeGreaterThan(hauteurDetail({ ...d!, image: court!.image! }));
    for (const x of plan(credit)) expect(hauteurDetail(x)).toBeLessThanOrEqual(DISPONIBLE_DETAIL - 4);
  });
});

describe('pas de diapositive « suite » presque vide', () => {
  /** Paragraphe d'environ `n` lignes pleine largeur. */
  const lignes = (n: number) => Array.from({ length: Math.round(n * 1.75) }, () => PHRASE).join(' ').slice(0, n * 62 - 2) + '.';

  it('rééquilibre un détail dont la fin ne ferait que quelques lignes', () => {
    // Le remplissage glouton donnerait une première diapositive pleine et une suite de deux lignes.
    const blocs = [lignes(5), lignes(3), '## Intertitre', '- un\n- deux', lignes(2)];
    const carte: Carte = { motCle: 'm', enSavoirPlus: blocs.join('\n\n') };
    const ds = details(planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr'));
    expect(ds.length).toBe(2);
    for (const d of ds) expect(hauteurDetail(d)).toBeLessThanOrEqual(DISPONIBLE_DETAIL);
    expect(hauteurDetail(ds[1]!)).toBeGreaterThanOrEqual(DISPONIBLE_DETAIL / 4);
    // L'intertitre reste avec ce qu'il annonce.
    const premiere = ds[0]!.blocs;
    expect(premiere[premiere.length - 1]!.type).not.toBe('intertitre');
  });

  it('ne perd ni ne double aucun mot en rééquilibrant', () => {
    const texte = [lignes(6), lignes(6), lignes(3)].join('\n\n');
    const ds = details(planDiapositives(lecon([{ titre: 'C', cartes: [{ motCle: 'm', enSavoirPlus: texte }] }]), 'fr'));
    const mots = ds.flatMap((d) => d.blocs).map((b) => (b.type === 'paragraphe' ? b.texte : '')).join(' ');
    expect(compterMots(mots)).toBe(compterMots(texte));
    for (const d of ds.slice(1)) expect(hauteurDetail(d)).toBeGreaterThanOrEqual(DISPONIBLE_DETAIL / 4);
  });

  it('ne laisse pas une formule seule sur une suite de carte', () => {
    const points = Array.from({ length: 13 }, (_, i) => `Point ${i + 1} : une idée importante qui prend une bonne ligne de texte`);
    const carte: Carte = { motCle: 'Long', phrases: ['Une phrase.'], points, formule: 'a = b + c', image: IMAGE };
    const suites = planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr').filter(
      (d): d is Extract<Diapositive, { type: 'suite-carte' }> => d.type === 'suite-carte',
    );
    expect(suites.flatMap((s) => s.points ?? [])).toEqual(points);
    for (const s of suites) expect((s.points ?? []).length).toBeGreaterThan(0);
  });

  it('fait tenir chaque suite de carte, formule comprise, quel que soit le nombre de points', () => {
    for (let n = 8; n <= 30; n++) {
      const points = Array.from({ length: n }, (_, i) => `Étape ${i + 1} : on ajuste un peu chaque paramètre du modèle.`);
      const carte: Carte = { motCle: 'Long', phrases: [PHRASE, PHRASE], points, formule: 'paramètre ← paramètre − pas × pente' };
      const suites = planDiapositives(lecon([{ titre: 'C', cartes: [carte] }]), 'fr').filter(
        (d): d is Extract<Diapositive, { type: 'suite-carte' }> => d.type === 'suite-carte',
      );
      for (const s of suites) {
        const blocs: BlocEnSavoirPlus[] = [];
        if (s.points) blocs.push({ type: 'liste', items: s.points.map((texte) => ({ texte })) });
        if (s.formule) blocs.push({ type: 'formule', texte: s.formule });
        expect(hauteurBlocs(blocs, ZONE_LARGEUR)).toBeLessThanOrEqual(ZONE_HAUTEUR - ENTETE - ECART);
      }
      expect(suites.flatMap((s) => s.points ?? [])).toEqual(points);
    }
  });

  it('ne laisse pas une source seule sur la dernière diapositive de sources', () => {
    const libelle = 'Un ouvrage de référence au titre assez long pour occuper toute une ligne de la diapositive';
    // Assez de sources pour une page pleine et une de plus.
    const parPage = Math.floor((ZONE_HAUTEUR - ENTETE) / (2 * TAILLE_MIN * INTERLIGNE));
    const sources = Array.from({ length: parPage + 1 }, (_, i) => ({ libelle: `${i + 1}. ${libelle}` }));
    const pages = planDiapositives(lecon([{ titre: 'C', cartes: [{ motCle: 'm' }] }], { sources }), 'fr').filter(
      (d): d is Extract<Diapositive, { type: 'sources' }> => d.type === 'sources',
    );
    expect(pages.length).toBe(2);
    expect(pages.flatMap((p) => p.sources)).toEqual(sources);
    expect(pages[1]!.sources.length).toBeGreaterThan(1);
  });
});
