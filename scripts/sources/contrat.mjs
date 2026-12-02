// Contrat JSON de description des fiches (conception § 6) : schémas zod et validation d'un objet.
import { z } from 'zod';

export const FORMATS = ['A4-portrait', 'A5-portrait', '16:9', 'carré', 'mobile', 'autre'];
export const NATURES_LONGUES = ['fiche', 'illustration'];
export const NATURES_COURTES = ['apercu', 'graphique', 'hors-cours'];
/** Valeurs de cours spéciales, permises hors de cours.json : aucun cours (`hors-classement`), cours incertain (`a-classer`). */
export const COURS_SPECIAUX = ['hors-classement', 'a-classer'];

// Un cours incertain (`a-classer`) doit dire pourquoi.
const remarqueSiAClasser = (r) => r.cours !== 'a-classer' || r.remarque_rangement.trim() !== '';
const REMARQUE_A_CLASSER = { path: ['remarque_rangement'], message: 'remarque_rangement obligatoire quand cours vaut a-classer' };

const sha256 = z.string().regex(/^[0-9a-f]{64}$/, 'empreinte SHA-256 attendue : 64 caractères hexadécimaux minuscules');
const format = z.enum(FORMATS);
const dateGeneration = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/, 'date attendue : AAAA-MM-JJTHH:MM:SS')
  .nullable();
const visualReviewed = z.literal(true, { error: 'visual_reviewed doit valoir true (image réellement ouverte)' });
const entierPositif = z.number().int().positive();

const rangementFiche = z
  .strictObject({
    cours: z.string().min(1),
    serie: z.string().nullable(),
    groupe_versions: z.string(),
    rang_version: entierPositif.nullable(),
    retenue: z.boolean().default(false),
    raison: z.string(),
    remarque_rangement: z.string().default(''),
  })
  .refine((r) => !r.retenue || r.raison.trim() !== '', {
    path: ['raison'],
    message: 'raison obligatoire quand retenue vaut true',
  })
  .refine(remarqueSiAClasser, REMARQUE_A_CLASSER);

const element = z.strictObject({ picto: z.string(), mot_cle: z.string(), valeur: z.string() });
const section = z.strictObject({ titre: z.string(), elements: z.array(element), notes: z.string() });
const imageDecrite = z.strictObject({ sujet: z.string(), style: z.string(), place: z.string() });

const contenu = z.strictObject({
  langue: z.string().min(1),
  titre: z.string(),
  sous_titre: z.string(),
  sections: z.array(section),
  images: z.array(imageDecrite),
  messages_cles: z.array(z.string()),
  idees: z.array(z.string()),
});

const qualite = z.strictObject({
  mots_estimes: z.number().int().min(0),
  lisibilite: z.enum(['directe', 'correcte', 'chargée']),
  texte_faux: z.array(z.string()),
  doutes_factuels: z.array(z.string()),
  exemple: z.enum(['pertinent', 'banal', 'discutable', 'sans objet']),
  manques: z.array(z.string()),
  graphisme: z.string(),
});

export const schemaFiche = z.strictObject({
  fichier_origine: z.string().min(1),
  chemin_origine: z.string().min(1),
  sha256,
  dimensions: z.tuple([entierPositif, entierPositif]).nullable(),
  format,
  date_generation: dateGeneration,
  source_date: z.enum(['c2pa', 'tIME', 'aucune']),
  nature: z.enum(NATURES_LONGUES),
  visual_reviewed: visualReviewed,
  rangement: rangementFiche,
  contenu,
  qualite,
});

export const schemaCourt = z.strictObject({
  fichier_origine: z.string().min(1),
  sha256,
  format,
  date_generation: dateGeneration,
  nature: z.enum(NATURES_COURTES),
  visual_reviewed: visualReviewed,
  rangement: z
    .strictObject({ cours: z.string().min(1), remarque_rangement: z.string().default('') })
    .refine(remarqueSiAClasser, REMARQUE_A_CLASSER),
  description: z.string().min(1),
});

function formater(erreur) {
  return erreur.issues.map((i) => {
    const chemin = i.path.join('.');
    return chemin ? `${chemin} : ${i.message}` : i.message;
  });
}

/** Choisit le schéma d'après `nature` ; renvoie { ok, erreurs }. */
export function validerDescription(objet) {
  if (objet === null || typeof objet !== 'object' || Array.isArray(objet)) {
    return { ok: false, erreurs: ['la description doit être un objet JSON'] };
  }
  const courte = NATURES_COURTES.includes(objet.nature);
  const longue = NATURES_LONGUES.includes(objet.nature);
  if (!courte && !longue) {
    return { ok: false, erreurs: [`nature : valeur permise parmi ${[...NATURES_LONGUES, ...NATURES_COURTES].join(' | ')}`] };
  }
  const resultat = (courte ? schemaCourt : schemaFiche).safeParse(objet);
  return resultat.success ? { ok: true, erreurs: [] } : { ok: false, erreurs: formater(resultat.error) };
}
