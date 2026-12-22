gris = [
    [240, 236, 240, 238, 236, 240],
    [238, 240,  90,  84, 240, 236],
    [236,  88,  76,  80,  92, 240],
    [240,  84,  80,  76,  88, 238],
    [234, 240,  92,  88, 236, 240],
    [236, 240,  96, 240, 238, 236],
]
seuil = 160

feuille = 0
for ligne in gris:
    for v in ligne:
        if v < seuil:
            feuille = feuille + 1

print("pixels de la feuille :", feuille)
print("part de l'image :", round(100 * feuille / 36), "%")
