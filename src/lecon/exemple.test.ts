import { describe, expect, it } from 'vitest';
import { leconSchema } from './schema';
import { aligner } from './versions';
import { donneesDiapositives } from '../exports/donnees';

const exemple = {
  titre: 'Combien de défauts ?',
  image: { fichier: 'cas.webp', alt: 'Deux marques', credit: 'originale' as const },
  phrases: ['Deux boîtes se chevauchent.', 'Une seule fissure est visible.'],
};

function lecon(cas?: unknown) {
  return leconSchema.parse({
    titre: 'Détection', public: 'superieur', matiere: 'vision', matiereLibelle: 'Vision',
    ordre: 1, statut: 'publie', sources: [{ libelle: 'Document' }],
    chapitres: [{ titre: 'Objets', cartes: [{ motCle: 'boîte', exemple: cas, enSavoirPlus: 'Un détail.' }] }],
  });
}

describe('exemples illustrés', () => {
  it('ouvre sur la situation avant le schéma et le calcul dans les deux langues', () => {
    const cours = lecon({ ...exemple, avant: true });
    expect(aligner(cours, lecon(exemple))).toEqual([expect.stringContaining('ordre de l’exemple')]);
    const carte = cours.chapitres[0]!.cartes[0]!;
    carte.formule = '2 + 2 = 4';
    const { plan } = donneesDiapositives(cours, 'vision', url => ({ url, largeur: 712, hauteur: 534 }));
    expect(plan[2]).toMatchObject({ type: 'carte', rang: 1, situation: true, carte: { motCle: exemple.titre, image: exemple.image } });
    expect(plan[3]).toMatchObject({ type: 'carte', rang: 1, carte: { motCle: 'boîte', formule: carte.formule } });
  });
  it('exige une mise en situation, une explication et une illustration disponible', () => {
    expect(() => lecon({ ...exemple, phrases: ['Sans réponse.'] })).toThrow();
    expect(() => lecon({ ...exemple, image: { aGenerer: 'dessin', alt: 'A' } })).toThrow();
    expect(lecon(exemple).chapitres[0]!.cartes[0]!.exemple).toEqual(exemple);
  });
  it('signale un exemple absent ou une autre image dans la traduction', () => {
    expect(aligner(lecon(exemple), lecon())).toHaveLength(1);
    expect(aligner(lecon(exemple), lecon({ ...exemple, image: { ...exemple.image, fichier: 'b.webp' } }))).toHaveLength(1);
    expect(aligner(lecon(exemple), lecon({ ...exemple, titre: 'How many defects?' }))).toEqual([]);
  });
  it('répartit les longues explications en conservant le schéma et le calcul avant l’exemple', () => {
    const cours = lecon(exemple);
    const carte = cours.chapitres[0]!.cartes[0]!;
    carte.image = exemple.image;
    carte.phrases = ['Départ.', 'On compare deux pixels. '.repeat(50).trim(), 'On garde le second.'];
    carte.notes = 'Montrer le contour.';
    carte.formule = '2 + 2 = 4';
    const { plan } = donneesDiapositives(cours, 'vision', url => ({ url, largeur: 800, hauteur: 600 }));
    const avant = plan.slice(2, plan.findIndex(d => d.type === 'carte' && d.carte.motCle === exemple.titre));
    const pages = avant.filter(d => d.type === 'carte');
    expect(pages.length).toBeGreaterThan(1);
    expect(pages.flatMap(d => d.carte.phrases ?? []).join(' ')).toBe(carte.phrases.join(' '));
    expect(pages.every(d => d.carte.image === carte.image && d.rang === 1)).toBe(true);
    expect(pages.filter(d => d.notes)).toHaveLength(1);
    expect(avant.at(-1)).toMatchObject({ type: 'suite-carte', formule: carte.formule });
  });

  it('place l’exemple avec son image avant le détail, sans renuméroter les cartes', () => {
    const { images, plan } = donneesDiapositives(lecon(exemple), 'vision', url => ({ url, largeur: 800, hauteur: 600 }));
    expect(images['cas.webp']?.url).toBe('cas.webp');
    expect(plan.slice(2, 5).map(p => p.type)).toEqual(['carte', 'carte', 'detail']);
    expect(plan[3]).toMatchObject({ rang: 1, total: 1, carte: {
      motCle: exemple.titre, image: exemple.image, phrases: [exemple.phrases[0]], points: [exemple.phrases[1]],
    } });
  });
});
