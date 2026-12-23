// Registre des simulateurs des leçons de calcul scientifique. Un fichier de `lecons/` par leçon, du même nom que
// son dossier ; chaque page ne charge que le sien.
import differencesFinies from './lecons/differences-finies-et-diffusion';
import premiereSimulation from './lecons/premiere-simulation';
import fonctionsEtEchelles from './lecons/fonctions-et-echelles';
import cercleEtSinusoides from './lecons/cercle-et-sinusoides';
import grandeursEtUnites from './lecons/grandeurs-et-unites';
import pythonPourCalculer from './lecons/python-pour-calculer';
import deriverEtIntegrer from './lecons/deriver-et-integrer';
import vecteursMatricesSystemes from './lecons/vecteurs-matrices-systemes';
import espacesEtProjections from './lecons/espaces-et-projections';
import tableauxEtFigures from './lecons/tableaux-et-figures';
import nombresComplexes from './lecons/nombres-complexes';
import taylorEtSeries from './lecons/taylor-et-series';
import nombresDeLaMachine from './lecons/nombres-de-la-machine';
import valeursPropres from './lecons/valeurs-propres';
import plusieursVariables from './lecons/plusieurs-variables';
import mouvementForcesEnergie from './lecons/mouvement-forces-energie';
import oscillationsEtOndes from './lecons/oscillations-et-ondes';
import chaleurEtDiffusion from './lecons/chaleur-et-diffusion';
import champsDivergenceRotationnel from './lecons/champs-divergence-rotationnel';
import hasardEtLois from './lecons/hasard-et-lois';
import duHasardAuxDonnees from './lecons/du-hasard-aux-donnees';
import bilansLocaux from './lecons/bilans-locaux';
import electriciteEtCircuits from './lecons/electricite-et-circuits';
import algorithmesEtCout from './lecons/algorithmes-et-cout';
import codeScientifiqueFiable from './lecons/code-scientifique-fiable';
import construireUnModele from './lecons/construire-un-modele';
import adimensionner from './lecons/adimensionner';
import erreurEtConvergence from './lecons/erreur-et-convergence';
import trouverUneRacine from './lecons/trouver-une-racine';
import interpolerEtApprocher from './lecons/interpoler-et-approcher';
import integrerNumeriquement from './lecons/integrer-numeriquement';
import resoudreUnSysteme from './lecons/resoudre-un-systeme';
import type { Definition, Valeurs } from './types';

export const parLecon: Record<string, Record<string, Definition>> = {
  'premiere-simulation': premiereSimulation,
  'fonctions-et-echelles': fonctionsEtEchelles,
  'cercle-et-sinusoides': cercleEtSinusoides,
  'grandeurs-et-unites': grandeursEtUnites,
  'python-pour-calculer': pythonPourCalculer,
  'deriver-et-integrer': deriverEtIntegrer,
  'vecteurs-matrices-systemes': vecteursMatricesSystemes,
  'espaces-et-projections': espacesEtProjections,
  'tableaux-et-figures': tableauxEtFigures,
  'nombres-complexes': nombresComplexes,
  'taylor-et-series': taylorEtSeries,
  'nombres-de-la-machine': nombresDeLaMachine,
  'valeurs-propres': valeursPropres,
  'plusieurs-variables': plusieursVariables,
  'mouvement-forces-energie': mouvementForcesEnergie,
  'oscillations-et-ondes': oscillationsEtOndes,
  'chaleur-et-diffusion': chaleurEtDiffusion,
  'champs-divergence-rotationnel': champsDivergenceRotationnel,
  'hasard-et-lois': hasardEtLois,
  'du-hasard-aux-donnees': duHasardAuxDonnees,
  'bilans-locaux': bilansLocaux,
  'electricite-et-circuits': electriciteEtCircuits,
  'algorithmes-et-cout': algorithmesEtCout,
  'code-scientifique-fiable': codeScientifiqueFiable,
  'construire-un-modele': construireUnModele,
  'adimensionner': adimensionner,
  'erreur-et-convergence': erreurEtConvergence,
  'trouver-une-racine': trouverUneRacine,
  'interpoler-et-approcher': interpolerEtApprocher,
  'integrer-numeriquement': integrerNumeriquement,
  'resoudre-un-systeme': resoudreUnSysteme,
  'differences-finies-et-diffusion': differencesFinies,
};
export const definitions: Record<string, Definition> = Object.assign({}, ...Object.values(parLecon));
export const simulateurs = Object.keys(definitions);
export const estSimulateur = (id: string): boolean => Object.hasOwn(definitions, id);
export const leconDe = (id: string): string => Object.keys(parLecon).find((l) => Object.hasOwn(parLecon[l]!, id))!;

export function valeursInitiales({ reglages }: Definition): Valeurs {
  return Object.fromEntries(Object.entries(reglages).map(([cle, reg]) => [cle, reg.defaut]));
}
