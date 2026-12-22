gris = [
    [240, 236, 240, 238, 236, 240],
    [238, 240,  90,  84, 240, 236],
    [236,  88,  76,  80,  92, 240],
    [240,  84,  80,  76,  88, 238],
    [234, 240,  92,  88, 236, 240],
    [236, 240,  96, 240, 238, 236],
]
seuil = 100

for l in range(6):
    dessin = ""
    for c in range(6):
        contour = False
        if c < 5 and abs(gris[l][c] - gris[l][c + 1]) > seuil:
            contour = True
        if l < 5 and abs(gris[l][c] - gris[l + 1][c]) > seuil:
            contour = True
        dessin = dessin + ("#" if contour else ".")
    print(dessin)
