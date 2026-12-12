"""Rejouer les décisions du TP avec Python 3.8 ou plus récent."""
import argparse
from math import dist


def voisin(point, banque):
    """Renvoie la distance, l'identifiant et le nom du premier voisin à égalité."""
    return min(
        ((dist(point, vecteur), identifiant, nom)
         for vecteur, identifiant, nom in banque),
        key=lambda resultat: resultat[0],
        default=(float("inf"), None, None),
    )


def simuler(anglais=False, correction=False):
    conformes = [((0, 0), "A", None), ((1, 0), "B", None)]
    defauts = []
    normal = "normal" if anglais else "conforme"
    inconnu = "unclassified" if anglais else "à qualifier"
    expertise = "expert review" if anglais else "expertise"
    rayure = "scratch" if anglais else "rayure"
    erreur = "stain" if anglais else "tache"
    points = [(2, 0), (2.1, 0), (0, 3), (0.1, 3), (4, 3)]
    for numero, point in enumerate(points, 1):
        score, reference, _ = voisin(point, conformes)
        precedent = None
        proposition = normal
        if score > 0.6:
            ecart, precedent, famille = voisin(point, defauts)
            proposition = famille if ecart <= 0.5 else inconnu

        # Au quatrième passage, l'expertise rectifie l'exemple déjà enregistré.
        if numero == 4 and correction:
            print(f"P4 : {proposition} | P3 : {erreur} -> {rayure}")
            vecteur, identifiant, _ = defauts[0]
            defauts[0] = (vecteur, identifiant, rayure)
            # Le renommage conserve le vecteur et ses distances.
            if precedent == identifiant and ecart <= 0.5:
                proposition = rayure

        identifiant = f"P{numero}"
        if numero <= 2:
            decision = normal
            conformes.append((point, identifiant, None))
        elif numero <= 4:
            decision = (erreur if correction else rayure) if numero == 3 else proposition
            defauts.append((point, identifiant, decision))
        else:
            decision = expertise
        autre = f"{precedent} {ecart:.2f}" if precedent else "—"
        print(f"{identifiant} | {reference} {score:.2f} | {autre} | "
              f"{proposition} -> {decision} | {len(conformes)}/{len(defauts)}")


if __name__ == "__main__":
    options = argparse.ArgumentParser(description=__doc__)
    options.add_argument("--en", action="store_true", help="English labels")
    options.add_argument("--correction", action="store_true",
                         help="Rejouer une erreur de nom et sa correction sur P3")
    args = options.parse_args()
    simuler(args.en, args.correction)
