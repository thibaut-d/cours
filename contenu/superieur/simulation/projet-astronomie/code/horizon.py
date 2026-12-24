from math import log10

UA = 149597870700  # m
LIMITE = 0.1  # degré

# place sur l'orbite : 540° par tour, fois l'erreur relative sur la taille
for metres in (150_000, 1_500, 15):
    tours = LIMITE / (540 * metres / UA)
    print(f"{metres:7d} m -> {tours:9.0f} ans")

# forme de l'orbite de la Terre : erreur x 10 tous les 10 millions d'années
# sans les astéroïdes : en vrai, limite vers 60 millions d'années
for metres in (150, 15, 1.5):
    print(f"{metres:7} m -> {10 * log10(UA / metres):4.0f} millions d'années")
