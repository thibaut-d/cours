import { describe, expect, it } from 'vitest';
import { prerouter } from './prerouter.mjs';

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
});
