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
import moindresCarresEtQr from './lecons/moindres-carres-et-qr';
import svdEtAcp from './lecons/svd-et-acp';
import grandesMatricesCreuses from './lecons/grandes-matrices-creuses';
import fourierEtConvolution from './lecons/fourier-et-convolution';
import echantillonnerEtFft from './lecons/echantillonner-et-fft';
import simulerUneEquationDifferentielle from './lecons/simuler-une-equation-differentielle';
import systemesRaides from './lecons/systemes-raides';
import espaceDePhaseEtEquilibres from './lecons/espace-de-phase-et-equilibres';
import tirerAuHasard from './lecons/tirer-au-hasard';
import chainesDeMarkovEtMarches from './lecons/chaines-de-markov-et-marches';
import chaineDeMesure from './lecons/chaine-de-mesure';
import etalonnerEtExprimerUneIncertitude from './lecons/etalonner-et-exprimer-une-incertitude';
import comprendreUneEdp from './lecons/comprendre-une-edp';
import transportEtOndes from './lecons/transport-et-ondes';
import descendreUnePente from './lecons/descendre-une-pente';
import newtonEtAjustementNonLineaire from './lecons/newton-et-ajustement-non-lineaire';
import optimiserSousContraintes from './lecons/optimiser-sous-contraintes';
import differentiationAutomatiqueEtAdjoint from './lecons/differentiation-automatique-et-adjoint';
import estimerDesParametres from './lecons/estimer-des-parametres';
import problemesInverses from './lecons/problemes-inverses';
import verifierEtValider from './lecons/verifier-et-valider';
import propagerDesIncertitudes from './lecons/propager-des-incertitudes';
import mesurerLaPerformance from './lecons/mesurer-la-performance';
import projetTrajectoire from './lecons/projet-trajectoire';
import projetOscillateur from './lecons/projet-oscillateur';
import projetBatiment from './lecons/projet-batiment';
import projetAcoustique from './lecons/projet-acoustique';
import integrateursGeometriques from './lecons/integrateurs-geometriques';
import laplaceEtZ from './lecons/laplace-et-z';
import filtrer from './lecons/filtrer';
import optique from './lecons/optique';
import reduireLaVariance from './lecons/reduire-la-variance';
import validerUnMoyenDeMesure from './lecons/valider-un-moyen-de-mesure';
import plansDExperiences from './lecons/plans-d-experiences';
import mcmc from './lecons/mcmc';
import processusGaussiensEtSubstituts from './lecons/processus-gaussiens-et-substituts';
import analyseDeSensibilite from './lecons/analyse-de-sensibilite';
import calibrerUnModele from './lecons/calibrer-un-modele';
import projetControleDimensionnel from './lecons/projet-controle-dimensionnel';
import bifurcationsEtChaos from './lecons/bifurcations-et-chaos';
import tempsFrequenceEtOndelettes from './lecons/temps-frequence-et-ondelettes';
import systemesMultiAgents from './lecons/systemes-multi-agents';
import filtreDeKalman from './lecons/filtre-de-kalman';
import apprendrePourLaScience from './lecons/apprendre-pour-la-science';
import filtresNonLineaires from './lecons/filtres-non-lineaires';
import identifierUnSysteme from './lecons/identifier-un-systeme';
import assimilationDeDonnees from './lecons/assimilation-de-donnees';
import parcimonieEtVariationTotale from './lecons/parcimonie-et-variation-totale';
import deconvolutionEtRestauration from './lecons/deconvolution-et-restauration';
import tomographie from './lecons/tomographie';
import imagerieComputationnelle from './lecons/imagerie-computationnelle';
import projetLocalisationRobot from './lecons/projet-localisation-robot';
import projetTomographie from './lecons/projet-tomographie';
import electromagnetisme from './lecons/electromagnetisme';
import calculerDesValeursPropres from './lecons/calculer-des-valeurs-propres';
import volumesFinisEtChocs from './lecons/volumes-finis-et-chocs';
import elementsFinis from './lecons/elements-finis';
import mecaniqueDesSolides from './lecons/mecanique-des-solides';
import mecaniqueDesFluides from './lecons/mecanique-des-fluides';
import simulerDesParticules from './lecons/simuler-des-particules';
import couplerPlusieursPhysiques from './lecons/coupler-plusieurs-physiques';
import multigrilleEtSousDomaines from './lecons/multigrille-et-sous-domaines';
import methodesSpectrales from './lecons/methodes-spectrales';
import cppPourLeCalcul from './lecons/cpp-pour-le-calcul';
import codeCompileEtSimd from './lecons/code-compile-et-simd';
import parallelismeCpu from './lecons/parallelisme-cpu';
import calculSurGpu from './lecons/calcul-sur-gpu';
import calculDistribueMpi from './lecons/calcul-distribue-mpi';
import projetEcoulement from './lecons/projet-ecoulement';
import projetAstronomie from './lecons/projet-astronomie';
import commanderUnSysteme from './lecons/commander-un-systeme';
import programmesLineairesEtQuadratiques from './lecons/programmes-lineaires-et-quadratiques';
import optimisationDiscreteEtGlobale from './lecons/optimisation-discrete-et-globale';
import commandeOptimaleEtPredictive from './lecons/commande-optimale-et-predictive';
import equationsDifferentiellesStochastiques from './lecons/equations-differentielles-stochastiques';
import evenementsDiscretsEtFiles from './lecons/evenements-discrets-et-files';
import projetSystemeEnergetique from './lecons/projet-systeme-energetique';
import projetTraficEtFiles from './lecons/projet-trafic-et-files';
import reductionDeModeles from './lecons/reduction-de-modeles';
import simulationDifferentiable from './lecons/simulation-differentiable';
import pinn from './lecons/pinn';
import operateursNeuronaux from './lecons/operateurs-neuronaux';
import decouvrirDesLois from './lecons/decouvrir-des-lois';
import jumeauxNumeriquesScientifiques from './lecons/jumeaux-numeriques-scientifiques';
import projetJumeauNumerique from './lecons/projet-jumeau-numerique';
import projetPhysiqueContreNeuronal from './lecons/projet-physique-contre-neuronal';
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
  'moindres-carres-et-qr': moindresCarresEtQr,
  'svd-et-acp': svdEtAcp,
  'grandes-matrices-creuses': grandesMatricesCreuses,
  'fourier-et-convolution': fourierEtConvolution,
  'echantillonner-et-fft': echantillonnerEtFft,
  'simuler-une-equation-differentielle': simulerUneEquationDifferentielle,
  'systemes-raides': systemesRaides,
  'espace-de-phase-et-equilibres': espaceDePhaseEtEquilibres,
  'tirer-au-hasard': tirerAuHasard,
  'chaines-de-markov-et-marches': chainesDeMarkovEtMarches,
  'chaine-de-mesure': chaineDeMesure,
  'etalonner-et-exprimer-une-incertitude': etalonnerEtExprimerUneIncertitude,
  'comprendre-une-edp': comprendreUneEdp,
  'transport-et-ondes': transportEtOndes,
  'descendre-une-pente': descendreUnePente,
  'newton-et-ajustement-non-lineaire': newtonEtAjustementNonLineaire,
  'optimiser-sous-contraintes': optimiserSousContraintes,
  'differentiation-automatique-et-adjoint': differentiationAutomatiqueEtAdjoint,
  'estimer-des-parametres': estimerDesParametres,
  'problemes-inverses': problemesInverses,
  'verifier-et-valider': verifierEtValider,
  'propager-des-incertitudes': propagerDesIncertitudes,
  'mesurer-la-performance': mesurerLaPerformance,
  'projet-trajectoire': projetTrajectoire,
  'projet-oscillateur': projetOscillateur,
  'projet-batiment': projetBatiment,
  'projet-acoustique': projetAcoustique,
  'integrateurs-geometriques': integrateursGeometriques,
  'laplace-et-z': laplaceEtZ,
  'filtrer': filtrer,
  'optique': optique,
  'reduire-la-variance': reduireLaVariance,
  'valider-un-moyen-de-mesure': validerUnMoyenDeMesure,
  'plans-d-experiences': plansDExperiences,
  'mcmc': mcmc,
  'processus-gaussiens-et-substituts': processusGaussiensEtSubstituts,
  'analyse-de-sensibilite': analyseDeSensibilite,
  'calibrer-un-modele': calibrerUnModele,
  'projet-controle-dimensionnel': projetControleDimensionnel,
  'differences-finies-et-diffusion': differencesFinies,
  'bifurcations-et-chaos': bifurcationsEtChaos,
  'temps-frequence-et-ondelettes': tempsFrequenceEtOndelettes,
  'systemes-multi-agents': systemesMultiAgents,
  'filtre-de-kalman': filtreDeKalman,
  'apprendre-pour-la-science': apprendrePourLaScience,
  'filtres-non-lineaires': filtresNonLineaires,
  'identifier-un-systeme': identifierUnSysteme,
  'assimilation-de-donnees': assimilationDeDonnees,
  'parcimonie-et-variation-totale': parcimonieEtVariationTotale,
  'deconvolution-et-restauration': deconvolutionEtRestauration,
  'tomographie': tomographie,
  'imagerie-computationnelle': imagerieComputationnelle,
  'projet-localisation-robot': projetLocalisationRobot,
  'projet-tomographie': projetTomographie,
  'electromagnetisme': electromagnetisme,
  'calculer-des-valeurs-propres': calculerDesValeursPropres,
  'volumes-finis-et-chocs': volumesFinisEtChocs,
  'elements-finis': elementsFinis,
  'mecanique-des-solides': mecaniqueDesSolides,
  'mecanique-des-fluides': mecaniqueDesFluides,
  'simuler-des-particules': simulerDesParticules,
  'coupler-plusieurs-physiques': couplerPlusieursPhysiques,
  'multigrille-et-sous-domaines': multigrilleEtSousDomaines,
  'methodes-spectrales': methodesSpectrales,
  'cpp-pour-le-calcul': cppPourLeCalcul,
  'code-compile-et-simd': codeCompileEtSimd,
  'parallelisme-cpu': parallelismeCpu,
  'calcul-sur-gpu': calculSurGpu,
  'calcul-distribue-mpi': calculDistribueMpi,
  'projet-ecoulement': projetEcoulement,
  'projet-astronomie': projetAstronomie,
  'commander-un-systeme': commanderUnSysteme,
  'programmes-lineaires-et-quadratiques': programmesLineairesEtQuadratiques,
  'optimisation-discrete-et-globale': optimisationDiscreteEtGlobale,
  'commande-optimale-et-predictive': commandeOptimaleEtPredictive,
  'equations-differentielles-stochastiques': equationsDifferentiellesStochastiques,
  'evenements-discrets-et-files': evenementsDiscretsEtFiles,
  'projet-systeme-energetique': projetSystemeEnergetique,
  'projet-trafic-et-files': projetTraficEtFiles,
  'reduction-de-modeles': reductionDeModeles,
  'simulation-differentiable': simulationDifferentiable,
  'pinn': pinn,
  'operateurs-neuronaux': operateursNeuronaux,
  'decouvrir-des-lois': decouvrirDesLois,
  'jumeaux-numeriques-scientifiques': jumeauxNumeriquesScientifiques,
  'projet-jumeau-numerique': projetJumeauNumerique,
  'projet-physique-contre-neuronal': projetPhysiqueContreNeuronal,
};
export const definitions: Record<string, Definition> = Object.assign({}, ...Object.values(parLecon));
export const simulateurs = Object.keys(definitions);
export const estSimulateur = (id: string): boolean => Object.hasOwn(definitions, id);
export const leconDe = (id: string): string => Object.keys(parLecon).find((l) => Object.hasOwn(parLecon[l]!, id))!;

export function valeursInitiales({ reglages }: Definition): Valeurs {
  return Object.fromEntries(Object.entries(reglages).map(([cle, reg]) => [cle, reg.defaut]));
}
