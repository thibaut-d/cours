import { describe, expect, it } from 'vitest';
import { construireRoutage, prerouter } from './prerouter.mjs';

const A_TRIER = 'C:/dep/sources/a_trier';

function entree(chemin, surcharge = {}) {
  const nom = chemin.split('/').at(-1);
  return { sha256: 'a'.repeat(64), chemin, nom, origine: 'a_trier', doublonDe: null, ...surcharge };
}

describe('prerouter', () => {
  it('lit le cours et la nature dans le sous-dossier de a_trier', () => {
    const r = prerouter(entree(`${A_TRIER}/apercus-de-fiches/comprendre-et-agir/fiche 3.png`), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: 'comprendre-et-agir-college-a4', nature: 'apercu', confiance: 'dossier' });
    expect(r.raison).toBeTruthy();
  });

  it('un dossier de natures mêlées donne la nature sans le cours', () => {
    const r = prerouter(entree(`${A_TRIER}/illustrations/vie-au-college-et-apprentissage/x.png`), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: null, nature: 'illustration' });
  });

  it('reconnaît un graphique par son nom', () => {
    const r = prerouter(entree('C:/dl/chart-1(4).png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ nature: 'graphique', cours: null, confiance: 'aucune' });
  });

  it('reconnaît le cours douleur par un mot du nom', () => {
    const r = prerouter(entree('C:/dl/Le nocicepteur au repos.png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: 'douleur-chronique-initiation-a5', confiance: 'nom' });
  });

  it('la glycine relève de la douleur', () => {
    const r = prerouter(entree('C:/dl/La glycine freine un neurone.png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r.cours).toBe('douleur-chronique-initiation-a5');
  });

  it('plante, potager et pimentier ne désignent aucun cours', () => {
    for (const nom of ['plante.png', 'Le potager.png', 'pimentier fiche.png']) {
      const r = prerouter(entree(`C:/dl/${nom}`, { origine: 'telechargements' }), { aTrier: A_TRIER });
      expect(r).toMatchObject({ cours: null, confiance: 'aucune' });
    }
  });

  it('sans règle assez sûre, ne choisit pas', () => {
    const r = prerouter(entree('C:/dl/Comparer plusieurs solutions.png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: null, confiance: 'aucune' });
  });

  it('un doublon exact n’a ni cours ni nature', () => {
    const r = prerouter(entree('C:/dl/x.png', { doublonDe: 'C:/dl/y.png' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: null, nature: null, raison: 'doublon exact' });
  });

  it('ne capte pas les titres ambigus', () => {
    for (const nom of ["La douleur d'un deuil.png", "Apprendre l'espagnol en jouant.png", 'tables de multiplication.png']) {
      const r = prerouter(entree(`C:/dl/${nom}`, { origine: 'telechargements' }), { aTrier: A_TRIER });
      expect(r).toMatchObject({ cours: null, confiance: 'aucune' });
    }
  });

  it('reconnaît une multiplication chiffrée', () => {
    const r = prerouter(entree('C:/dl/Affiche pédagogique _ 6 × 8 = 48.png', { origine: 'telechargements' }), { aTrier: A_TRIER });
    expect(r).toMatchObject({ cours: 'multiplications-et-calcul', confiance: 'nom' });
  });
});

describe('construireRoutage', () => {
  const orig = entree('C:/dl/Le nocicepteur.png', { sha256: '1'.repeat(64) });
  const doublon = entree('C:/dl/copie.png', { sha256: '1'.repeat(64), doublonDe: orig.chemin });

  it('un doublon listé avant son original ne masque pas l’original', () => {
    const routage = construireRoutage({ entrees: [doublon, orig] }, { aTrier: A_TRIER });
    expect(routage['1'.repeat(64)]).toMatchObject({ cours: 'douleur-chronique-initiation-a5', valide: false, serie: null });
  });

  it('garde l’existant intact et n’ajoute que les empreintes absentes', () => {
    const existant = { ['1'.repeat(64)]: { cours: 'x', serie: null, nature: null, confiance: 'aucune', raison: 'main', valide: true } };
    const autre = entree('C:/dl/autre.png', { sha256: '2'.repeat(64) });
    const routage = construireRoutage({ entrees: [orig, autre] }, { aTrier: A_TRIER, existant });
    expect(routage['1'.repeat(64)]).toEqual(existant['1'.repeat(64)]);
    expect(Object.keys(routage)).toHaveLength(2);
  });
});
