import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { afterAll, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import sharp from 'sharp';
import { LARGEUR_IMAGE, planDiapositives } from '../lecon/diapositives';
import { leconSchema, type Lecon } from '../lecon/schema';
import type { Langue } from '../lecon/versions';
import { typographierLecon } from '../lib/typographie';
import { ecrirePptx } from './images-node';
import { construirePptx, type FournisseurImages } from './pptx';

const DOSSIER = join(process.cwd(), 'e2e', 'contenu-test', 'superieur', 'essai', 'essai-bilingue');
const NOTES = 'Rappeler un exemple de jeu de données vu en cours.';

/** Leçon d'essai bilingue, transformée comme par la collection, avec des notes, des étiquettes et une formule. */
function leconEssai(fichier: string, etiquettes: number): Lecon {
  const lecon = typographierLecon(leconSchema.parse(parse(readFileSync(join(DOSSIER, fichier), 'utf8'))));
  const [premiere, seconde] = lecon.chapitres[0]!.cartes;
  premiere!.notes = NOTES;
  premiere!.formule = 'y = a × x + b';
  premiere!.enSavoirPlus = 'An introduction.\n\n- tokens: the units of text\n- vocabulary: the set of known tokens';
  premiere!.enSavoirPlusImage = { fichier: 'essai.webp', alt: 'Schéma', credit: 'generee' };
  if (seconde?.image) {
    seconde.image.etiquettes = Array.from({ length: etiquettes }, (_, i) => ({ texte: `repère ${i + 1}`, x: 10 + i * 10, y: 50 }));
  }
  return lecon;
}

/** Contenu d'une archive zip (lecture du répertoire central ; entrées stockées ou compressées « deflate »). */
function lireZip(chemin: string): Map<string, string> {
  return new Map([...lireZipBrut(chemin)].map(([nom, data]) => [nom, data.toString('utf8')]));
}

function lireZipBrut(chemin: string): Map<string, Buffer> {
  const zip = readFileSync(chemin);
  let fin = zip.length - 22;
  while (fin >= 0 && zip.readUInt32LE(fin) !== 0x06054b50) fin--;
  if (fin < 0) throw new Error('archive zip illisible');
  const nombre = zip.readUInt16LE(fin + 10);
  let pos = zip.readUInt32LE(fin + 16);
  const fichiers = new Map<string, Buffer>();
  for (let i = 0; i < nombre; i++) {
    const methode = zip.readUInt16LE(pos + 10);
    const taille = zip.readUInt32LE(pos + 20);
    const longNom = zip.readUInt16LE(pos + 28);
    const longExtra = zip.readUInt16LE(pos + 30);
    const longCommentaire = zip.readUInt16LE(pos + 32);
    const local = zip.readUInt32LE(pos + 42);
    const nom = zip.toString('utf8', pos + 46, pos + 46 + longNom);
    const debut = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const brut = zip.subarray(debut, debut + taille);
    fichiers.set(nom, methode === 8 ? inflateRawSync(brut) : brut);
    pos += 46 + longNom + longExtra + longCommentaire;
  }
  return fichiers;
}

const dossierSortie = mkdtempSync(join(tmpdir(), 'pptx-'));
afterAll(() => rmSync(dossierSortie, { recursive: true, force: true }));

async function produire(fichier: string, langue: Langue, etiquettes: number) {
  const lecon = leconEssai(fichier, etiquettes);
  const sortie = join(dossierSortie, `${langue}-${etiquettes}.pptx`);
  await ecrirePptx(lecon, langue, DOSSIER, sortie);
  const zip = lireZip(sortie);
  const diapositives = [...zip.keys()].filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  const notes = [...zip.entries()].filter(([n]) => /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(n)).map(([, x]) => x);
  const textes = diapositives.map((n) => zip.get(n)!).join('\n');
  return { lecon, zip, diapositives, notes, textes };
}

describe('ecrirePptx', () => {
  it.each([
    ['lecon.yaml', 'en', 'This file is generated from the site; edit the lesson, not this file.'],
    ['lecon.fr.yaml', 'fr', 'Ce fichier est produit depuis le site ; corriger la leçon, pas ce fichier.'],
  ] as const)('%s : une diapositive par entrée du plan, notes et note de génération', async (fichier, langue, generation) => {
    const { lecon, diapositives, notes } = await produire(fichier, langue, 2);
    expect(diapositives).toHaveLength(planDiapositives(lecon, langue).length);
    expect(notes.some((x) => x.includes(NOTES))).toBe(true);
    // La note de génération (typographiée en français : espace insécable avant le point-virgule).
    const attendu = langue === 'fr' ? generation.replace(' ;', ' ;') : generation;
    expect(notes.some((x) => x.includes(attendu))).toBe(true);
  });

  it('insère les images en PNG ou JPEG, les étiquettes en texte et la formule dans la police du thème', async () => {
    const { zip, textes } = await produire('lecon.yaml', 'en', 2);
    const medias = [...zip.keys()].filter((n) => n.startsWith('ppt/media/'));
    expect(medias.some((n) => /\.(png|jpe?g)$/.test(n))).toBe(true);
    expect(medias.some((n) => n.endsWith('.webp'))).toBe(false);
    expect(textes).toContain('repère 1');
    expect(textes).toContain('repère 2');
    expect(textes).toContain('y = a × x + b');
    // Formule : police du thème (Luciole), comme dans le diaporama et le PDF ; aucune police propre.
    expect(textes).not.toContain('Consolas');
    expect(textes).not.toMatch(/<a:latin typeface=/);
    // Luciole déclarée dans le thème, avec son repli (famille sans empattement), jamais texte par texte.
    expect(zip.get('ppt/theme/theme1.xml')).toContain('<a:latin typeface="Luciole" pitchFamily="34" charset="0"/>');
    expect(textes).not.toContain('typeface="Luciole"');
    // Terme et définition d'un élément de liste dans le même paragraphe.
    expect(textes).toMatch(/<a:p>(?:(?!<\/a:p>).)*<a:t>tokens<\/a:t>(?:(?!<\/a:p>).)*the units of text/s);
  });

  it('images en JPEG à deux fois leur largeur sur la diapositive, au plus (1280 px au plus)', async () => {
    await produire('lecon.yaml', 'en', 2);
    const medias = lireZipBrut(join(dossierSortie, 'en-2.pptx'));
    // L'image d'essai (800 × 600, sans transparence) est posée en colonne de carte (564 px) et en détail.
    const photos = [...medias.entries()].filter(([n]) => n.startsWith('ppt/media/') && /\.jpe?g$/.test(n));
    expect(photos.length).toBeGreaterThan(0);
    for (const [, data] of photos) {
      const { width, format } = await sharp(data).metadata();
      expect(format).toBe('jpeg');
      expect(width).toBeLessThanOrEqual(2 * LARGEUR_IMAGE);
    }
    // Jamais plus large que l'original (800 px), même pour la carte (2 × 564) ou le détail à côté du texte (2 × 525).
    const largeurs = await Promise.all(photos.map(async ([, d]) => (await sharp(d).metadata()).width!));
    expect(Math.max(...largeurs)).toBe(800);
  });

  it('au-delà de cinq étiquettes : des numéros sur l’image et une légende', async () => {
    const { textes } = await produire('lecon.yaml', 'en', 6);
    for (let i = 1; i <= 6; i++) expect(textes).toContain(`repère ${i}`);
    expect(textes).toMatch(/<a:t>6<\/a:t>/);
  });
});

describe('construirePptx (cœur sans Node)', () => {
  it('n’importe ni module node: ni sharp (le même code sert au navigateur)', () => {
    const source = readFileSync(join(process.cwd(), 'src', 'exports', 'pptx.ts'), 'utf8');
    expect(source).not.toMatch(/from\s+['"]node:/);
    expect(source).not.toMatch(/import\(\s*['"]node:/);
    expect(source).not.toMatch(/from\s+['"]sharp['"]/);
    expect(source).not.toMatch(/process\.cwd/);
  });

  it('image introuvable (fournisseur qui renvoie null) : diapositives sans image, aucune exception', async () => {
    const lecon = leconEssai('lecon.yaml', 2);
    const plan = planDiapositives(lecon, 'en');
    const sansImages: FournisseurImages = {
      dimensions: async () => null,
      image: async () => null,
      vignette: async () => null,
      picto: async () => null,
    };
    const pptx = await construirePptx(plan, { titre: lecon.titre, langue: 'en', slug: 'essai-bilingue' }, sansImages);
    const sortie = join(dossierSortie, 'sans-images.pptx');
    writeFileSync(sortie, (await pptx.write({ outputType: 'nodebuffer' })) as Buffer);
    const zip = lireZip(sortie);
    expect([...zip.keys()].filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))).toHaveLength(plan.length);
    expect([...zip.keys()].filter((n) => n.startsWith('ppt/media/') && !n.endsWith('/'))).toHaveLength(0);
  });
});

describe('étiquettes : le PowerPoint suit la décision du plan', () => {
  /** Une seule carte à deux étiquettes, rendue avec la décision donnée (fournisseur d'images minimal). */
  async function rendre(etiquettesNumerotees: boolean): Promise<string> {
    const lecon = leconEssai('lecon.yaml', 2);
    const plan = planDiapositives(lecon, 'en');
    const i = plan.findIndex((d) => d.type === 'carte' && d.carte.image?.etiquettes?.length === 2);
    const carte = plan[i] as Extract<(typeof plan)[number], { type: 'carte' }>;
    const decidee = { ...carte, miseEnPage: { etiquettesNumerotees, colonnesLegende: 2 } };
    const pixel = { data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', largeur: 1, hauteur: 1 };
    const images: FournisseurImages = {
      dimensions: async () => ({ largeur: 4, hauteur: 3 }),
      image: async () => pixel,
      vignette: async () => pixel,
      picto: async () => null,
    };
    const pptx = await construirePptx([decidee], { titre: lecon.titre, langue: 'en', slug: 'essai-bilingue' }, images);
    const sortie = join(dossierSortie, `etiquettes-${etiquettesNumerotees}.pptx`);
    writeFileSync(sortie, (await pptx.write({ outputType: 'nodebuffer' })) as Buffer);
    return lireZip(sortie).get('ppt/slides/slide1.xml')!;
  }

  it('repères numérotés : numéros sur l’image, légende « 1. », « 2. »', async () => {
    const xml = await rendre(true);
    expect(xml).toMatch(/<a:t>1<\/a:t>/);
    expect(xml).toMatch(/<a:t>2\.<\/a:t>/);
    expect(xml).toContain('<a:t>repère 1</a:t>');
  });

  it('textes posés : les étiquettes en clair, pas de légende', async () => {
    const xml = await rendre(false);
    expect(xml).toContain('<a:t>repère 1</a:t>');
    expect(xml).toContain('<a:t>repère 2</a:t>');
    expect(xml).not.toMatch(/<a:t>1\.<\/a:t>/);
  });
});
