// Données du PowerPoint fabriqué dans le navigateur (bouton de la fiche), une par diaporama anglais :
// voir src/lib/diapositives-json.ts, commun aux deux langues.
import { cheminsDiapositives, reponseDiapositives } from '../../../../../../../lib/diapositives-json';

export const getStaticPaths = () => cheminsDiapositives('en');
export const GET = reponseDiapositives;
