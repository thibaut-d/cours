// Lecture minimale d'un PNG : dimensions et date de génération (C2PA caBX, sinon tIME).

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MOTIF_DATE = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})/;

/** Motifs d'illisibilité : `vide` (0 octet), `signature` (pas un PNG), `tronque` (structure coupée ou abîmée). */
const illisible = (motifIllisible) => ({
  lisible: false,
  largeur: null,
  hauteur: null,
  dateGeneration: null,
  sourceDate: 'aucune',
  motifIllisible,
});

const deux = (n) => String(n).padStart(2, '0');

/** Date du bloc tIME, ou null si une valeur sort des bornes (mois 1-12, jour 1-31, heure 0-23, min/s 0-59). */
function lireTime(buffer, debut) {
  const annee = buffer.readUInt16BE(debut);
  const [mois, jour, heure, minute, seconde] = [2, 3, 4, 5, 6].map((i) => buffer[debut + i]);
  if (mois < 1 || mois > 12 || jour < 1 || jour > 31 || heure > 23 || minute > 59 || seconde > 59) return null;
  return `${String(annee).padStart(4, '0')}-${deux(mois)}-${deux(jour)}T${deux(heure)}:${deux(minute)}:${deux(seconde)}`;
}

export function lirePng(buffer) {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) return illisible('vide');
    const tete = buffer.subarray(0, Math.min(buffer.length, SIGNATURE.length));
    if (!tete.equals(SIGNATURE.subarray(0, tete.length))) return illisible('signature');
    if (buffer.length < SIGNATURE.length + 12) return illisible('tronque');

    let position = SIGNATURE.length;
    let largeur = null;
    let hauteur = null;
    let dateC2pa = null;
    let dateTime = null;
    let timeVu = false;
    let ihdrVu = false;
    let iendVu = false;

    while (position + 12 <= buffer.length) {
      const longueur = buffer.readUInt32BE(position);
      const type = buffer.toString('latin1', position + 4, position + 8);
      const debut = position + 8;
      const fin = debut + longueur;
      if (fin + 4 > buffer.length) return illisible('tronque'); // bloc coupé
      if (type === 'IHDR' && longueur >= 8) {
        largeur = buffer.readUInt32BE(debut);
        hauteur = buffer.readUInt32BE(debut + 4);
        ihdrVu = true;
      } else if (type === 'caBX' && dateC2pa === null) {
        const m = MOTIF_DATE.exec(buffer.toString('latin1', debut, fin));
        if (m) dateC2pa = m[1];
      } else if (type === 'tIME' && longueur === 7 && !timeVu) {
        timeVu = true;
        dateTime = lireTime(buffer, debut);
      } else if (type === 'IEND') {
        iendVu = true;
        break;
      }
      position = fin + 4;
    }

    if (!ihdrVu || !iendVu) return illisible('tronque');
    const dateGeneration = dateC2pa ?? dateTime;
    return {
      lisible: true,
      largeur,
      hauteur,
      dateGeneration,
      sourceDate: dateC2pa ? 'c2pa' : dateTime ? 'tIME' : 'aucune',
      motifIllisible: null,
    };
  } catch {
    return illisible('tronque');
  }
}
