import { cadre, trait } from './figures';

const bleu = '#116779',
  violet = '#6342a0',
  rouille = '#a24015',
  gris = '#d7e5ea';
const serie = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const point = (x: number, y: number, r: number, couleur: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${couleur}"/>`;
const axe = () => trait('M50 110H750', gris, 5);
const fleche = (a: number, b: number, x: number, y: number, couleur: string) => {
  const angle = Math.atan2(y - b, x - a);
  const bout = (d: number) => `${x - 26 * Math.cos(angle + d)} ${y - 26 * Math.sin(angle + d)}`;
  return trait(`M${a} ${b}L${x} ${y}M${bout(0.55)}L${x} ${y} ${bout(-0.55)}`, couleur, 9);
};

// Les couleurs ont aussi une contrepartie géométrique (taille, contour ou position).
// Seules des constantes et des valeurs numériques interviennent dans le SVG.
export function geometrie(id: string, x: number, y: number): string {
  switch (id) {
    case 'dilation':
    case 'vgg': {
      const centre = id === 'vgg';
      return (
        axe() +
        serie(11, (i) => {
          const actif = centre ? Math.abs(i - 5) <= x : i === 0 || i === x || i === 2 * x;
          return point(60 + 68 * i, 110, actif ? 26 : 14, actif ? bleu : gris);
        })
      );
    }
    case 'swin':
      return (
        serie(8, (i) => cadre(60 + 86 * i, 74, 72, 72, i < 4 ? bleu : violet)) +
        cadre(50 + x * 86, 54, 350, 112, 'none', rouille)
      );
    case 'vit':
    case 'mae': {
      const cote = id === 'vit' ? 32 / x : 4,
        taille = 192 / cote;
      return serie(cote * cote, (i) =>
        cadre(
          304 + (i % cote) * taille,
          14 + Math.floor(i / cote) * taille,
          taille - 2,
          taille - 2,
          id === 'mae' && (i * 7) % 16 < x ? gris : bleu,
          'none',
          1,
        ),
      );
    }
    case 'mamba3':
    case 'egnn':
    case 'caps': {
      const angle = (Math.PI * x) / 180;
      const a = 400 + 88 * Math.cos(angle),
        b = 110 - 88 * Math.sin(angle);
      return (
        point(400, 110, 92, '#ebe5fa') +
        trait('M200 110H600M400 10V210', gris, 4) +
        (id === 'caps' ? fleche(400, 110, 488, 110, bleu) : '') +
        trait(`M${a} 110V${b}`, rouille, 4) +
        fleche(400, 110, a, b, violet) +
        point(a, 110, 8, rouille)
      );
    }
    case 'gnn':
      return (
        serie(x, (i) => {
          const b = 110 + (i - (x - 1) / 2) * 44;
          return (
            trait(`M175 ${b}L545 110`, i === 0 ? bleu : gris, 6) + point(175, b, 18, i === 0 ? bleu : gris)
          );
        }) + point(545, 110, Math.sqrt(y / 6) * 68, violet)
      );
    case 'yolo':
      return (
        cadre(232, 26, 168, 168, '#d1eeed', bleu, 0) +
        cadre(232 + 42 * x, 26, 168, 168, 'none', violet, 0) +
        cadre(232 + 42 * x, 26, 168 - 42 * x, 168, '#6342a077', 'none', 0)
      );
    case 'deeplab':
      return serie(81, (i) => {
        const a = i % 9,
          b = Math.floor(i / 9);
        const lu = [2 - x, 2, 2 + x].includes(a) && [2 - x, 2, 2 + x].includes(b);
        return cadre(302 + 22 * a, 12 + 22 * b, 19, 19, lu ? bleu : gris, 'none', 1);
      });
    case 'sam':
    case 'recherche':
    case 'prune':
    case 'moe':
    case 'faster': {
      const valeurs =
        id === 'sam'
          ? [-2, -1, 0, 1, 2]
          : id === 'recherche'
            ? [1, 2, 4, 7, 12]
            : id === 'prune'
              ? [0.1, 0.2, -0.3, 0.4, 0.6, -1]
              : id === 'moe'
                ? [8, 7, 6, 5, 4, 3, 2, 1]
                : [1, 2, 3, 4, 5];
      return serie(valeurs.length, (i) => {
        const v = valeurs[i]!;
        const actif = id === 'sam' ? v > x : id === 'prune' ? Math.abs(v) >= x : v <= x;
        return (
          cadre(
            400 + (i - valeurs.length / 2) * 88 + 6,
            72,
            76,
            76,
            actif ? bleu : 'white',
            actif ? bleu : gris,
          ) +
          (actif ? trait(`M${400 + (i - valeurs.length / 2) * 88 + 26} 108l14 14 24 -26`, 'white', 7) : '')
        );
      });
    }
    case 'mesh':
      return (
        axe() +
        trait(`M60 110h${680 * y}`, bleu, 10) +
        serie(x + 1, (i) => point(60 + (680 * i) / x, 110, i <= 2 ? 10 : 7, i <= 2 ? bleu : violet))
      );
    case 'fno': {
      const onde = (m: number) =>
        serie(129, (i) => {
          const t = (2 * Math.PI * i) / 128;
          const u = (m >= 1 ? Math.sin(t) : 0) + (m >= 3 ? 0.5 * Math.sin(3 * t) : 0);
          return (i === 0 ? 'M' : 'L') + (80 + 5 * i) + ' ' + (110 - 65 * u);
        });
      return trait(onde(3), gris, 18) + trait(onde(x), bleu, 7);
    }
    case 'hopfield':
      return serie(4, (i) =>
        fleche(190 + i * 140, 110, 190 + i * 140, i < x ? 26 : 194, i < x ? bleu : rouille),
      );
    case 'quant':
    case 'vq':
      return (
        axe() +
        serie(id === 'vq' ? 3 : 8, (i) => point(200 + i * (id === 'vq' ? 200 : 50), 110, 11, gris)) +
        point(400 + 100 * x, 60, 21, violet) +
        point(400 + 100 * y, 155, 21, bleu) +
        trait(`M${400 + 100 * x} 60L${400 + 100 * y} 155`, violet, 4)
      );
    case 'industrie':
      return (
        axe() +
        point(60, 110, 29, bleu) +
        point(740, 110, 29, bleu) +
        trait(`M${x <= 0.5 ? 60 : 740} 110H${60 + 680 * x}`, rouille, 8) +
        point(60 + 680 * x, 110, 20, violet)
      );
    default:
      return '';
  }
}
