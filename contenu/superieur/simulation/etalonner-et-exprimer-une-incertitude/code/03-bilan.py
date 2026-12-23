from math import sqrt

commun = {
    "bruit": 0.0876,
    "arrondi": 330 / 1024 / sqrt(12),
    "ecran": 0.1 / sqrt(12),
    "retard": 0.025 / sqrt(3),
}
avant = {"fiche": 1 / sqrt(3), **commun}
apres = {"etalon": 0.10 / 2, "droite": 0.0132, "derive": 0.10 / sqrt(3), **commun}

for sources in (avant, apres):
    total = sum(u**2 for u in sources.values())
    for nom, u in sources.items():
        print(f"{nom:8s} {u:.3f} °C {100 * u**2 / total:5.1f} %")
    print(f"u_c = {sqrt(total):.3f} °C, U = {2 * sqrt(total):.2f} °C\n")
