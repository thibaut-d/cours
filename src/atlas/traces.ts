import { adversaires, bruite, decoder, memoire, messages, residus, type Dynamique } from './dynamiques';
import { texte, trait, nombre, cadre } from './figures';

const bleu = '#116779',
  orange = '#a24015';
export function tracer(type: Dynamique, t: number, p: number, i: number, o: number, fr: boolean) {
  const fmt = (n: number) => nombre(n).replace('.', fr ? ',' : '.');
  if (type === 'graphe') {
    const x = messages(t, p);
    const dessin =
      trait('M110 280H680', bleu, 9) +
      x
        .map((v, j) => {
          const cx = 110 + 190 * j;
          return (
            `<circle cx="${cx}" cy="280" r="72" stroke="${bleu}" stroke-width="6" fill="white"/><circle cx="${cx}" cy="280" r="${68 * Math.sqrt(v)}" fill="#ffc59a"/>` +
            texte(cx, 280, 'ABCD'[j]!, 52) +
            texte(cx, 405, nombre(v), 40)
          );
        })
        .join('');
    return { dessin, bilan: `t = ${t} · ` + x.map((v, j) => 'ABCD'[j] + ' = ' + fmt(v)).join(' · ') };
  }
  if (type === 'latent' || type === 'diffusion') {
    const latent = type === 'latent';
    const pixels = latent ? decoder(t, p) : bruite(t, p);
    const dessin =
      pixels
        .map((v, j) => {
          const intensite = Math.max(0, Math.min(1, latent ? v : (v + 1) / 2));
          return cadre(
            175 + 90 * (j % 5),
            55 + 90 * Math.floor(j / 5),
            86,
            86,
            `hsl(190,55%,${95 - intensite * 77}%)`,
          );
        })
        .join('') + texte(400, 555, latent ? `z = (${nombre(t)}, ${nombre(p)})` : `t = ${Math.min(t, 20 - t)}`, 40);
    const phase = t <= 10 ? (fr ? 'Bruitage' : 'Adding noise') : fr ? 'Reconstruction' : 'Reconstruction';
    return {
      dessin,
      bilan:
        (latent ? (fr ? 'Coins opposés' : 'Opposite corners') : phase) +
        ' · ' +
        fmt(pixels[0]!) +
        ' / ' +
        fmt(pixels[24]!),
    };
  }
  const courbes =
    type === 'gan' ? adversaires(t, p) : type === 'resnet' ? residus(t, p) : memoire(t, p, i, o, type === 'lstm');
  const noms =
    type === 'gan' ? ['G', 'D(G)'] : type === 'resnet' ? ['wⁿ', '(1 + w)ⁿ'] : type === 'lstm' ? ['c', 'h'] : ['h'];
  const n = type === 'gan' ? 40 : 10;
  const amplitude = Math.max(1, ...courbes.flat().map(Math.abs));
  const y = (v: number) => 290 - (v * 195) / amplitude;
  const ligne =
    trait('M60 90V495M60 290H745', '#93a4b7', 3) +
    texte(70, 50, nombre(amplitude), 32) +
    texte(728, 335, n === 10 ? '10' : '40', 32);
  const dessin =
    ligne +
    noms
      .map((nom, j) => {
        const couleur = j ? orange : bleu;
        return (
          trait(
            courbes.map((pt, k) => (k ? 'L' : 'M') + (60 + (670 * k) / n) + ' ' + y(pt[j]!)).join(' '),
            couleur,
            7,
          ) +
          cadre(50 + (670 * t) / n, y(courbes[t]![j]!) - 10, 20, 20, couleur, 'none', j ? 0 : 10) +
          texte(205 + j * 375, 550, nom + ' = ' + nombre(courbes[t]![j]!), 35, couleur)
        );
      })
      .join('');
  return { dessin, bilan: `t = ${t} · ` + noms.map((nom, j) => nom + ' = ' + fmt(courbes[t]![j]!)).join(' · ') };
}
