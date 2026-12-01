// Outils de test : fabrique de petits PNG valides (ou tronqués) pour les tests de la chaîne de sources.
import { deflateSync, crc32 } from 'node:zlib';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function fabriquerBloc(type, donnees = Buffer.alloc(0)) {
  const longueur = Buffer.alloc(4);
  longueur.writeUInt32BE(donnees.length);
  const typeEtDonnees = Buffer.concat([Buffer.from(type, 'latin1'), donnees]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeEtDonnees) >>> 0);
  return Buffer.concat([longueur, typeEtDonnees, crc]);
}

/**
 * Fabrique un PNG : IHDR, caBX (si `c2pa`), tEXt/tIME (si `time`), IDAT valide, IEND sauf `tronque`.
 * `texte` ajoute un bloc tEXt (pour vérifier qu'une date hors caBX n'est pas prise).
 */
export function fabriquerPng({ largeur, hauteur, c2pa, time, texte, tronque = false }) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(largeur, 0);
  ihdr.writeUInt32BE(hauteur, 4);
  ihdr[8] = 8; // profondeur
  ihdr[9] = 0; // niveaux de gris
  const blocs = [SIGNATURE, fabriquerBloc('IHDR', ihdr)];
  if (c2pa !== undefined) blocs.push(fabriquerBloc('caBX', Buffer.from(c2pa, 'latin1')));
  if (texte !== undefined) blocs.push(fabriquerBloc('tEXt', Buffer.from(`Commentaire\0${texte}`, 'latin1')));
  if (time) {
    const t = Buffer.alloc(7);
    t.writeUInt16BE(time.getUTCFullYear(), 0);
    t[2] = time.getUTCMonth() + 1;
    t[3] = time.getUTCDate();
    t[4] = time.getUTCHours();
    t[5] = time.getUTCMinutes();
    t[6] = time.getUTCSeconds();
    blocs.push(fabriquerBloc('tIME', t));
  }
  // Une ligne de pixels : octet de filtre + largeur octets, répétée ; on reste petit en bornant les dimensions.
  const lignes = Buffer.alloc(Math.min(hauteur, 4) * (1 + Math.min(largeur, 4)));
  blocs.push(fabriquerBloc('IDAT', deflateSync(lignes)));
  if (!tronque) blocs.push(fabriquerBloc('IEND'));
  return Buffer.concat(blocs);
}
