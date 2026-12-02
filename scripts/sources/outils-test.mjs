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
 * `couleur` colore l'image (empreintes distinctes) ; `texte` ajoute un bloc tEXt (pour vérifier qu'une date hors caBX n'est pas prise).
 */
export function fabriquerPng({ largeur, hauteur, c2pa, time, texte, tronque = false, couleur = [200, 120, 60] }) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(largeur, 0);
  ihdr.writeUInt32BE(hauteur, 4);
  ihdr[8] = 8; // profondeur
  ihdr[9] = 2; // RVB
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
  // Image pleine de la taille déclarée : par ligne, octet de filtre 0 puis largeur pixels RVB.
  const ligne = Buffer.alloc(1 + largeur * 3);
  for (let x = 0; x < largeur; x++) Buffer.from(couleur).copy(ligne, 1 + x * 3);
  const lignes = Buffer.concat(Array.from({ length: hauteur }, () => ligne));
  blocs.push(fabriquerBloc('IDAT', deflateSync(lignes)));
  if (!tronque) blocs.push(fabriquerBloc('IEND'));
  return Buffer.concat(blocs);
}
