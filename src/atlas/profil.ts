// Figure statique réservée aux supports sans interaction et à l’impression.
// Les cinq expériences sont indépendantes. Les abscisses sont des catégories.
export const arrondir = (n: number) => String(Number.isInteger(n) ? n : Number(n.toPrecision(4)));

export function profil(valeurs: number[], resultats: number[], actif = 2) {
  const bas = Math.min(0, ...resultats);
  const haut = Math.max(0, ...resultats);
  const position = (n: number) => 419 - (306 * (n - bas)) / (haut - bas || 1);
  const origine = position(0);
  const texte = (x: number, y: number, n: string, couleur: string) =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${couleur}" style="font:700 ${n.length > 6 ? 32 : 39}px Arial,sans-serif;letter-spacing:normal;word-spacing:normal">${n}</text>`;
  return (
    `<rect width="800" height="600" fill="white"/>
    <path d="M56 ${origine} H783" stroke="#69869b" stroke-width="3"/>` +
    valeurs
      .map((x, i) => {
        const y = resultats[i]!,
          cx = 129 + i * 145,
          cy = position(y);
        const couleur = i === actif ? '#a24015' : '#116779';
        return (
          `<rect x="${cx - 38}" y="${Math.min(cy, origine)}" width="76" height="${Math.abs(cy - origine)}" fill="${couleur}" opacity=".22"/>
        <path d="M${cx - 38} ${cy} h76" stroke="${couleur}" stroke-width="9"/>
        ${i === actif ? `<path d="M${cx - 18} 578 l18 -21 18 21z" fill="${couleur}"/>` : ''}` +
          texte(cx, cy + (y < 0 ? 48 : -22), arrondir(y), couleur) +
          texte(cx, 541, arrondir(x), '#192c43')
        );
      })
      .join('') +
    texte(28, 66, 'y', '#116779') +
    texte(28, 541, 'x', '#192c43')
  );
}
