gris = [
    [240, 236, 240, 238, 236, 240],
    [238, 240,  90,  84, 240, 236],
    [236,  88,  76,  80,  92, 240],
    [240,  84,  80,  76,  88, 238],
    [234, 240,  92,  88, 236, 240],
    [236, 240,  96, 240, 238, 236],
]

passages = 0
for ligne in range(6):
    for colonne in range(6):
        valeur = gris[ligne][colonne]
        passages = passages + 1

print("passages :", passages)
print("dernier pixel lu :", valeur)
