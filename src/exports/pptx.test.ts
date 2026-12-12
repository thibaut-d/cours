import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { afterAll, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import sharp from 'sharp';
import { LARGEUR_IMAGE, planDiapositives, type Chapitre, type Diapositive } from '../lecon/diapositives';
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
  it('place la couverture et son texte alternatif sur la première diapositive', async () => {
    const lecon = leconEssai('lecon.yaml', 0);
    lecon.illustration = { fichier: 'essai.webp', alt: 'Vue de la chaîne de contrôle', credit: 'originale' };
    const sortie = join(dossierSortie, 'couverture.pptx');
    await ecrirePptx(lecon, 'en', DOSSIER, sortie);
    const titre = lireZip(sortie).get('ppt/slides/slide1.xml');
    expect(titre).toContain(lecon.titre);
    expect(titre).toContain('descr="Vue de la chaîne de contrôle"');
  });
  it('phrases analysées (carte et réponse) : en liste « groupe : rôle »', async () => {
    const dossier = join(process.cwd(), 'e2e', 'contenu-test', '6e', 'francais', 'essai-francais');
    const lecon = typographierLecon(leconSchema.parse(parse(readFileSync(join(dossier, 'lecon.yaml'), 'utf8'))));
    const sortie = join(dossierSortie, 'francais.pptx');
    await ecrirePptx(lecon, 'fr', dossier, sortie);
    const zip = lireZip(sortie);
    const textes = [...zip.entries()].filter(([n]) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).map(([, x]) => x).join('\n');
    // Typographie française : espace insécable avant le deux-points.
    expect(textes).toMatch(/Le petit chat\s:\ssujet/u);
    expect(textes).toMatch(/sur le lit\s:\scomplément circonstanciel de lieu/u);
    expect(textes).toMatch(/Le chat\s:\ssujet/u);
    expect(textes).not.toContain('[sujet:');
  });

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

// ——— Vue d'ensemble et sources : le PowerPoint suit le plan et le diaporama ———

const PIXEL = { data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', largeur: 1, hauteur: 1 };
const IMAGES_MINIMALES: FournisseurImages = {
  dimensions: async () => ({ largeur: 4, hauteur: 3 }),
  image: async () => PIXEL,
  vignette: async () => PIXEL,
  picto: async () => PIXEL,
};

/** XML de la diapositive PowerPoint d'une seule diapositive du plan. */
async function xmlDe(d: Diapositive, nom: string): Promise<string> {
  const pptx = await construirePptx([d], { titre: 'Essai', langue: 'fr', slug: 'essai' }, IMAGES_MINIMALES);
  const sortie = join(dossierSortie, `${nom}.pptx`);
  writeFileSync(sortie, (await pptx.write({ outputType: 'nodebuffer' })) as Buffer);
  return lireZip(sortie).get('ppt/slides/slide1.xml')!;
}

/** Formes du XML : position et taille en pixels de la diapositive de référence, texte éventuel. */
function formes(xml: string): { x: number; y: number; l: number; h: number; geometrie: string; texte: string }[] {
  const px = (emu: string) => Number(emu) / 9525;
  return [...xml.matchAll(/<p:(?:sp|pic)>.*?<\/p:(?:sp|pic)>/gs)].map(([f]) => {
    const off = /<a:off x="(\d+)" y="(\d+)"\/>/.exec(f)!;
    const ext = /<a:ext cx="(\d+)" cy="(\d+)"\/>/.exec(f)!;
    return {
      x: px(off[1]!),
      y: px(off[2]!),
      l: px(ext[1]!),
      h: px(ext[2]!),
      geometrie: f.startsWith('<p:pic>') ? 'image' : (/prst="(\w+)"/.exec(f)?.[1] ?? ''),
      texte: [...f.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).join(''),
    };
  });
}

function frise(periodes: { libelle: string; dates: string; carte?: number }[]): Chapitre {
  return {
    titre: 'C',
    cartes: [{ motCle: 'un', picto: 'epee' }, { motCle: 'deux' }, { motCle: 'trois' }, { motCle: 'quatre' }],
    ensemble: { type: 'frise', periodes },
  } as Chapitre;
}

describe('vue d’ensemble : le PowerPoint suit le plan', () => {
  it('frise : autant de colonnes que le plan en décide', async () => {
    const periodes = [1, 2, 3, 4].map((i) => ({ libelle: `Période ${i}`, dates: `${i}`, carte: i }));
    for (const colonnes of [2, 3]) {
      const xml = await xmlDe({ type: 'ensemble', chapitre: frise(periodes), colonnes }, `frise-${colonnes}`);
      // Une puce de 24 px par période, posée au début de sa colonne.
      const puces = formes(xml).filter((f) => f.geometrie === 'ellipse' && Math.round(f.l) === 24);
      expect(puces).toHaveLength(4);
      expect(new Set(puces.map((p) => Math.round(p.x))).size).toBe(colonnes);
    }
  });

  it('mosaïque : autant de colonnes que le plan en décide', async () => {
    const chapitre = { titre: 'C', cartes: [1, 2, 3].map((i) => ({ motCle: `carte ${i}` })), ensemble: { type: 'mosaique' } } as Chapitre;
    for (const colonnes of [1, 3]) {
      const xml = await xmlDe({ type: 'ensemble', chapitre, colonnes }, `mosaique-${colonnes}`);
      const fonds = formes(xml).filter((f) => f.geometrie === 'roundRect');
      expect(new Set(fonds.map((f) => Math.round(f.x))).size).toBe(colonnes);
    }
  });

  it('les rendus ne décident pas le nombre de colonnes (il vient du plan)', () => {
    for (const fichier of [join('src', 'exports', 'pptx.ts'), join('src', 'components', 'Diapositive.astro')]) {
      const source = readFileSync(join(process.cwd(), fichier), 'utf8');
      expect(source).not.toMatch(/Math\.min\(\s*[23]\s*,/);
    }
  });

  it('frise : pastilles d’une rangée alignées juste sous les dates de la plus haute période, comme le diaporama', async () => {
    // Un libellé long (deux lignes) et un court : dans le diaporama (.periode-carte, margin-top: auto), les
    // pastilles d'une rangée s'alignent sous les dates de la période la plus haute.
    const periodes = [
      { libelle: 'un libellé assez long pour tenir sur deux lignes', dates: 'de 58 à 51 av. J.-C.', carte: 1 },
      { libelle: 'court', dates: '52 av. J.-C.', carte: 2 },
    ];
    const xml = await xmlDe({ type: 'ensemble', chapitre: frise(periodes), colonnes: 2 }, 'frise-pastilles');
    const f = formes(xml);
    const texte = (debut: string) => f.find((x) => x.texte.startsWith(debut))!;
    const pastille = (n: string) => f.find((x) => x.geometrie === 'ellipse' && x.texte === n)!;
    const long = texte('un libellé');
    expect(texte('court').h).toBeLessThan(long.h);
    // 8 px sous le bas du texte (libellé puis dates) de la plus haute, sans rien d'autre (pas de reste estimé).
    expect(pastille('1').y).toBeCloseTo(long.y + long.h + 8, 0);
    expect(pastille('2').y).toBeCloseTo(pastille('1').y, 0);
    // Le picto de la carte, centré sur la pastille.
    const picto = f.find((x) => x.geometrie === 'image')!;
    expect(picto.y + picto.h / 2).toBeCloseTo(pastille('1').y + pastille('1').h / 2, 0);
  });
});

describe('liens : même apparence que dans le diaporama', () => {
  /** Propriétés du morceau de texte `texte` (balise a:rPr et son contenu). */
  const proprietes = (xml: string, texte: string) => new RegExp(`<a:r><a:rPr[^>]*>(?:(?!</a:rPr>).)*</a:rPr><a:t>${texte}</a:t>`, 's').exec(xml)![0];
  /** Lien comme dans le diaporama : souligné, couleur du texte gardée par PowerPoint (pas le bleu du thème). */
  function commeLeSite(run: string, couleur: string): void {
    expect(run).toContain('<a:hlinkClick');
    expect(run).toMatch(/ u="sng"/);
    expect(run.toLowerCase()).toContain(`<a:srgbclr val="${couleur}"`);
    expect(run).toMatch(/hlinkClr[^>]*val="tx"/);
  }

  it('sources : liens soulignés, dans la couleur du texte', async () => {
    const xml = await xmlDe({ type: 'sources', sources: [{ libelle: 'Un livre', url: 'https://exemple.org/livre' }, { libelle: 'Sans lien' }], suite: false }, 'sources');
    commeLeSite(proprietes(xml, 'Un livre'), '1e1e1e');
  });

  it('crédit d’une image : lien souligné, dans la couleur douce du crédit', async () => {
    const image = { fichier: 'x.webp', alt: 'alt', credit: { auteur: 'Auteur', licence: 'CC BY 4.0', url: 'https://exemple.org/image' } };
    const carte = { motCle: 'm', phrases: ['Une phrase.'], image };
    const d: Diapositive = { type: 'carte', carte, rang: 1, total: 1, imageReduite: false, partie: 'entiere', miseEnPage: { etiquettesNumerotees: false, colonnesLegende: 1 } };
    const xml = await xmlDe(d, 'credit');
    commeLeSite(proprietes(xml, 'Auteur — CC BY 4.0'), '4a4a4a');
  });
});
