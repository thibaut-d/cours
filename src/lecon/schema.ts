import { z } from 'zod';
import { IDS_PUBLICS } from './publics';
import { IDS_SUJETS } from './sujets';
import { defautReperes } from '../lib/en-savoir-plus';
import { simulations } from '../lib/simulations';
import { simulateurs } from '../lib/simulateurs';

const slug = z.string().regex(/^[a-z0-9-]+$/);
const texte = z.string().min(1);

const etiquette = z.object({
  texte: z.string(),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
});

const imageFichier = z.object({
  fichier: z.string().min(1), // chemin relatif au dossier de la leçon
  fondTransparent: z.boolean().optional(),
  alt: texte,
  credit: z.union([
    z.literal('generee'),
    z.literal('originale'),
    z.object({ auteur: z.string(), licence: z.string(), url: z.string() }),
  ]),
  etiquettes: z.array(etiquette).optional(),
});

const imageAGenerer = z.object({
  aGenerer: texte,
  alt: texte,
  etiquettes: z.array(etiquette).optional(),
});

const image = z.union([imageFichier, imageAGenerer]);

const analyse = z.union([texte, z.array(texte).min(1)]);
const syllabes = z.array(z.string().regex(/^\p{L}[\p{L}\p{M}]*$/u)).min(1);
const vocabulaire = z.object({
  id: slug,
  fr: syllabes,
  en: syllabes,
});

const exerciceBase = { consigne: z.string().optional(), indice: texte, explication: z.string().optional() };

const exercice = z.discriminatedUnion('type', [
  z.object({ type: z.literal('toucher'), ...exerciceBase, phrase: texte }),
  z.object({
    type: z.literal('choisir'),
    ...exerciceBase,
    phrase: z.string().optional(),
    choix: z.array(texte).min(2).max(4),
    reponse: texte,
  }),
  z.object({
    type: z.literal('ecrire'),
    ...exerciceBase,
    phrase: texte,
    reponse: z.union([texte, z.array(texte).min(1)]),
  }),
]);

export type Exercice = z.infer<typeof exercice>;

const carte = z
  .object({
    picto: slug.optional(),
    motCle: z.string().optional(),
    // Les barres indiquent les changements de couleur, sans modifier le mot lu ou exporté.
    decoupage: texte.refine(t => !/(?<!\p{L})\||\|(?!\p{L})/u.test(t), {
      message: 'Chaque barre doit séparer deux lettres.',
    }).optional(),
    identifiant: slug.optional(),
    synonymes: z.array(texte).optional(),
    vocabulaire: vocabulaire.optional(),
    phrases: z.array(z.string()).optional(),
    points: z.array(z.string()).optional(),
    formule: z.string().optional(),
    simulation: z.enum([...simulations, ...simulateurs] as [string, ...string[]]).optional(),
    // Programme Python ou C++ montré sur la carte ; sa sortie, vérifiée par scripts/verifier-code.mjs, est dans le .txt voisin.
    code: z.string().regex(/^code\/[a-z0-9-]+\.(py|cpp)$/).optional(),
    formuleTex: texte.optional(),
    profil: z.object({
      nom: texte,
      annee: z.number().int(),
      url: z.url({ protocol: /^https$/ }),
      type: z.enum(['architecture', 'objective', 'training', 'model', 'mechanism', 'case']),
      voisin: texte,
      parametre: texte,
      mesure: texte,
      second: texte,
      guide: texte,
      impression: z.array(z.number()).length(5),
      code: texte,
    }).optional(),
    // Un cas résolu dans la fiche. La première phrase expose la situation avant le dessin.
    exemple: z.object({
      // Une situation à observer avant de présenter la notion et son schéma.
      avant: z.literal(true).optional(),
      titre: texte,
      phrases: z.array(texte).min(2),
      image: imageFichier,
    }).optional(),
    enSavoirPlus: z.string().optional(),
    // Schéma ou image supplémentaire, affiché dans le « en savoir plus » (après son premier bloc).
    enSavoirPlusImage: image.optional(),
    // Plusieurs schémas déjà livrés (pas de `aGenerer`) : chacun prend la place d'un repère « !image » du texte, dans l'ordre.
    enSavoirPlusImages: z.array(imageFichier).min(1).optional(),
    notes: z.string().optional(),
    image: image.optional(),
    analyse: analyse.optional(),
    exercices: z.array(exercice).min(1).optional(),
  })
  .refine((c) => !c.decoupage || ((c.image || c.picto) && c.decoupage.replaceAll('|', '') === c.motCle), {
    message: 'Le découpage doit reproduire exactement le mot-clé de la carte avec image ou pictogramme.',
    path: ['decoupage'],
  })
  .superRefine((c, ctx) => {
    const message = defautReperes(c);
    if (message) ctx.addIssue({ code: 'custom', message, path: ['enSavoirPlus'] });
  })
  .refine((c) => !c.formuleTex || c.formule?.trim(), {
    message: 'Une formule TeX exige aussi une formule en texte pour la lecture et le PowerPoint.',
  })
  .refine((c) => c.image || c.motCle || c.phrases || c.points || c.formule || c.exercices, {
    message: 'Une carte doit avoir au moins une image, un mot-clé, des phrases, des points ou une formule.',
  })
  .refine((c) => !c.vocabulaire || (c.image && c.phrases?.length === 1 && c.enSavoirPlus && !c.motCle), {
    message: 'Une carte de vocabulaire attend une image, une phrase et un approfondissement. Ses syllabes forment le mot-clé.',
  });

const ensemble = z.union([
  z.object({ type: z.literal('mosaique') }),
  z.object({
    type: z.literal('frise'),
    periodes: z
      .array(z.object({ libelle: z.string(), dates: z.string(), carte: z.number().int().min(1).optional() }))
      .min(2),
  }),
]);

const chapitre = z.object({
  titre: z.string(),
  introduction: texte.optional(),
  cartes: z.array(carte).min(1),
  ensemble: ensemble.optional(),
  formule: z.string().optional(),
  questions: z.array(z.object({ question: z.string(), reponse: z.string(), image: image.optional(), analyse: analyse.optional() })).optional(),
  // Strict : un champ inconnu (par exemple des `exercices`, qui se posent sur une carte) serait sinon ignoré sans erreur.
}).strict();

export const leconSchema = z
  .object({
    titre: texte,
    public: z.enum(IDS_PUBLICS),
    matiere: slug,
    matiereLibelle: z.string(),
    matieresAssociees: z.array(z.object({ matiere: slug, libelle: texte })).optional(),
    // Sujets transversaux (liste fermée de `sujets.ts`), identiques dans toutes les langues d'une leçon.
    sujets: z
      .array(z.enum(IDS_SUJETS))
      .refine((s) => new Set(s).size === s.length, { message: 'sujet en double' })
      .default([]),
    ordre: z.number().int().min(1),
    langue: z.enum(['fr', 'en']).default('fr'),
    statut: z.enum(['brouillon', 'publie']),
    resume: z.string().optional(),
    approfondissementsReplies: z.boolean().optional(),
    introduction: texte.optional(),
    illustration: imageFichier.optional(),
    format: z.literal('vocabulaire').optional(),
    tp: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.zip$/).optional(),
    sources: z.array(z.object({ libelle: z.string(), url: z.url().optional() })).min(1),
    chapitres: z.array(chapitre).min(1),
  })
  .superRefine((lecon, ctx) => {
    const matieres = [lecon.matiere, ...(lecon.matieresAssociees ?? []).map(({ matiere }) => matiere)];
    if (new Set(matieres).size !== matieres.length) {
      ctx.addIssue({ code: 'custom', message: 'matière en double', path: ['matieresAssociees'] });
    }
    const idsVocabulaire = new Set<string>();
    const identifiants = new Set<string>();
    lecon.chapitres.forEach((chap, ic) => {
      chap.cartes.forEach((c, i) => {
        const path = ['chapitres', ic, 'cartes', i, 'vocabulaire'];
        if (c.identifiant) {
          if (identifiants.has(c.identifiant) || c.vocabulaire) {
            ctx.addIssue({
              code: 'custom',
              message: 'Identifiant de carte en double ou déjà fourni par le vocabulaire.',
              path: ['chapitres', ic, 'cartes', i, 'identifiant'],
            });
          }
          identifiants.add(c.identifiant);
        }
        if ((lecon.format === 'vocabulaire') !== Boolean(c.vocabulaire)) {
          ctx.addIssue({ code: 'custom', message: 'Le format vocabulaire attend des cartes de vocabulaire.', path });
        }
        if (c.vocabulaire) {
          if (idsVocabulaire.has(c.vocabulaire.id)) {
            ctx.addIssue({ code: 'custom', message: 'Identifiant de vocabulaire en double.', path });
          }
          idsVocabulaire.add(c.vocabulaire.id);
        }
        if (lecon.statut === 'publie' && c.enSavoirPlusImage && 'aGenerer' in c.enSavoirPlusImage) {
          ctx.addIssue({
            code: 'custom',
            message: `image à générer dans une leçon publiée (chapitre « ${chap.titre} », carte ${i + 1}, en savoir plus)`,
            path: ['chapitres', ic, 'cartes', i, 'enSavoirPlusImage'],
          });
        }
        if (lecon.statut === 'publie' && c.image && 'aGenerer' in c.image) {
          ctx.addIssue({
            code: 'custom',
            message: `image à générer dans une leçon publiée (chapitre « ${chap.titre} », carte ${i + 1})`,
            path: ['chapitres', ic, 'cartes', i, 'image'],
          });
        }
      });
      chap.questions?.forEach((q, i) => {
        if (lecon.statut === 'publie' && q.image && 'aGenerer' in q.image) {
          ctx.addIssue({
            code: 'custom',
            message: `image à générer dans une leçon publiée (chapitre « ${chap.titre} », question ${i + 1})`,
            path: ['chapitres', ic, 'questions', i, 'image'],
          });
        }
      });
      if (chap.ensemble?.type === 'frise') {
        chap.ensemble.periodes.forEach((p, i) => {
          if (p.carte !== undefined && p.carte > chap.cartes.length) {
            ctx.addIssue({
              code: 'custom',
              message: `la période « ${p.libelle} » vise la carte ${p.carte}, qui n'existe pas (le chapitre « ${chap.titre} » en a ${chap.cartes.length})`,
              path: ['chapitres', ic, 'ensemble', 'periodes', i, 'carte'],
            });
          }
        });
      }
    });
  });

export type Lecon = z.infer<typeof leconSchema>;
