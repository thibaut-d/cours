// Icônes du site (onglet, écran d'accueil, application) tirées du logo seedwy : la pousse (icône Tabler
// « seedling », licence MIT) en blanc sur un carré arrondi vert de l'accent du portail (#1b7a45).
// Dessinées par code, comme les cartes : relancer `node scripts/icones.mjs` après tout changement du logo.
// Écrit dans public/ : favicon.svg, favicon.ico (16, 32, 48), apple-touch-icon.png (180), icone-192.png,
// icone-512.png.
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const VERT = '#1b7a45';
// Tracé de l'icône Tabler « seedling » (grille 24 × 24).
const POUSSE = 'M12 10a6 6 0 0 0-6-6H3v2a6 6 0 0 0 6 6h3m0 2a6 6 0 0 1 6-6h3v1a6 6 0 0 1-6 6h-3m0 5V10';

/** Carré 64 × 64 ; `coins` : rayon des coins (0 pour l'icône iOS, que le système arrondit lui-même). */
function svg({ coins = 14, trait = 2.2 } = {}) {
  // La pousse occupe environ les deux tiers du carré, centrée (son tracé va de x 3 à 21, de y 4 à 19).
  const echelle = 2.3;
  const dx = 32 - 12 * echelle;
  const dy = 32 - 11.5 * echelle;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${coins}" fill="${VERT}"/>
  <path transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)}) scale(${echelle})" d="${POUSSE}" fill="none" stroke="#ffffff" stroke-width="${trait}" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
}

const png = (source, taille) => sharp(Buffer.from(source)).resize(taille, taille).png().toBuffer();

/** Fichier ICO contenant des images PNG (format accepté par tous les navigateurs actuels). */
function ico(images) {
  const entete = Buffer.alloc(6 + 16 * images.length);
  entete.writeUInt16LE(0, 0);
  entete.writeUInt16LE(1, 2);
  entete.writeUInt16LE(images.length, 4);
  let decalage = entete.length;
  images.forEach(({ taille, donnees }, i) => {
    const o = 6 + 16 * i;
    entete.writeUInt8(taille >= 256 ? 0 : taille, o);
    entete.writeUInt8(taille >= 256 ? 0 : taille, o + 1);
    entete.writeUInt16LE(1, o + 4);
    entete.writeUInt16LE(32, o + 6);
    entete.writeUInt32LE(donnees.length, o + 8);
    entete.writeUInt32LE(decalage, o + 12);
    decalage += donnees.length;
  });
  return Buffer.concat([entete, ...images.map((i) => i.donnees)]);
}

const favicon = svg();
// Aux petites tailles, un trait plus épais reste lisible.
const petit = svg({ trait: 2.8 });
writeFileSync('public/favicon.svg', favicon);
writeFileSync(
  'public/favicon.ico',
  ico(await Promise.all([16, 32, 48].map(async (taille) => ({ taille, donnees: await png(petit, taille) })))),
);
writeFileSync('public/apple-touch-icon.png', await png(svg({ coins: 0 }), 180));
writeFileSync('public/icone-192.png', await png(favicon, 192));
writeFileSync('public/icone-512.png', await png(favicon, 512));
console.log('Icônes écrites dans public/.');
