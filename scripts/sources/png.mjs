// Lecture minimale d'un PNG : dimensions et date de génération (C2PA caBX, sinon tIME).

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MOTIF_DATE = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})/;

const ILLISIBLE = {
  lisible: false,
  largeur: null,
  hauteur: null,
  dateGeneration: null,
  sourceDate: 'aucune',
};

const deux = (n) => String(n).padStart(2, '0');

export function lirePng(buffer) {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length < SIGNATURE.length + 12) return { ...ILLISIBLE };
    if (!buffer.subarray(0, SIGNATURE.length).equals(SIGNATURE)) return { ...ILLISIBLE };

    let position = SIGNATURE.length;
    let largeur = null;
    let hauteur = null;
    let dateC2pa = null;
    let dateTime = null;
    let ihdrVu = false;
    let iendVu = false;

    while (position + 12 <= buffer.length) {
      const longueur = buffer.readUInt32BE(position);
      const type = buffer.toString('latin1', position + 4, position + 8);
      const debut = position + 8;
      const fin = debut + longueur;
      if (fin + 4 > buffer.length) return { ...ILLISIBLE }; // bloc coupé
      if (type === 'IHDR' && longueur >= 8) {
        largeur = buffer.readUInt32BE(debut);
        hauteur = buffer.readUInt32BE(debut + 4);
        ihdrVu = true;
      } else if (type === 'caBX' && dateC2pa === null) {
        const m = MOTIF_DATE.exec(buffer.toString('latin1', debut, fin));
        if (m) dateC2pa = m[1];
      } else if (type === 'tIME' && longueur === 7 && dateTime === null) {
        const annee = buffer.readUInt16BE(debut);
        dateTime = `${String(annee).padStart(4, '0')}-${deux(buffer[debut + 2])}-${deux(buffer[debut + 3])}T${deux(buffer[debut + 4])}:${deux(buffer[debut + 5])}:${deux(buffer[debut + 6])}`;
      } else if (type === 'IEND') {
        iendVu = true;
        break;
      }
      position = fin + 4;
    }

    if (!ihdrVu || !iendVu) return { ...ILLISIBLE };
    const dateGeneration = dateC2pa ?? dateTime;
    return {
      lisible: true,
      largeur,
      hauteur,
      dateGeneration,
      sourceDate: dateC2pa ? 'c2pa' : dateTime ? 'tIME' : 'aucune',
    };
  } catch {
    return { ...ILLISIBLE };
  }
}
