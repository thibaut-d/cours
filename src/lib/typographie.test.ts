import { describe, expect, it } from 'vitest';
import { typographier, typographierLecon } from './typographie';

const FINE = String.fromCharCode(0x202f); // espace fine insécable
const INSEC = String.fromCharCode(0xa0); // espace insécable
const TIRET = '-' + String.fromCharCode(0x2060); // trait d'union + gluon invisible : jamais de coupure, glyphe ordinaire

describe('typographier', () => {
  it('fine insécable avant : ; ? ! et à l’intérieur des guillemets', () => {
    expect(typographier('Démocratie veut dire « pouvoir du peuple » : ils votent ; vraiment ? oui !')).toBe(
      `Démocratie veut dire «${FINE}pouvoir du peuple${FINE}»${FINE}: ils votent${FINE}; vraiment${FINE}? oui${FINE}!`,
    );
  });

  it('les groupes de chiffres ne se séparent pas', () => {
    expect(typographier('environ 166 000 habitants')).toBe(`environ 166${FINE}000${INSEC}habitants`);
    expect(typographier('1 300 000 km²')).toBe(`1${FINE}300${FINE}000${INSEC}km²`);
  });

  it('un nombre reste avec le mot qui le précède ou le suit', () => {
    expect(typographier('Maasvlakte 2 est neuf')).toBe(`Maasvlakte${INSEC}2${INSEC}est neuf`);
    expect(typographier('80 % des marchandises')).toBe(`80${INSEC}% des marchandises`);
  });

  it('« av. J.-C. » ne se coupe jamais', () => {
    expect(typographier('en 3500 av. J.-C. et en 220 apr. J.-C.')).toBe(
      `en 3500${INSEC}av.${INSEC}J.${TIRET}C. et en 220${INSEC}apr.${INSEC}J.${TIRET}C.`,
    );
  });

  it('ne touche ni aux retours à la ligne ni au texte déjà correct', () => {
    expect(typographier('= densité = habitants\n÷ surface')).toBe('= densité = habitants\n÷ surface');
    const deja = `«${FINE}mot${FINE}»`;
    expect(typographier(deja)).toBe(deja);
  });

  it('une liste « terme : sens » reste reconnaissable (espace avant les deux-points)', () => {
    expect(typographier('- polder : terre gagnée sur la mer')).toBe(`- polder${FINE}: terre gagnée sur la mer`);
  });
});

describe('typographierLecon', () => {
  it('traite les textes en français et laisse adresses, fichiers et leçons anglaises', () => {
    const lecon = {
      langue: 'fr',
      titre: 'La « ville »',
      sources: [{ libelle: 'Insee : 2024', url: 'https://x.fr/a : b' }],
      chapitres: [{ cartes: [{ motCle: 'mot', phrases: ['Il dit : oui'], image: { fichier: 'a b.webp', alt: 'Une ville : la nuit' } }] }],
    };
    const r = typographierLecon(lecon);
    expect(r.titre).toBe(`La «${FINE}ville${FINE}»`);
    expect(r.sources[0]!.libelle).toBe(`Insee${FINE}: 2024`);
    expect(r.sources[0]!.url).toBe('https://x.fr/a : b');
    expect(r.chapitres[0]!.cartes[0]!.phrases[0]).toBe(`Il dit${FINE}: oui`);
    expect(r.chapitres[0]!.cartes[0]!.image.fichier).toBe('a b.webp');
    expect(r.chapitres[0]!.cartes[0]!.image.alt).toBe(`Une ville${FINE}: la nuit`);
    const en = { langue: 'en', titre: 'Words : numbers' };
    expect(typographierLecon(en)).toEqual(en);
  });
});
