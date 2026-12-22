# La ligne 1 de l'image : six pixels (rouge, vert, bleu).
pixels = [(244, 238, 232), (246, 240, 234), (60, 150, 60),
          (54, 144, 54), (246, 240, 234), (242, 236, 230)]

for (r, v, b) in pixels:
    gris = (r + v + b) // 3
    print(r, v, b, "->", gris)
