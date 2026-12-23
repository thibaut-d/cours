export type Famille = 'sujet' | 'verbe' | 'complement' | 'circonstanciel' | 'classe' | 'repere';

type EntreeEtiquette = { libelle: string; court?: string; famille: Famille };

const TABLE_ETIQUETTES = {
  sujet: { libelle: 'sujet', famille: 'sujet' },
  verbe: { libelle: 'verbe', famille: 'verbe' },
  cod: { libelle: 'COD', famille: 'complement' },
  coi: { libelle: 'COI', famille: 'complement' },
  attribut: { libelle: 'attribut du sujet', famille: 'complement' },
  cc: { libelle: 'complément circonstanciel', court: 'CC', famille: 'circonstanciel' },
  'cc-lieu': { libelle: 'complément circonstanciel de lieu', court: 'CC de lieu', famille: 'circonstanciel' },
  'cc-temps': { libelle: 'complément circonstanciel de temps', court: 'CC de temps', famille: 'circonstanciel' },
  'cc-cause': { libelle: 'complément circonstanciel de cause', court: 'CC de cause', famille: 'circonstanciel' },
  'cc-maniere': { libelle: 'complément circonstanciel de manière', court: 'CC de manière', famille: 'circonstanciel' },
  det: { libelle: 'déterminant', famille: 'classe' },
  nom: { libelle: 'nom', famille: 'classe' },
  adj: { libelle: 'adjectif', famille: 'classe' },
  epithete: { libelle: 'épithète', famille: 'classe' },
  cdn: { libelle: 'complément du nom', famille: 'classe' },
  pronom: { libelle: 'pronom', famille: 'classe' },
  adverbe: { libelle: 'adverbe', famille: 'classe' },
  preposition: { libelle: 'préposition', famille: 'classe' },
  'conj-coord': { libelle: 'conjonction de coordination', famille: 'classe' },
  'conj-sub': { libelle: 'conjonction de subordination', famille: 'classe' },
  interjection: { libelle: 'interjection', famille: 'classe' },
  prop: { libelle: 'proposition', famille: 'repere' },
  principale: { libelle: 'proposition principale', famille: 'repere' },
  subordonnee: { libelle: 'proposition subordonnée', famille: 'repere' },
  antecedent: { libelle: 'antécédent', famille: 'repere' },
  mot: { libelle: 'mot', famille: 'repere' },
  groupe: { libelle: 'groupe de mots', famille: 'repere' },
} as const satisfies Record<string, EntreeEtiquette>;

export type Etiquette = keyof typeof TABLE_ETIQUETTES;

export const ETIQUETTES: Record<Etiquette, EntreeEtiquette> = TABLE_ETIQUETTES;

export type Segment = { texte: string; bouton: boolean; juste: boolean };
export type Groupe = { etiquette: Etiquette | null; texte: string; enfants: Groupe[] };

const OUVRANTES = '«"“';
const FERMANTES = '.,;:!?…»"”';

/** Découpe une phrase d'exercice en segments : mots et `[groupes]` = boutons, `*` = bon bouton. */
export function decouperPhrase(phrase: string): Segment[] {
  const segments: Segment[] = [];
  const ajouter = (texte: string, bouton = false, juste = false) => {
    if (texte) segments.push({ texte, bouton, juste });
  };
  let i = 0;
  while (i < phrase.length) {
    const c = phrase[i]!;
    if (/\s/.test(c)) {
      let j = i;
      while (j < phrase.length && /\s/.test(phrase[j]!)) j++;
      ajouter(phrase.slice(i, j));
      i = j;
    } else if (c === '[') {
      const fin = phrase.indexOf(']', i);
      if (fin < 0) throw new Error(`Crochet non fermé dans « ${phrase} »`);
      let contenu = phrase.slice(i + 1, fin);
      const juste = contenu.startsWith('*');
      if (juste) contenu = contenu.slice(1);
      ajouter(contenu, true, juste);
      i = fin + 1;
    } else {
      let j = i;
      while (j < phrase.length && !/\s/.test(phrase[j]!) && phrase[j] !== '[') j++;
      let mot = phrase.slice(i, j);
      i = j;
      let debut = 0;
      while (debut < mot.length && OUVRANTES.includes(mot[debut]!)) debut++;
      ajouter(mot.slice(0, debut));
      mot = mot.slice(debut);
      let fin = mot.length;
      while (fin > 0 && FERMANTES.includes(mot[fin - 1]!)) fin--;
      let coeur = mot.slice(0, fin);
      let juste = coeur.startsWith('*');
      if (juste) coeur = coeur.slice(1);
      else if (/^\p{L}+['’]\*/u.test(coeur)) {
        // étoile après une élision : « d'*Ali » = bouton juste « d'Ali »
        coeur = coeur.replace(/^(\p{L}+['’])\*/u, '$1');
        juste = true;
      }
      ajouter(coeur, true, juste);
      ajouter(mot.slice(fin));
    }
  }
  return segments;
}

/** Assemble des morceaux de texte en une phrase, sans espace avant la ponctuation ni après une apostrophe. */
function assembler(morceaux: string[]): string {
  let sortie = '';
  for (const m of morceaux) {
    if (!sortie) sortie = m;
    else if (FERMANTES.includes(m[0]!) || /['’]$/.test(sortie)) sortie += m;
    else sortie += ' ' + m;
  }
  return sortie;
}

function estEtiquette(s: string): s is Etiquette {
  return Object.prototype.hasOwnProperty.call(ETIQUETTES, s);
}

/** Analyse `[etiquette:contenu]` (un niveau d'imbrication) en groupes. */
export function analyserPhrase(texte: string): Groupe[] {
  const racine: Groupe[] = [];
  const pile: Groupe[] = [];
  let tampon = '';
  const viderTampon = () => {
    const t = tampon.trim();
    tampon = '';
    if (!t) return;
    const cible = pile.length ? pile[pile.length - 1]!.enfants : racine;
    cible.push({ etiquette: null, texte: t, enfants: [] });
  };
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i]!;
    if (c === '[') {
      viderTampon();
      const deuxPoints = texte.indexOf(':', i);
      const nom = deuxPoints < 0 ? '' : texte.slice(i + 1, deuxPoints);
      if (!estEtiquette(nom)) throw new Error(`Étiquette inconnue ou crochet mal formé : « ${nom || texte.slice(i)} »`);
      if (pile.length >= 2) throw new Error(`Imbrication de plus d'un niveau dans « ${texte} »`);
      const groupe: Groupe = { etiquette: nom, texte: '', enfants: [] };
      (pile.length ? pile[pile.length - 1]!.enfants : racine).push(groupe);
      pile.push(groupe);
      i = deuxPoints;
    } else if (c === ']') {
      if (!pile.length) throw new Error(`Crochet fermant sans ouvrant dans « ${texte} »`);
      viderTampon();
      const groupe = pile.pop()!;
      groupe.texte = assembler(groupe.enfants.map((e) => e.texte));
      // Un groupe sans sous-groupe étiquetés garde son texte sans enfants.
      if (groupe.enfants.every((e) => e.etiquette === null)) groupe.enfants = [];
    } else tampon += c;
  }
  if (pile.length) throw new Error(`Crochet non fermé dans « ${texte} »`);
  viderTampon();
  return racine;
}

/** La phrase sans crochets ni étiquettes. */
export function texteBrut(groupes: Groupe[]): string {
  return assembler(groupes.map((g) => g.texte));
}

/** Un point par groupe étiqueté de premier niveau : « Le petit chat : sujet ». */
export function analyseEnPoints(texte: string): string[] {
  return analyserPhrase(texte)
    .filter((g) => g.etiquette !== null)
    .map((g) => `${g.texte} : ${ETIQUETTES[g.etiquette!].libelle}`);
}

/**
 * Minuscules, espaces nettoyés, accents conservés. Un nombre seul prend une écriture unique :
 * « 2.70 » vaut « 2,7 », « 1 200 » vaut « 1200 ». Une fraction n'est pas simplifiée.
 * Le tiret du clavier devant un nombre vaut le signe moins : « - 2 » et « −2 » sont la même réponse.
 */
export function normaliserReponse(s: string): string {
  const texte = s.normalize('NFC').replace(/’/g, "'").trim().replace(/\s+/g, ' ').toLowerCase().replace(/(\d) ?\/ ?(?=\d)/g, '$1/').replace(/^[-–−] ?(?=[\d√π])/, '−');
  if (!/^−?(\d+|\d{1,3}( \d{3})+)([.,]\d+)?$/.test(texte)) return texte;
  const [entier, decimales = ''] = texte.replace(/ /g, '').split(/[.,]/);
  const utiles = decimales.replace(/0+$/, '');
  return utiles ? `${entier},${utiles}` : entier!;
}
